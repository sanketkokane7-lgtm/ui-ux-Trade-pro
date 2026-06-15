export type ChartType = "line" | "bar" | "candlestick";

export type AssetConfig = {
  symbol: string;
  visible: boolean;
  chartType: ChartType;
  color: string;
};
