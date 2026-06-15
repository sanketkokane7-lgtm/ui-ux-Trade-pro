export type Position = {
  quantity: number;
  avgPrice: number;
};

export type PortfolioState = {
  cash: number;
  positions: Record<string, Position>;
  realizedPnL: number;
};

export type Trade = {
  time: any;
  symbol: string;
  type: "BUY" | "SELL";
  price: number;
  quantity: number;
};

export function createPortfolio(
  initialCash = 100000
): PortfolioState {
  return {
    cash: initialCash,
    positions: {},
    realizedPnL: 0,
  };
}

export function executeTrade(
  portfolio: PortfolioState,
  trade: Trade
) {
  const { symbol, type, price, quantity } = trade;

  if (type === "BUY") {
    const cost = price * quantity;
    if (portfolio.cash < cost) return;

    const pos = portfolio.positions[symbol] || {
      quantity: 0,
      avgPrice: 0,
    };

    const newQty = pos.quantity + quantity;
    const newAvg =
      (pos.quantity * pos.avgPrice + cost) / newQty;

    portfolio.positions[symbol] = {
      quantity: newQty,
      avgPrice: newAvg,
    };

    portfolio.cash -= cost;
  }

  if (type === "SELL") {
    const pos = portfolio.positions[symbol];
    if (!pos || pos.quantity < quantity) return;

    const pnl =
      (price - pos.avgPrice) * quantity;

    portfolio.realizedPnL += pnl;
    portfolio.cash += price * quantity;

    pos.quantity -= quantity;

    if (pos.quantity === 0) {
      delete portfolio.positions[symbol];
    }
  }
}
