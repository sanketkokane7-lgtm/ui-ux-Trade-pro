"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Portfolio, MarketPrice } from "@/lib/types";

const COLORS = ["#22c55e", "#3b82f6", "#f59e0b", "#ef4444"];

export default function AssetAllocationChart({
  portfolio,
  prices,
}: {
  portfolio: Portfolio;
  prices: MarketPrice[];
}) {
  const data = portfolio.holdings.map(h => {
    const price =
      prices.find(p => p.symbol === h.symbol)?.price ?? 0;

    return {
      name: h.symbol,
      value: price * h.quantity,
    };
  });

  if (data.length === 0) {
    return (
      <div className="bg-slate-900 p-4 rounded-lg border border-slate-700 text-slate-400">
        No holdings yet
      </div>
    );
  }

  return (
    <div className="bg-slate-900 p-4 rounded-lg border border-slate-700">
      <h2 className="font-semibold mb-2 text-white">
        Asset Allocation
      </h2>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              outerRadius={90}
              label
            >
              {data.map((_, index) => (
                <Cell
                  key={index}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
