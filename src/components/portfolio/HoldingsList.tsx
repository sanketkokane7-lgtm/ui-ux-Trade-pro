"use client";

import { useUserData } from "@/context/UserDataContext";
import { calculateHoldings } from "@/utils/calculateHoldings";

const getMockPrice = (avg: number) =>
  avg + (Math.random() * 2 - 1) * 20;

export default function HoldingsList() {
  const { portfolio } = useUserData();
  const holdings = calculateHoldings(portfolio);

  if (holdings.length === 0) {
    return (
      <p className="text-gray-400">
        No holdings yet
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {holdings.map((h) => {
        const currentPrice = getMockPrice(h.avgBuyPrice);
        const pnl =
          (currentPrice - h.avgBuyPrice) * h.qty;

        return (
          <div
            key={h.symbol}
            className="bg-gray-800 p-4 rounded flex justify-between"
          >
            <div>
              <p className="text-white font-semibold">
                {h.symbol}
              </p>
              <p className="text-xs text-gray-400">
                Qty: {h.qty} | Avg: ₹
                {h.avgBuyPrice.toFixed(2)}
              </p>
            </div>

            <div className="text-right">
              <p
                className={
                  pnl >= 0
                    ? "text-green-500"
                    : "text-red-500"
                }
              >
                ₹{pnl.toFixed(2)}
              </p>
              <p className="text-xs text-gray-400">
                Value ₹
                {(currentPrice * h.qty).toFixed(2)}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
