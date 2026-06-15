export function calculateSMA(
  data: number[],
  period: number
): number | null {
  if (data.length < period) return null;

  const slice = data.slice(-period);
  const sum = slice.reduce((a, b) => a + b, 0);
  return Number((sum / period).toFixed(2));
}

export function calculateRSI(
  data: number[],
  period = 14
): number | null {
  if (data.length < period + 1) return null;

  let gains = 0;
  let losses = 0;

  for (let i = data.length - period; i < data.length; i++) {
    const diff = data[i] - data[i - 1];
    if (diff >= 0) gains += diff;
    else losses += Math.abs(diff);
  }

  if (losses === 0) return 100;

  const rs = gains / losses;
  return Number((100 - 100 / (1 + rs)).toFixed(2));
}

export function calculateVolatility(
  data: number[]
): number | null {
  if (data.length < 2) return null;

  const mean =
    data.reduce((a, b) => a + b, 0) / data.length;

  const variance =
    data.reduce((a, b) => a + (b - mean) ** 2, 0) /
    data.length;

  return Number(Math.sqrt(variance).toFixed(2));
}
