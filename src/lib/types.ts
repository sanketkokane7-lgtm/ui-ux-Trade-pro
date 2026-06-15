export type AssetSymbol = "AAPL" | "GOOGL" | "MSFT" | "TSLA";

export type MarketPrice = {
  symbol: AssetSymbol;
  price: number;
  time: number;
};

export type Holding = {
  symbol: AssetSymbol;
  quantity: number;
  avgCost: number;
};

export type Trade = {
  symbol: AssetSymbol;
  quantity: number;
  price: number;
  type: "BUY" | "SELL";
  fee: number;
  time: number;
};

export type Portfolio = {
  cash: number;
  holdings: Holding[];
  tradeHistory: Trade[];
};

export type PnLSummary = {
  portfolioValue: number;
  unrealized: number;
  realized: number;
  total: number;
};