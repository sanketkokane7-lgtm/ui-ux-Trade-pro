import { AssetSymbol, MarketPrice } from "./types";

const basePrices: Record<AssetSymbol, number> = {
  AAPL: 180,
  GOOGL: 140,
  MSFT: 420,
  TSLA: 250,
};

let prices = { ...basePrices };

export function getInitialPrices(): MarketPrice[] {
  return Object.entries(prices).map(([symbol, price]) => ({
    symbol: symbol as AssetSymbol,
    price,
    time: Date.now(),
  }));
}

export function updatePrices(): MarketPrice[] {
  return Object.entries(prices).map(([symbol, price]) => {
    const change = (Math.random() - 0.5) * 2; // volatility
    const newPrice = Math.max(1, price + change);

    prices[symbol as AssetSymbol] = newPrice;

    return {
      symbol: symbol as AssetSymbol,
      price: newPrice,
      time: Date.now(),
    };
  });
}
