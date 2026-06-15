import { Portfolio, MarketPrice, PnLSummary } from "./types";

export function calculatePnL(
  portfolio: Portfolio,
  prices: MarketPrice[]
): PnLSummary {
  let unrealized = 0;

  portfolio.holdings.forEach(h => {
    const marketPrice =
      prices.find(p => p.symbol === h.symbol)?.price ?? 0;

    unrealized += (marketPrice - h.avgCost) * h.quantity;
  });

  const realized = (portfolio as any).realizedPnL ?? 0;

  const holdingsValue = portfolio.holdings.reduce((sum, h) => {
    const price =
      prices.find(p => p.symbol === h.symbol)?.price ?? 0;
    return sum + price * h.quantity;
  }, 0);

  const portfolioValue = portfolio.cash + holdingsValue;

  return {
    realized,
    unrealized,
    total: realized + unrealized,
    portfolioValue,
  };
}
