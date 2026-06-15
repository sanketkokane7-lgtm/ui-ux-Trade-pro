"use client";

import IndicatorsPanel from "@/components/indicators/IndicatorsPanel";
import PreferencesPanel from "@/components/preferences/PreferencesPanel";
import HoldingsList from "@/components/portfolio/HoldingsList";
import TradeForm from "@/components/portfolio/TradeForm";
import PortfolioList from "@/components/portfolio/PortfolioList";
import WatchlistButton from "@/components/watchlist/WatchlistButton";
import { logout } from "@/firebase/auth";
import { useUserData } from "@/context/UserDataContext";
import MultiAssetChart from "@/components/charts/MultiAssetChart";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import {
  Search,
  Bell,
  ShoppingCart,
  Menu,
  X,
  ArrowUpRight,
  ArrowDownRight,
  Zap,
  Globe,
  BookOpen,
} from "lucide-react";
import { useRouter } from "next/navigation";

/* ---------------- ANIMATIONS ---------------- */

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};

/* ---------------- HEADER ---------------- */

const Header = ({ email }: { email?: string | null }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <motion.header
      {...fadeInUp}
      className="flex justify-between items-center p-4 bg-gray-900 text-white"
    >
      <div className="flex items-center space-x-8">
        <span
          onClick={() => router.push("/")}
          className="text-2xl font-bold text-blue-500 cursor-pointer"
        >
          TradePro
        </span>

        <nav className="hidden md:block">
          <ul className="flex space-x-4">
            <li className="text-blue-500 flex items-center">
              <Zap size={16} className="mr-1" /> Explore
            </li>
            <li className="text-gray-300 flex items-center">
              <Globe size={16} className="mr-1" /> Investments
            </li>
            <li className="text-gray-300 flex items-center">
              <BookOpen size={16} className="mr-1" /> Learn
            </li>
          </ul>
        </nav>
      </div>

      <div className="hidden md:flex items-center space-x-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            placeholder="Search..."
            className="pl-10 pr-4 py-2 bg-gray-800 rounded-full text-sm"
          />
        </div>

        <Bell />
        <ShoppingCart />

        <span className="text-sm text-gray-400">{email}</span>

        <button
          onClick={handleLogout}
          className="bg-red-500 px-3 py-1 rounded-full text-sm"
        >
          Logout
        </button>
      </div>

      <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden">
        {isMenuOpen ? <X /> : <Menu />}
      </button>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            className="fixed top-0 right-0 h-full w-64 bg-gray-800 p-4 z-50"
          >
            <button
              onClick={() => setIsMenuOpen(false)}
              className="absolute top-4 right-4"
            >
              <X />
            </button>

            <ul className="mt-10 space-y-4">
              <li className="text-gray-300">{email}</li>
              <li
                className="text-red-500 cursor-pointer"
                onClick={handleLogout}
              >
                Logout
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};

/* ---------------- UTILS ---------------- */

const generateRandomChange = (value: number) => {
  const change = (Math.random() * 2 - 1) * 100;
  const percentChange = (change / value) * 100;
  return { change, percentChange };
};

/* ---------------- MARKET INDICES (WITH WATCHLIST) ---------------- */

const MarketIndices = () => {
  const router = useRouter();
  const [marketData, setMarketData] = useState([
    { name: "NIFTY50", value: 18245, change: 0, percentChange: 0 },
    { name: "SENSEX", value: 61002, change: 0, percentChange: 0 },
    { name: "BANKNIFTY", value: 43123, change: 0, percentChange: 0 },
  ]);

  useEffect(() => {
    const id = setInterval(() => {
      setMarketData((prev) =>
        prev.map((i) => {
          const { change, percentChange } = generateRandomChange(i.value);
          return {
            ...i,
            value: i.value + change,
            change,
            percentChange,
          };
        }),
      );
    }, 1000);

    return () => clearInterval(id);
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-6">
      {marketData.map((i) => (
        <div key={i.name} className="bg-gray-800 p-4 rounded-lg">
          <div className="flex justify-between items-center mb-2">
            <h3
              className="text-white font-semibold cursor-pointer"
              onClick={() => router.push(`/dashboard/${i.name}`)}
            >
              {i.name}
            </h3>

            {/* ⭐ WATCHLIST BUTTON (STEP-4) */}
            <WatchlistButton symbol={i.name} />
          </div>

          <div className="flex justify-between items-center">
            <span className="text-white">₹{i.value.toFixed(2)}</span>

            <span
              className={`flex items-center text-sm ${
                i.change >= 0 ? "text-green-500" : "text-red-500"
              }`}
            >
              {i.change >= 0 ? (
                <ArrowUpRight size={16} />
              ) : (
                <ArrowDownRight size={16} />
              )}
              {i.percentChange.toFixed(2)}%
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};

/* ---------------- MAIN DASHBOARD ---------------- */

export default function DashboardPage() {
  const { user, watchlist, loading } = useUserData();
  const router = useRouter();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
        Loading dashboard...
      </div>
    );
  }

  if (!user) {
    router.push("/login");
    return null;
  }

  return (
    <div className="bg-gray-900 min-h-screen text-gray-300">
      <Header email={user.email} />

      <main className="container mx-auto px-4">
        {/* WATCHLIST PREVIEW */}
        {watchlist.length > 0 && (
          <div className="my-4">
            <h3 className="text-white font-semibold mb-2">Your Watchlist</h3>
            <div className="flex gap-2 flex-wrap">
              {watchlist.map((w) => (
                <span
                  key={w.symbol}
                  className="bg-gray-800 px-3 py-1 rounded-full"
                >
                  {w.symbol}
                </span>
              ))}
            </div>
          </div>
        )}

        <MarketIndices />
        {/* ---------------- PORTFOLIO SECTION ---------------- */}
        <div className="my-10 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* BUY / SELL FORM */}
          <TradeForm symbol="NIFTY50" />

          {/* PORTFOLIO LIST */}
          <PortfolioList />
        </div>

        {/* ✅ HOLDINGS & P&L (THIS IS WHAT YOU ASKED) */}
        <div className="my-10">
          <h2 className="text-white text-xl font-semibold mb-4">
            Your Holdings
          </h2>

          <HoldingsList />
        </div>

        <div className="my-8">
          <MultiAssetChart />
        </div>

        {/* <div className="my-10">
          <PreferencesPanel />
        </div> */}

        <div className="my-10 grid grid-cols-1 md:grid-cols-2 gap-6">
          <PreferencesPanel />
          <IndicatorsPanel />
        </div>
      </main>
    </div>
  );
}
