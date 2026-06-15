"use client";

import { useUserData } from "@/context/UserDataContext";

export default function PortfolioList() {
  const { portfolio } = useUserData();

  if (portfolio.length === 0) {
    return (
      <p className="text-gray-400">
        No trades yet
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {portfolio.map((t) => (
        <div
          key={t.id}
          className="bg-gray-800 p-3 rounded flex justify-between"
        >
          <div>
            <p className="text-white font-semibold">
              {t.symbol}
            </p>
            <p className="text-xs text-gray-400">
              {t.type} • Qty: {t.qty}
            </p>
          </div>

          <div
            className={
              t.type === "BUY"
                ? "text-green-500"
                : "text-red-500"
            }
          >
            ₹{t.price}
          </div>
        </div>
      ))}
    </div>
  );
}
