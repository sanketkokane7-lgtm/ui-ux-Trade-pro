type Candle = {
  open: number;
  high: number;
  low: number;
  close: number;
  time: any;
};

export type PatternResult = {
  time: any;
  type: "Hammer" | "Doji" | "Bullish Engulfing" | "Bearish Engulfing";
};

/* -------- DOJI -------- */
function isDoji(c: Candle) {
  const body = Math.abs(c.close - c.open);
  const range = c.high - c.low;
  return body <= range * 0.1;
}

/* -------- HAMMER -------- */
function isHammer(c: Candle) {
  const body = Math.abs(c.close - c.open);
  const lowerWick = Math.min(c.open, c.close) - c.low;
  const upperWick = c.high - Math.max(c.open, c.close);

  return lowerWick >= body * 2 && upperWick <= body;
}

/* -------- ENGULFING -------- */
function isBullishEngulfing(prev: Candle, curr: Candle) {
  return (
    prev.close < prev.open &&
    curr.close > curr.open &&
    curr.open < prev.close &&
    curr.close > prev.open
  );
}

function isBearishEngulfing(prev: Candle, curr: Candle) {
  return (
    prev.close > prev.open &&
    curr.close < curr.open &&
    curr.open > prev.close &&
    curr.close < prev.open
  );
}

/* -------- MAIN FUNCTION -------- */
export function detectPatterns(data: Candle[]): PatternResult[] {
  const patterns: PatternResult[] = [];

  for (let i = 1; i < data.length; i++) {
    const prev = data[i - 1];
    const curr = data[i];

    if (isDoji(curr)) {
      patterns.push({ time: curr.time, type: "Doji" });
    }

    if (isHammer(curr)) {
      patterns.push({ time: curr.time, type: "Hammer" });
    }

    if (isBullishEngulfing(prev, curr)) {
      patterns.push({ time: curr.time, type: "Bullish Engulfing" });
    }

    if (isBearishEngulfing(prev, curr)) {
      patterns.push({ time: curr.time, type: "Bearish Engulfing" });
    }
  }

  return patterns;
}
