"use client";

import {
  calculateSMA,
  calculateRSI,
  calculateVolatility,
} from "@/lib/indicators";
import { useState } from "react";

type Props = {
  prices: number[];
  symbol: string;
};

type RangeKey = "1D" | "5D" | "1M" | "3M";

const RANGE_MAP: Record<RangeKey, number> = {
  "1D": 50,
  "5D": 200,
  "1M": 500,
  "3M": 1000,
};

export default function AnalyticsDashboard({ prices, symbol }: Props) {
  // ---------------- STATE ----------------
  const [range, setRange] = useState<RangeKey>("1D");
  const [showSMA, setShowSMA] = useState(true);
  const [showRSI, setShowRSI] = useState(true);
  const [showVolatility, setShowVolatility] = useState(true);

  // ---------------- DATA SLICING ----------------
  const visiblePrices = prices.slice(
    -RANGE_MAP[range]
  );

  // ---------------- CALCULATIONS ----------------
  const sma = calculateSMA(visiblePrices, 20);
  const rsi = calculateRSI(visiblePrices);
  const volatility = calculateVolatility(visiblePrices);

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-slate-200">
      <h3 className="font-semibold mb-3">
        📊 Analytics — {symbol}
      </h3>

      {/* -------- RANGE SELECTOR -------- */}
      <div className="flex gap-2 mb-3 text-xs">
        {(Object.keys(RANGE_MAP) as RangeKey[]).map((r) => (
          <button
            key={r}
            onClick={() => setRange(r)}
            className={`px-2 py-1 rounded border ${
              range === r
                ? "bg-blue-500 text-white border-blue-500"
                : "border-slate-700 text-slate-300"
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      {/* -------- INDICATOR TOGGLES -------- */}
      <div className="flex gap-4 mb-4 text-xs text-slate-300">
        <label className="flex items-center gap-1">
          <input
            type="checkbox"
            checked={showSMA}
            onChange={() => setShowSMA(!showSMA)}
          />
          SMA
        </label>

        <label className="flex items-center gap-1">
          <input
            type="checkbox"
            checked={showRSI}
            onChange={() => setShowRSI(!showRSI)}
          />
          RSI
        </label>

        <label className="flex items-center gap-1">
          <input
            type="checkbox"
            checked={showVolatility}
            onChange={() => setShowVolatility(!showVolatility)}
          />
          Volatility
        </label>
      </div>

      {/* -------- ANALYTICS GRID -------- */}
      <div className="grid grid-cols-2 gap-4 text-sm">
        {showSMA && (
          <div>
            <span className="text-slate-400">SMA (20)</span>
            <div>{sma ?? "—"}</div>
          </div>
        )}

        {showRSI && (
          <div>
            <span className="text-slate-400">RSI</span>
            <div
              className={
                rsi && rsi > 70
                  ? "text-red-400"
                  : rsi && rsi < 30
                  ? "text-green-400"
                  : ""
              }
            >
              {rsi ?? "—"}
            </div>
          </div>
        )}

        {showVolatility && (
          <div>
            <span className="text-slate-400">Volatility</span>
            <div>{volatility ?? "—"}</div>
          </div>
        )}
      </div>

      {/* -------- PRICE CHANGE -------- */}
      <div className="mt-4 text-sm">
        <span className="text-slate-400">Price Change %</span>
        <div>
          {visiblePrices.length > 1
            ? (
                ((visiblePrices.at(-1)! - visiblePrices[0]) /
                  visiblePrices[0]) *
                100
              ).toFixed(2) + "%"
            : "—"}
        </div>
      </div>
    </div>
  );
}
