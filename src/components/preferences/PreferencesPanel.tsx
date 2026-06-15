"use client";

import { useState, useEffect } from "react";
import { updatePreferences } from "@/firebase/firestore";
import { useUserData } from "@/context/UserDataContext";

export default function PreferencesPanel() {
  const { user } = useUserData();
  const [theme, setTheme] = useState("dark");
  const [tab, setTab] = useState("Stocks");

  const save = async () => {
    if (!user) return;
    await updatePreferences(user.uid, {
      theme,
      defaultTab: tab,
    });
    alert("Preferences saved");
  };

  return (
    <div className="bg-gray-800 p-4 rounded-lg space-y-3">
      <h3 className="text-white font-semibold">
        Preferences
      </h3>

      <select
        value={theme}
        onChange={(e) => setTheme(e.target.value)}
        className="w-full bg-gray-700 text-white p-2 rounded"
      >
        <option value="dark">Dark Theme</option>
        <option value="light">Light Theme</option>
      </select>

      <select
        value={tab}
        onChange={(e) => setTab(e.target.value)}
        className="w-full bg-gray-700 text-white p-2 rounded"
      >
        <option value="Stocks">Stocks</option>
        <option value="Mutual Funds">Mutual Funds</option>
        <option value="ETFs">ETFs</option>
      </select>

      <button
        onClick={save}
        className="w-full bg-blue-500 text-white py-2 rounded"
      >
        Save Preferences
      </button>
    </div>
  );
}
