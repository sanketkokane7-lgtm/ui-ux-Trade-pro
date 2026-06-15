export type Trade = {
  symbol: string;
  qty: number;
  price: number;
  type: "BUY" | "SELL";
};

export type Holding = {
  symbol: string;
  qty: number;
  avgBuyPrice: number;
  invested: number;
};

export const calculateHoldings = (trades: Trade[]): Holding[] => {
  const map: Record<string, any> = {};

  trades.forEach((t) => {
    if (!map[t.symbol]) {
      map[t.symbol] = {
        buyQty: 0,
        buyValue: 0,
        sellQty: 0,
      };
    }

    if (t.type === "BUY") {
      map[t.symbol].buyQty += t.qty;
      map[t.symbol].buyValue += t.qty * t.price;
    } else {
      map[t.symbol].sellQty += t.qty;
    }
  });

  return Object.keys(map)
    .map((symbol) => {
      const data = map[symbol];
      const netQty = data.buyQty - data.sellQty;

      if (netQty <= 0) return null;

      const avgBuyPrice = data.buyValue / data.buyQty;
      const invested = avgBuyPrice * netQty;

      return {
        symbol,
        qty: netQty,
        avgBuyPrice,
        invested,
      };
    })
    .filter(Boolean) as Holding[];
};
