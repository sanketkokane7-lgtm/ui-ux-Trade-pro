"use client";

import { useEffect, useState } from "react";
import { getInitialPrices, updatePrices } from "@/lib/marketSimulator";
import { createPortfolio } from "@/lib/portfolioEngine";
import { MarketPrice, Portfolio } from "@/lib/types";

import MarketTicker from "@/components/portfolio/MarketTicker";
import TradePanel from "@/components/portfolio/TradePanel";
import HoldingsTable from "@/components/portfolio/HoldingsTable";
import TradeHistory from "@/components/portfolio/TradeHistory";

export default function PortfolioPage() {
  const [prices, setPrices] = useState<MarketPrice[]>([]);
  const [portfolio, setPortfolio] = useState<Portfolio>(
    createPortfolio(100_000)
  );

  useEffect(() => {
    setPrices(getInitialPrices());

    const interval = setInterval(() => {
      setPrices(updatePrices());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-6 space-y-6 text-white">
      <h1 className="text-2xl font-semibold">Portfolio Simulator</h1>

      <MarketTicker prices={prices} />

      <TradePanel
        prices={prices}
        portfolio={portfolio}
        setPortfolio={setPortfolio}
      />

      <HoldingsTable prices={prices} portfolio={portfolio} />

      <TradeHistory portfolio={portfolio} />
    </div>
  );
}
