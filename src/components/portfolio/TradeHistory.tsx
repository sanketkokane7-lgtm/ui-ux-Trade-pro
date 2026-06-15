import { Portfolio } from "@/lib/types";

export default function TradeHistory({
  portfolio,
}: {
  portfolio: Portfolio;
}) {
  return (
    <div className="bg-slate-900 p-4 rounded-lg border border-slate-700">
      <h2 className="font-semibold mb-2">Trade History</h2>

      <ul className="text-sm space-y-1">
        {portfolio.tradeHistory.map((t, i) => (
          <li key={i}>
            {t.type} {t.quantity} {t.symbol} @ {t.price.toFixed(2)}
          </li>
        ))}
      </ul>
    </div>
  );
}
