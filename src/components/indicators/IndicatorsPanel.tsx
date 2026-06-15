"use client";

import { addIndicator } from "@/firebase/firestore";
import { useUserData } from "@/context/UserDataContext";

const INDICATORS = ["SMA", "EMA", "RSI", "MACD"];

export default function IndicatorsPanel() {
  const { user } = useUserData();

  const apply = async (name: string) => {
    if (!user) return;
    await addIndicator(user.uid, {
      name,
      appliedAt: new Date(),
    });
    alert(`${name} applied`);
  };

  return (
    <div className="bg-gray-800 p-4 rounded-lg space-y-3">
      <h3 className="text-white font-semibold">
        Chart Indicators
      </h3>

      {INDICATORS.map((i) => (
        <button
          key={i}
          onClick={() => apply(i)}
          className="w-full bg-gray-700 text-white py-2 rounded hover:bg-blue-500"
        >
          Apply {i}
        </button>
      ))}
    </div>
  );
}
