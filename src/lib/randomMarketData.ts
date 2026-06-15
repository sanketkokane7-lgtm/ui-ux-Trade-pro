import { Time } from "lightweight-charts";

export type ChartType = "line" | "candlestick" | "bar";

export type AssetConfig = {
  symbol: string;
  type: ChartType;
  color: string;
  visible: boolean;
};

// ------------------------------
// TIME HANDLING
// ------------------------------
let lastTime = Math.floor(Date.now() / 1000);

function getTime(offsetMinutes: number): Time {
  return (lastTime - offsetMinutes * 60) as Time;
}

// ------------------------------
// INITIAL DATA
// ------------------------------
export function generateInitialData(
  type: ChartType,
  base: number
) {
  let price = base;
  const data: any[] = [];

  for (let i = 30; i >= 0; i--) {
    const change = (Math.random() - 0.5) * 5;
    price += change;

    // ✅ BAR & CANDLESTICK = OHLC
    if (type === "candlestick" || type === "bar") {
      const open = price;
      const close = open + (Math.random() - 0.5) * 5;

      data.push({
        time: getTime(i),
        open,
        high: Math.max(open, close) + Math.random() * 3,
        low: Math.min(open, close) - Math.random() * 3,
        close,
      });
    }

    // ✅ LINE = value
    if (type === "line") {
      data.push({
        time: getTime(i),
        value: Number(price.toFixed(2)),
      });
    }
  }

  data.sort((a, b) => (a.time as number) - (b.time as number));
  lastTime = data[data.length - 1].time as number;

  return data;
}

// ------------------------------
// REAL-TIME POINT
// ------------------------------
export function generateNextPoint(
  type: ChartType,
  lastPrice: number
) {
  lastTime += 60;
  const change = (Math.random() - 0.5) * 4;
  const price = lastPrice + change;

  // ✅ BAR & CANDLESTICK
  if (type === "candlestick" || type === "bar") {
    return {
      time: lastTime as Time,
      open: lastPrice,
      close: price,
      high: Math.max(lastPrice, price) + Math.random() * 2,
      low: Math.min(lastPrice, price) - Math.random() * 2,
    };
  }

  // ✅ LINE
  return {
    time: lastTime as Time,
    value: Number(price.toFixed(2)),
  };
}

