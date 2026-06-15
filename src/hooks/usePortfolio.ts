import { addTrade } from "@/firebase/firestore";
import { useUserData } from "@/context/UserDataContext";

export const usePortfolio = () => {
  const { user, portfolio } = useUserData();

  const buy = async (symbol: string, qty: number, price: number) => {
    if (!user) return;

    await addTrade(user.uid, {
      symbol,
      qty,
      price,
      type: "BUY",
    });
  };

  const sell = async (symbol: string, qty: number, price: number) => {
    if (!user) return;

    await addTrade(user.uid, {
      symbol,
      qty,
      price,
      type: "SELL",
    });
  };

  return { portfolio, buy, sell };
};
