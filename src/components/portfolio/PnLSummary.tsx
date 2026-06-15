import { Portfolio, MarketPrice } from "@/lib/types";
import { calculatePnL } from "@/lib/pnlCalculator";

export default function PnLSummary({
  portfolio,
  prices,
}: {
  portfolio: Portfolio;
  prices: MarketPrice[];
}) {
  const pnl = calculatePnL(portfolio, prices);

  return (
    <div className="grid grid-cols-4 gap-4 bg-slate-900 p-4 rounded-lg border border-slate-700">
      <Stat label="Portfolio Value" value={pnl.portfolioValue} />
      <Stat label="Unrealized P&L" value={pnl.unrealized} />
      <Stat label="Realized P&L" value={pnl.realized} />
      <Stat label="Total P&L" value={pnl.total} />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="text-xs text-slate-400">{label}</div>
      <div
        className={`text-lg font-semibold ${
          value >= 0 ? "text-green-400" : "text-red-400"
        }`}
      >
        ₹{value.toFixed(2)}
      </div>
    </div>
  );
}
