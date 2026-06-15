import { Portfolio, MarketPrice } from "@/lib/types";

export default function HoldingsTable({
  portfolio,
  prices,
}: {
  portfolio: Portfolio;
  prices: MarketPrice[];
}) {
  return (
    <div className="bg-slate-900 p-4 rounded-lg border border-slate-700">
      <h2 className="font-semibold mb-2">Holdings</h2>

      <table className="w-full text-sm">
        <thead>
          <tr className="text-slate-400">
            <th>Asset</th>
            <th>Qty</th>
            <th>Avg Cost</th>
            <th>Price</th>
            <th>P&L</th>
          </tr>
        </thead>
        <tbody>
          {portfolio.holdings.map(h => {
            const price =
              prices.find(p => p.symbol === h.symbol)?.price ?? 0;
            const pnl = (price - h.avgCost) * h.quantity;

            return (
              <tr key={h.symbol}>
                <td>{h.symbol}</td>
                <td>{h.quantity}</td>
                <td>{h.avgCost.toFixed(2)}</td>
                <td>{price.toFixed(2)}</td>
                <td
                  className={pnl >= 0 ? "text-green-400" : "text-red-400"}
                >
                  {pnl.toFixed(2)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
