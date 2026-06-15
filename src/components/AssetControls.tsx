"use client";

import { AssetConfig, ChartType } from "@/types/asset";

type Props = {
  assets: AssetConfig[];
  onChange: (assets: AssetConfig[]) => void;
};

export default function AssetControls({ assets, onChange }: Props) {
  const updateAsset = (index: number, updates: Partial<AssetConfig>) => {
    const copy = [...assets];
    copy[index] = { ...copy[index], ...updates };
    onChange(copy);
  };

  const addAsset = () => {
    onChange([
      ...assets,
      {
        symbol: `ASSET${assets.length + 1}`,
        visible: true,
        chartType: "line",
        color: "#3b82f6",
      },
    ]);
  };

  const removeAsset = (index: number) => {
    onChange(assets.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      {assets.map((a, i) => (
        <div key={i} className="flex gap-2 items-center">
          <span className="w-16">{a.symbol}</span>

          <select
            value={a.chartType}
            onChange={(e) =>
              updateAsset(i, { chartType: e.target.value as ChartType })
            }
          >
            <option value="line">Line</option>
            <option value="bar">Bar</option>
            <option value="candlestick">Candlestick</option>
          </select>

          <input
            type="color"
            value={a.color}
            onChange={(e) =>
              updateAsset(i, { color: e.target.value })
            }
          />

          <input
            type="checkbox"
            checked={a.visible}
            onChange={() =>
              updateAsset(i, { visible: !a.visible })
            }
          />

          <button onClick={() => removeAsset(i)}>❌</button>
        </div>
      ))}

      <button onClick={addAsset}>➕ Add Asset</button>
    </div>
  );
}
