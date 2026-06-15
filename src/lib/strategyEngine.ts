type Candle = {
  time: any;
  open: number;
  high: number;
  low: number;
  close: number;
};

export type TradeSignal = {
  time: any;
  type: "BUY" | "SELL";
  price: number;
  reason: string;
};

/* -------- Moving Average -------- */
function movingAverage(data: Candle[], period: number) {
  if (data.length < period) return null;

  const slice = data.slice(-period);
  const sum = slice.reduce((acc, c) => acc + c.close, 0);
  return sum / period;
}

/* -------- RSI -------- */
function calculateRSI(data: Candle[], period = 14) {
  if (data.length < period + 1) return null;

  let gains = 0;
  let losses = 0;

  for (let i = data.length - period; i < data.length; i++) {
    const diff = data[i].close - data[i - 1].close;
    if (diff >= 0) gains += diff;
    else losses += Math.abs(diff);
  }

  const rs = gains / (losses || 1);
  return 100 - 100 / (1 + rs);
}

/* -------- Strategy Runner -------- */
export function runStrategy(
  data: Candle[],
  config: {
    maPeriod?: number;
    rsiSell?: number;
  }
): TradeSignal[] {
  const signals: TradeSignal[] = [];

  const last = data[data.length - 1];
  const prev = data[data.length - 2];

  // 📈 Moving Average Crossover (BUY)
  if (config.maPeriod) {
    const ma = movingAverage(data, config.maPeriod);
    if (
      ma &&
      prev.close < ma &&
      last.close > ma
    ) {
      signals.push({
        time: last.time,
        type: "BUY",
        price: last.close,
        reason: `Price crossed above MA(${config.maPeriod})`,
      });
    }
  }

  // 📉 RSI Overbought (SELL)
  if (config.rsiSell) {
    const rsi = calculateRSI(data);
    if (rsi && rsi > config.rsiSell) {
      signals.push({
        time: last.time,
        type: "SELL",
        price: last.close,
        reason: `RSI > ${config.rsiSell}`,
      });
    }
  }

  return signals;
}
