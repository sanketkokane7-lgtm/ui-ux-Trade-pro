"use client";

export default function AssetSelector({
  assets,
  selected,
  onChange,
}: {
  assets: string[];
  selected: string[];
  onChange: (val: string[]) => void;
}) {
  return (
    <div className="flex gap-3">
      {assets.map(asset => (
        <button
          key={asset}
          onClick={() =>
            selected.includes(asset)
              ? onChange(selected.filter(a => a !== asset))
              : onChange([...selected, asset])
          }
          className={`px-4 py-2 rounded-lg border
            ${
              selected.includes(asset)
                ? "bg-blue-600 text-white"
                : "bg-slate-900 text-slate-300 border-slate-700"
            }`}
        >
          {asset}
        </button>
      ))}
    </div>
  );
}
