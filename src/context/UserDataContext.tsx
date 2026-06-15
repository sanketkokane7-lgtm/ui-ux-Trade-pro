"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";

import { auth } from "@/firebase/firebase";
import { db } from "@/firebase/firebase";
import {
  listenWatchlist,
  listenPortfolio,
} from "@/firebase/firestore";

/* ---------------- TYPES ---------------- */

type UserDataContextType = {
  user: User | null;
  userDoc: any | null;
  watchlist: any[];
  portfolio: any[];
  loading: boolean;
};

const UserDataContext = createContext<UserDataContextType | null>(null);

/* ---------------- PROVIDER ---------------- */

export const UserDataProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userDoc, setUserDoc] = useState<any | null>(null);
  const [watchlist, setWatchlist] = useState<any[]>([]);
  const [portfolio, setPortfolio] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubUserDoc: (() => void) | undefined;
    let unsubWatchlist: (() => void) | undefined;
    let unsubPortfolio: (() => void) | undefined;

    const unsubAuth = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);

      // 🔄 CLEAN UP PREVIOUS LISTENERS
      if (unsubUserDoc) unsubUserDoc();
      if (unsubWatchlist) unsubWatchlist();
      if (unsubPortfolio) unsubPortfolio();

      if (!firebaseUser) {
        // 🔓 LOGOUT STATE
        setUserDoc(null);
        setWatchlist([]);
        setPortfolio([]);
        setLoading(false);
        return;
      }

      // 🔥 BASE USER DOCUMENT (CRITICAL)
      const userRef = doc(db, "users", firebaseUser.uid);
      unsubUserDoc = onSnapshot(userRef, (snap) => {
        if (snap.exists()) {
          setUserDoc(snap.data());
        }
        setLoading(false); // ✅ loading ends ONLY after user doc loads
      });

      // 🔥 SUBCOLLECTIONS (REAL-TIME)
      unsubWatchlist = listenWatchlist(
        firebaseUser.uid,
        setWatchlist
      );

      unsubPortfolio = listenPortfolio(
        firebaseUser.uid,
        setPortfolio
      );
    });

    return () => {
      unsubAuth();
      if (unsubUserDoc) unsubUserDoc();
      if (unsubWatchlist) unsubWatchlist();
      if (unsubPortfolio) unsubPortfolio();
    };
  }, []);

  return (
    <UserDataContext.Provider
      value={{
        user,
        userDoc,
        watchlist,
        portfolio,
        loading,
      }}
    >
      {children}
    </UserDataContext.Provider>
  );
};

/* ---------------- HOOK ---------------- */

export const useUserData = () => {
  const ctx = useContext(UserDataContext);
  if (!ctx) {
    throw new Error(
      "useUserData must be used inside UserDataProvider"
    );
  }
  return ctx;
};
