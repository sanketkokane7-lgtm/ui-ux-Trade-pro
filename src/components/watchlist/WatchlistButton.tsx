"use client";

import { motion } from "framer-motion";
import { Star, StarOff } from "lucide-react";
import { useWatchlist } from "@/hooks/useWatchlist";

export default function WatchlistButton({
  symbol,
}: {
  symbol: string;
}) {
  const { isInWatchlist, add, remove } = useWatchlist();
  const added = isInWatchlist(symbol);

  const toggle = async () => {
    if (added) {
      await remove(symbol);
    } else {
      await add(symbol);
    }
  };

  return (
    <motion.button
      onClick={toggle}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm
        ${
          added
            ? "bg-yellow-500 text-black"
            : "bg-gray-700 text-gray-300"
        }`}
    >
      {added ? <Star size={14} /> : <StarOff size={14} />}
      {added ? "Added" : "Watch"}
    </motion.button>
  );
}
