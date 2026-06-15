import { Portfolio, AssetSymbol, Trade } from "./types";

const TRANSACTION_FEE_RATE = 0.001; // 0.1%

export function createPortfolio(initialCash: number): Portfolio {
  return {
    cash: initialCash,
    holdings: [],
    tradeHistory: [],
  };
}

export function buyAsset(
  portfolio: Portfolio,
  symbol: AssetSymbol,
  quantity: number,
  price: number
) {
  const cost = quantity * price;
  const fee = cost * TRANSACTION_FEE_RATE;
  const total = cost + fee;

  if (portfolio.cash < total) {
    throw new Error("Insufficient balance");
  }

  portfolio.cash -= total;

  const holding = portfolio.holdings.find(h => h.symbol === symbol);

  if (holding) {
    const newQty = holding.quantity + quantity;
    holding.avgCost =
      (holding.avgCost * holding.quantity + cost) / newQty;
    holding.quantity = newQty;
  } else {
    portfolio.holdings.push({
      symbol,
      quantity,
      avgCost: price,
    });
  }

  portfolio.tradeHistory.push({
    symbol,
    quantity,
    price,
    type: "BUY",
    fee,
    time: Date.now(),
  });
}

export function sellAsset(
  portfolio: Portfolio,
  symbol: AssetSymbol,
  quantity: number,
  price: number
) {
  const holding = portfolio.holdings.find(h => h.symbol === symbol);

  if (!holding || holding.quantity < quantity) {
    throw new Error("Not enough holdings");
  }

  const proceeds = quantity * price;
  const fee = proceeds * TRANSACTION_FEE_RATE;

  portfolio.cash += proceeds - fee;
  holding.quantity -= quantity;

  if (holding.quantity === 0) {
    portfolio.holdings = portfolio.holdings.filter(
      h => h.symbol !== symbol
    );
  }

  portfolio.tradeHistory.push({
    symbol,
    quantity,
    price,
    type: "SELL",
    fee,
    time: Date.now(),
  });
}
