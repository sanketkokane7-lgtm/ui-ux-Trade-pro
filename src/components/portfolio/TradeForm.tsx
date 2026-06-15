"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { usePortfolio } from "@/hooks/usePortfolio";

export default function TradeForm({ symbol }: { symbol: string }) {
  const { buy, sell } = usePortfolio();
  const [qty, setQty] = useState(1);
  const [price, setPrice] = useState(100);

  return (
    <motion.div
      className="bg-gray-800 p-4 rounded-lg space-y-3"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <h3 className="text-white font-semibold">
        Trade {symbol}
      </h3>

      <input
        type="number"
        value={qty}
        min={1}
        onChange={(e) => setQty(Number(e.target.value))}
        placeholder="Quantity"
        className="w-full p-2 bg-gray-700 text-white rounded"
      />

      <input
        type="number"
        value={price}
        min={1}
        onChange={(e) => setPrice(Number(e.target.value))}
        placeholder="Price"
        className="w-full p-2 bg-gray-700 text-white rounded"
      />

      <div className="flex gap-2">
        <button
          onClick={() => buy(symbol, qty, price)}
          className="flex-1 bg-green-500 text-black py-2 rounded"
        >
          Buy
        </button>

        <button
          onClick={() => sell(symbol, qty, price)}
          className="flex-1 bg-red-500 text-white py-2 rounded"
        >
          Sell
        </button>
      </div>
    </motion.div>
  );
}
