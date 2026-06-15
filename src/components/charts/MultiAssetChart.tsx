"use client";

import AnalyticsDashboard from "@/components/dashboard/AnalyticsDashboard";
import { useUserData } from "@/context/UserDataContext";
import { createPortfolio, executeTrade } from "@/lib/portfolioSimulator";
import { runStrategy } from "@/lib/strategyEngine";
import { useEffect, useRef, useState } from "react";
import {
  createChart,
  CandlestickSeries,
  BarSeries,
  LineSeries,
  createSeriesMarkers,
} from "lightweight-charts";

import { detectPatterns } from "@/lib/candlestickPatterns";
import {
  AssetConfig,
  ChartType,
  generateInitialData,
  generateNextPoint,
} from "@/lib/randomMarketData";
import {
  savePortfolio,
  saveStrategyConfig,
  saveTrades,
} from "@/firebase/firestore";

const initialAssets: AssetConfig[] = [
  { symbol: "BTC", type: "candlestick", color: "#f59e0b", visible: true },
  { symbol: "ETH", type: "line", color: "#3b82f6", visible: true },
  { symbol: "AAPL", type: "bar", color: "#22c55e", visible: true },
];

export default function MultiAssetChart() {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartApi = useRef<any>(null);
  const seriesMap = useRef<Record<string, any>>({});
  const [assets, setAssets] = useState<AssetConfig[]>(initialAssets);
  const portfolioRef = useRef(createPortfolio());
  const [maPeriod, setMaPeriod] = useState(20);
  const [rsiSell, setRsiSell] = useState(70);
  const tradeHistoryRef = useRef<any[]>([]);
  const { user } = useUserData();
  const [showAllTrades, setShowAllTrades] = useState(false);

  /* ---------------- BUILD CHART ---------------- */

  function getUnrealizedPnL() {
    let pnl = 0;

    Object.entries(portfolioRef.current.positions).forEach(([symbol, pos]) => {
      const entry = seriesMap.current[symbol];
      if (!entry) return;

      const lastPrice =
        entry.asset.type === "line" ? entry.last.value : entry.last.close;

      pnl += (lastPrice - pos.avgPrice) * pos.quantity;
    });

    return pnl;
  }

  function buildChart(assetList: AssetConfig[]) {
    if (!chartRef.current) return;

    if (chartApi.current) {
      chartApi.current.remove();
      seriesMap.current = {};
    }

    chartApi.current = createChart(chartRef.current, {
      height: 450,
      layout: {
        background: { color: "#020617" },
        textColor: "#e5e7eb",
      },
      grid: {
        vertLines: { color: "#1e293b" },
        horzLines: { color: "#1e293b" },
      },
      timeScale: { borderColor: "#334155" },
    });

    assetList.forEach((asset) => {
      let series: any;
      let markerApi: any = null;

      if (asset.type === "candlestick") {
        series = chartApi.current.addSeries(CandlestickSeries, {
          upColor: "#22c55e",
          downColor: "#ef4444",
          wickUpColor: "#22c55e",
          wickDownColor: "#ef4444",
          borderVisible: false,
        });

        // ✅ CREATE MARKER API (v5)
        markerApi = createSeriesMarkers(series);
      } else if (asset.type === "bar") {
        series = chartApi.current.addSeries(BarSeries, {
          upColor: asset.color,
          downColor: "#ef4444",
        });
      } else {
        series = chartApi.current.addSeries(LineSeries, {
          color: asset.color,
          lineWidth: 2,
        });
      }

      const data = generateInitialData(asset.type, 100 + Math.random() * 50);

      series.setData(data);

      /* -------- INITIAL PATTERN MARKERS -------- */
      if (asset.type === "candlestick" && markerApi) {
        const patterns = detectPatterns(data);

        markerApi.setMarkers(
          patterns.map((p) => ({
            time: p.time,
            position:
              p.type === "Hammer" || p.type === "Bullish Engulfing"
                ? "belowBar"
                : "aboveBar",
            color: p.type === "Bearish Engulfing" ? "#ef4444" : "#22c55e",
            shape: "arrowUp",
            text: p.type,
          })),
        );
      }

      seriesMap.current[asset.symbol] = {
        series,
        markerApi,
        asset,
        last: data[data.length - 1],
        data: [...data],
        prices: data.map((d: any) =>
          asset.type === "line" ? d.value : d.close,
        ), // 👈 ADD THIS
      };
    });
  }

  /* ---------------- INIT ---------------- */

  useEffect(() => {
    buildChart(assets);

    const interval = setInterval(() => {
      Object.values(seriesMap.current).forEach((entry: any) => {
        if (!entry.asset.visible) return;

        let lastPrice: number;

        if (entry.asset.type === "line") {
          lastPrice =
            typeof entry.last?.value === "number" ? entry.last.value : 100;
        } else {
          lastPrice =
            typeof entry.last?.close === "number" ? entry.last.close : 100;
        }

        const next = generateNextPoint(entry.asset.type, lastPrice);

        // update series
        entry.series.update(next);
        entry.last = next;

        // 🔥 UPDATE PRICE HISTORY (FOR ANALYTICS)
        const price = entry.asset.type === "line" ? next.value : next.close;

        entry.prices.push(price);

        // limit memory
        if (entry.prices.length > 200) {
          entry.prices.shift();
        }

        // 🔥 STRATEGY + PATTERNS
        if (entry.asset.type === "candlestick" && entry.markerApi) {
          const signals = runStrategy(entry.data, {
            maPeriod,
            rsiSell,
          });

          signals.forEach((s) => {
            const trade = {
              time: s.time,
              symbol: entry.asset.symbol,
              type: s.type,
              price: s.price,
              quantity: 1,
            };

            executeTrade(portfolioRef.current, trade);
            tradeHistoryRef.current.push(trade);
          });

          entry.data.push(next);

          if (entry.data.length > 100) {
            entry.data.shift();
          }

          const patterns = detectPatterns(entry.data);

          entry.markerApi.setMarkers(
            patterns.map((p) => ({
              time: p.time,
              position:
                p.type === "Hammer" || p.type === "Bullish Engulfing"
                  ? "belowBar"
                  : "aboveBar",
              color: p.type === "Bearish Engulfing" ? "#ef4444" : "#22c55e",
              shape: "arrowUp",
              text: p.type,
            })),
          );
        }
      });

      // ✅🔥 ADD THIS BLOCK HERE (ONCE PER TICK)
      if (user) {
        savePortfolio(user.uid, portfolioRef.current);
        saveTrades(user.uid, tradeHistoryRef.current);
        saveStrategyConfig(user.uid, { maPeriod, rsiSell });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [assets, maPeriod, rsiSell, user]);

  /* ---------------- UI ---------------- */

  return (
    <div className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4">
      {/* <div className="mb-4 text-slate-200 text-sm space-y-2">
        <div>
          MA Period: {maPeriod}
          <input
            type="range"
            min={5}
            max={50}
            value={maPeriod}
            onChange={(e) => setMaPeriod(Number(e.target.value))}
            className="w-full"
          />
        </div>

        <div>
          RSI Sell Level: {rsiSell}
          <input
            type="range"
            min={50}
            max={90}
            value={rsiSell}
            onChange={(e) => setRsiSell(Number(e.target.value))}
            className="w-full"
          />
        </div>
      </div> */}

      <div className="mb-4 text-slate-200 text-sm space-y-1">
        <div>💰 Cash: ₹{portfolioRef.current.cash.toFixed(2)}</div>
        <div>📈 Unrealized P/L: ₹{getUnrealizedPnL().toFixed(2)}</div>
        <div>
          ✅ Realized P/L: ₹{portfolioRef.current.realizedPnL.toFixed(2)}
        </div>
      </div>

      <div className="space-y-3 xl:space-y-4">
        {assets.map((asset) => (
          <div
            key={asset.symbol}
            className="flex items-center gap-4 text-slate-300 text-sm"
          >
            <input
              type="checkbox"
              checked={asset.visible}
              onChange={() =>
                setAssets((prev) =>
                  prev.map((a) =>
                    a.symbol === asset.symbol
                      ? { ...a, visible: !a.visible }
                      : a,
                  ),
                )
              }
            />

            <span className="w-12">{asset.symbol}</span>

            <select
              value={asset.type}
              onChange={(e) =>
                setAssets((prev) =>
                  prev.map((a) =>
                    a.symbol === asset.symbol
                      ? {
                          ...a,
                          type: e.target.value as ChartType,
                        }
                      : a,
                  ),
                )
              }
              className="bg-slate-900 border border-slate-700 rounded px-2 py-1"
            >
              <option value="line">Line</option>
              <option value="candlestick">Candlestick</option>
              <option value="bar">Bar</option>
            </select>
          </div>
        ))}
      </div>

      <div ref={chartRef} />
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {assets.map((asset) => (
          <AnalyticsDashboard
            key={asset.symbol}
            symbol={asset.symbol}
            prices={seriesMap.current[asset.symbol]?.prices || []}
          />
        ))}
      </div>

      <div className="mt-4 text-slate-200 text-sm">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-slate-200 font-semibold">
            📜 Trade Price History
          </h3>

          <button
            onClick={() => setShowAllTrades((prev) => !prev)}
            className="text-xs text-blue-400 hover:underline"
          >
            {showAllTrades ? "Show Last 5" : "View All"}
          </button>
        </div>

        <table className="w-full border border-slate-700 text-xs">
          <thead className="bg-slate-800">
            <tr>
              <th className="p-2">Time</th>
              <th className="p-2">Symbol</th>
              <th className="p-2">Type</th>
              <th className="p-2">Price</th>
              <th className="p-2">Qty</th>
            </tr>
          </thead>

          <tbody>
            {(showAllTrades
              ? tradeHistoryRef.current
              : tradeHistoryRef.current.slice(-5)
            )
              .slice() // safe copy
              .reverse() // newest first
              .map((t, i) => (
                <tr key={i} className="border-t border-slate-700">
                  <td className="p-2 text-slate-400">{String(t.time)}</td>

                  <td className="p-2 font-semibold">{t.symbol}</td>

                  <td
                    className={`p-2 font-semibold ${
                      t.type === "BUY" ? "text-green-400" : "text-red-400"
                    }`}
                  >
                    {t.type}
                  </td>

                  <td className="p-2">₹{t.price.toFixed(2)}</td>

                  <td className="p-2">{t.quantity}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
