"use client";

import { signup, login } from "@/firebase/auth";
import { motion } from "framer-motion";
import { ArrowLeft, LogIn, UserPlus, Eye, EyeOff } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function AuthPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const mode = searchParams.get("mode");

  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  /* ---------------- AUTO MODE SWITCH ---------------- */

  useEffect(() => {
    if (mode === "signup") {
      setIsLogin(false);
    } else {
      setIsLogin(true);
    }
  }, [mode]);

  /* ---------------- INPUT HANDLER ---------------- */

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  /* ---------------- SUBMIT HANDLER ---------------- */

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (isLogin) {
        await login(form.email, form.password);
      } else {
        if (form.password !== form.confirmPassword) {
          alert("Passwords do not match");
          return;
        }

        // 🔥 Signup handles Firestore user creation internally
        await signup(form.email, form.password, form.name);
      }

      router.push("/dashboard");
    } catch (error: any) {
      alert(error.message || "Authentication failed");
    }
  };

  /* ---------------- TOGGLE LOGIN / SIGNUP ---------------- */

  const toggleMode = () => {
    if (isLogin) {
      router.push("/login?mode=signup");
    } else {
      router.push("/login");
    }
  };

  /* ---------------- UI ---------------- */

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 px-4">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-[#1f2937] p-10 rounded-2xl w-full max-w-[420px] shadow-[0_25px_70px_rgba(59,130,246,0.25)]"
      >
        <h1 className="text-3xl font-bold text-center text-white mb-6">
          {isLogin ? (
            <>
              Login to <span className="text-blue-500">TradePro</span>
            </>
          ) : (
            <>
              Create <span className="text-blue-500">TradePro</span> Account
            </>
          )}
        </h1>

        <form className="space-y-5" onSubmit={handleSubmit}>
          {!isLogin && (
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              placeholder="Full Name"
              className="w-full px-4 py-3 rounded-lg bg-[#111827] text-white border border-gray-700 focus:border-blue-500"
            />
          )}

          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            required
            placeholder="Email"
            className="w-full px-4 py-3 rounded-lg bg-[#111827] text-white border border-gray-700 focus:border-blue-500"
          />

          <div className="relative">
            <input
              name="password"
              type={showPassword ? "text" : "password"}
              value={form.password}
              onChange={handleChange}
              required
              placeholder="Password"
              className="w-full px-4 py-3 pr-12 rounded-lg bg-[#111827] text-white border border-gray-700 focus:border-blue-500"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {!isLogin && (
            <div className="relative">
              <input
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                value={form.confirmPassword}
                onChange={handleChange}
                required
                placeholder="Confirm Password"
                className="w-full px-4 py-3 pr-12 rounded-lg bg-[#111827] text-white border border-gray-700 focus:border-blue-500"
              />
              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              >
                {showConfirmPassword ? (
                  <EyeOff size={20} />
                ) : (
                  <Eye size={20} />
                )}
              </button>
            </div>
          )}

          <motion.button
            type="submit"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            className="w-full bg-blue-600 py-3 rounded-lg text-white text-lg font-semibold flex items-center justify-center gap-2"
          >
            {isLogin ? (
              <>
                <LogIn size={18} /> Login
              </>
            ) : (
              <>
                <UserPlus size={18} /> Sign Up
              </>
            )}
          </motion.button>
        </form>

        <div className="text-center mt-6">
          <button
            onClick={toggleMode}
            className="text-blue-400 hover:underline"
          >
            {isLogin
              ? "Don’t have an account? Sign up"
              : "Already have an account? Login"}
          </button>
        </div>

        <div className="text-center mt-4">
          <button
            onClick={() => router.push("/")}
            className="text-gray-400 hover:underline inline-flex items-center gap-1"
          >
            <ArrowLeft size={16} /> Back to Home
          </button>
        </div>
      </motion.div>
    </div>
  );
}
