"use client";

import { useAuth } from "@/context/AuthContext";
import { updateUserDocument } from "@/firebase/firestore";
import { useState } from "react";

export default function WatchlistManager() {
  const { user, userData, setUserData } = useAuth();
  const [symbol, setSymbol] = useState("");

  if (!user || !userData) return null;

  const addToWatchlist = async () => {
    if (!symbol) return;

    // Prevent duplicates
    if (userData.watchlist?.includes(symbol)) return;

    const updatedWatchlist = [
      ...(userData.watchlist || []),
      symbol.toUpperCase(),
    ];

    // 1️⃣ Update local state (instant UI update)
    setUserData({
      ...userData,
      watchlist: updatedWatchlist,
    });

    // 2️⃣ Persist to Firestore
    await updateUserDocument(user.uid, {
      watchlist: updatedWatchlist,
    });

    setSymbol("");
  };

  const removeFromWatchlist = async (item: string) => {
    const updatedWatchlist = userData.watchlist.filter(
      (s: string) => s !== item
    );

    setUserData({
      ...userData,
      watchlist: updatedWatchlist,
    });

    await updateUserDocument(user.uid, {
      watchlist: updatedWatchlist,
    });
  };

  return (
    <div style={{ marginTop: 20 }}>
      <h3>Watchlist</h3>

      <input
        placeholder="e.g. BTC, AAPL"
        value={symbol}
        onChange={(e) => setSymbol(e.target.value)}
      />

      <button onClick={addToWatchlist}>Add</button>

      <ul>
        {userData.watchlist?.map((item: string) => (
          <li key={item}>
            {item}
            <button onClick={() => removeFromWatchlist(item)}>❌</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
