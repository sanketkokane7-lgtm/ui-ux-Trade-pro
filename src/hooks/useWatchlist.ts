import { addToWatchlist, removeFromWatchlist } from "@/firebase/firestore";
import { useUserData } from "@/context/UserDataContext";

export const useWatchlist = () => {
  const { user, watchlist } = useUserData();

  const isInWatchlist = (symbol: string) =>
    watchlist.some((w) => w.symbol === symbol);

  const add = async (symbol: string) => {
    if (!user) return;
    await addToWatchlist(user.uid, symbol);
  };

  const remove = async (symbol: string) => {
    if (!user) return;
    await removeFromWatchlist(user.uid, symbol);
  };

  return { watchlist, isInWatchlist, add, remove };
};
