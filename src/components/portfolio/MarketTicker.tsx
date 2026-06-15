import { MarketPrice } from "@/lib/types";

export default function MarketTicker({ prices }: { prices: MarketPrice[] }) {
  return (
    <div className="flex gap-4 bg-slate-900 p-4 rounded-lg border border-slate-700">
      {prices.map(p => (
        <div key={p.symbol} className="text-sm">
          <span className="font-semibold">{p.symbol}</span>
          <div className="text-green-400">₹{p.price.toFixed(2)}</div>
        </div>
      ))}
    </div>
  );
}
