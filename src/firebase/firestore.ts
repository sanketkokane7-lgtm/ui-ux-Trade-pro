import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  serverTimestamp,
  collection,
  onSnapshot,
  deleteDoc,
} from "firebase/firestore";
import { db } from "./firebase";

/* ---------------- USER DOC ---------------- */

export const createUserDoc = async (
  uid: string,
  email: string,
  name?: string
) => {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    await setDoc(ref, {
      uid,
      profile: {
        email,
        name: name || "",
        createdAt: serverTimestamp(),
      },

      preferences: {
        theme: "dark",
        timeframe: "1D",
      },

      chartSettings: {
        timeframe: "1D",
        assets: {},
      },

      indicatorsConfig: {
        movingAverage: { enabled: false, period: 50 },
        rsi: { enabled: false, period: 14 },
      },
    });
  }
};


/* ---------------- PREFERENCES ---------------- */

export const updatePreferences = async (uid: string, prefs: any) => {
  const ref = doc(db, "users", uid);
  await updateDoc(ref, { preferences: prefs });
};

/* ---------------- WATCHLIST ---------------- */

export const addToWatchlist = async (uid: string, symbol: string) => {
  const ref = doc(db, "users", uid, "watchlist", symbol);
  await setDoc(ref, {
    symbol,
    addedAt: serverTimestamp(),
  });
};

export const removeFromWatchlist = async (uid: string, symbol: string) => {
  const ref = doc(db, "users", uid, "watchlist", symbol);
  await deleteDoc(ref);
};

export const listenWatchlist = (
  uid: string,
  callback: (data: any[]) => void
) => {
  const ref = collection(db, "users", uid, "watchlist");
  return onSnapshot(ref, (snap) => {
    callback(snap.docs.map((d) => d.data()));
  });
};

/* ---------------- PORTFOLIO ---------------- */

export const addTrade = async (uid: string, trade: any) => {
  const ref = doc(collection(db, "users", uid, "portfolio"));
  await setDoc(ref, {
    ...trade,
    createdAt: serverTimestamp(),
  });
};

export const listenPortfolio = (
  uid: string,
  callback: (data: any[]) => void
) => {
  const ref = collection(db, "users", uid, "portfolio");
  return onSnapshot(ref, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  });
};

export const addIndicator = async (
  uid: string,
  indicator: any
) => {
  const ref = doc(
    collection(db, "users", uid, "indicators")
  );
  await setDoc(ref, indicator);
};

export const listenIndicators = (
  uid: string,
  callback: (data: any[]) => void
) => {
  const ref = collection(db, "users", uid, "indicators");
  return onSnapshot(ref, (snap) => {
    callback(snap.docs.map((d) => d.data()));
  });
};

export const updateIndicatorConfig = async (
  uid: string,
  config: any
) => {
  const ref = doc(db, "users", uid);
  await updateDoc(ref, { indicatorsConfig: config });
};

export const updateChartSettings = async (
  uid: string,
  settings: any
) => {
  const ref = doc(db, "users", uid);
  await updateDoc(ref, { chartSettings: settings });
  console.log("Updating user doc for UID:", uid);

};

export const savePortfolio = async (uid: string, data: any) => {
  await setDoc(
    doc(db, "users", uid),
    { portfolioState: data },
    { merge: true }
  );
};

export const saveTrades = async (uid: string, trades: any[]) => {
  await setDoc(
    doc(db, "users", uid),
    { tradeHistory: trades },
    { merge: true }
  );
};

export const saveStrategyConfig = async (
  uid: string,
  config: any
) => {
  await setDoc(
    doc(db, "users", uid),
    { strategyConfig: config },
    { merge: true }
  );
};

export const updateUserDocument = async (
  uid: string,
  data: any
) => {
  const ref = doc(db, "users", uid);
  await updateDoc(ref, data);
};

