import { useState } from "react";
import { Portfolio, MarketPrice, AssetSymbol } from "@/lib/types";
import { buyAsset, sellAsset } from "@/lib/portfolioEngine";

export default function TradePanel({
  prices,
  portfolio,
  setPortfolio,
}: {
  prices: MarketPrice[];
  portfolio: Portfolio;
  setPortfolio: (p: Portfolio) => void;
}) {
  const [symbol, setSymbol] = useState<AssetSymbol>("AAPL");
  const [qty, setQty] = useState(1);

  const price = prices.find(p => p.symbol === symbol)?.price ?? 0;

  function execute(type: "BUY" | "SELL") {
    const copy = structuredClone(portfolio);

    try {
      type === "BUY"
        ? buyAsset(copy, symbol, qty, price)
        : sellAsset(copy, symbol, qty, price);

      setPortfolio(copy);
    } catch (err: any) {
      alert(err.message);
    }
  }

  return (
    <div className="bg-slate-900 p-4 rounded-lg border border-slate-700 space-y-3">
      <h2 className="font-semibold">Trade</h2>

      <div className="flex gap-3">
        <select
          value={symbol}
          onChange={e => setSymbol(e.target.value as AssetSymbol)}
          className="bg-slate-800 px-2 py-1 rounded"
        >
          {prices.map(p => (
            <option key={p.symbol}>{p.symbol}</option>
          ))}
        </select>

        <input
          type="number"
          value={qty}
          min={1}
          onChange={e => setQty(+e.target.value)}
          className="bg-slate-800 px-2 py-1 w-24 rounded"
        />

        <button
          onClick={() => execute("BUY")}
          className="bg-green-600 px-3 py-1 rounded"
        >
          Buy
        </button>

        <button
          onClick={() => execute("SELL")}
          className="bg-red-600 px-3 py-1 rounded"
        >
          Sell
        </button>
      </div>

      <div className="text-sm text-slate-400">
        Cash: ₹{portfolio.cash.toFixed(2)}
      </div>
    </div>
  );
}
