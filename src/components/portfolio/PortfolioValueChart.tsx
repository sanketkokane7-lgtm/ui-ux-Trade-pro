"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Portfolio, MarketPrice } from "@/lib/types";
import { Dispatch, SetStateAction, useEffect } from "react";

type Point = {
  time: string;
  value: number;
};

export default function PortfolioValueChart({
  portfolio,
  prices,
  history,
  setHistory,
}: {
  portfolio: Portfolio;
  prices: MarketPrice[];
  history: Point[];
  setHistory: Dispatch<SetStateAction<Point[]>>;
}) {
  useEffect(() => {
    const holdingsValue = portfolio.holdings.reduce((sum, h) => {
      const price =
        prices.find(p => p.symbol === h.symbol)?.price ?? 0;
      return sum + price * h.quantity;
    }, 0);

    const totalValue = portfolio.cash + holdingsValue;

    setHistory(prev => [
      ...prev.slice(-50),
      {
        time: new Date().toLocaleTimeString(),
        value: Number(totalValue.toFixed(2)),
      },
    ]);
  }, [portfolio, prices, setHistory]);

  return (
    <div className="bg-slate-900 p-4 rounded-lg border border-slate-700">
      <h2 className="font-semibold mb-2 text-white">
        Portfolio Value Over Time
      </h2>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={history}>
            <XAxis dataKey="time" hide />
            <YAxis />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="value"
              stroke="#22c55e"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
