import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { auth } from "./firebase";
import { createUserDoc } from "./firestore";

/* ---------------- SIGN UP ---------------- */

export const signup = async (
  email: string,
  password: string,
  name?: string
) => {
  const res = await createUserWithEmailAndPassword(auth, email, password);

  // 🔥 Create Firestore user profile on first signup
  await createUserDoc(res.user.uid, email, name);

  return res.user;
};

/* ---------------- LOGIN ---------------- */

export const login = (email: string, password: string) =>
  signInWithEmailAndPassword(auth, email, password);

/* ---------------- LOGOUT ---------------- */

export const logout = () => signOut(auth);
