"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Crown, KeyRound, Lock, ShieldCheck, Sparkles } from "lucide-react";

export type AdminRole = "Founder" | "Manager" | "Kitchen" | "Waiter";

interface AdminEntryGateProps {
  hotelName: string;
  heroImageUrl: string;
  onUnlock: (role: AdminRole) => void;
  forceShow?: boolean;
}

const PIN_MAP: Record<string, AdminRole> = {
  "0000": "Founder",
  "1234": "Manager",
  "1111": "Kitchen",
  "2222": "Waiter",
};

export default function AdminEntryGate({
  hotelName,
  heroImageUrl,
  onUnlock,
  forceShow = false,
}: AdminEntryGateProps) {
  const [phase, setPhase] = useState<"preloader" | "login" | "beam" | "done">(
    "preloader"
  );
  const [pin, setPin] = useState("0000");
  const [error, setError] = useState<string | null>(null);
  const [grantedRole, setGrantedRole] = useState<AdminRole>("Founder");

  useEffect(() => {
    if (!forceShow) {
      try {
        const existing = sessionStorage.getItem("tapserve_admin_role") as
          | AdminRole
          | null;
        if (existing) {
          setPhase("done");
          onUnlock(existing);
          return;
        }
      } catch {
        // ignore
      }
    }
    const timer = setTimeout(() => setPhase("login"), 1150);
    return () => clearTimeout(timer);
  }, [forceShow, onUnlock]);

  const grantAccess = (role: AdminRole) => {
    setError(null);
    setGrantedRole(role);
    setPhase("beam");
    try {
      sessionStorage.setItem("tapserve_admin_role", role);
    } catch {
      // ignore
    }
    setTimeout(() => {
      setPhase("done");
      onUnlock(role);
    }, 1050);
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = PIN_MAP[pin.trim()];
    if (!matched) {
      setError("Invalid PIN. Use 0000 (Founder), 1234 (Manager), 1111 (Kitchen), or 2222 (Waiter).");
      return;
    }
    grantAccess(matched);
  };

  if (phase === "done") return null;

  const initials = hotelName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  return (
    <div className="fixed inset-0 z-50 bg-[#0B0D12] text-white flex items-center justify-center overflow-hidden">
      {/* Full-bleed Twilight Heritage Palace Background */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={heroImageUrl || "/images/rajasthan_palace_lake_sunset_1796801668529.jpg"}
        alt={hotelName}
        className="absolute inset-0 w-full h-full object-cover opacity-35 scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0B0D12]/80 via-[#0B0D12]/70 to-[#0B0D12]" />

      <AnimatePresence mode="wait">
        {phase === "preloader" && (
          <motion.div
            key="preloader"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.08 }}
            transition={{ duration: 0.35 }}
            className="relative z-10 flex flex-col items-center gap-5"
          >
            <div className="relative w-28 h-28 flex items-center justify-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#F59E0B] border-r-[#C6A65A]"
              />
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 2.6, repeat: Infinity, ease: "linear" }}
                className="absolute inset-2 rounded-full border border-[#F59E0B]/35 border-b-[#F59E0B]"
              />
              <div className="w-20 h-20 rounded-full bg-[#161922] border border-[#242936] flex flex-col items-center justify-center shadow-amber-glow">
                <Crown className="w-5 h-5 text-[#F59E0B] mb-0.5" />
                <span className="font-serif text-lg font-bold tracking-wider text-[#EAD9A6]">
                  {initials || "GB"}
                </span>
              </div>
            </div>
            <div className="text-center space-y-1">
              <div className="text-[11px] uppercase tracking-[0.28em] text-[#F59E0B] font-semibold">
                {hotelName}
              </div>
              <div className="text-xs text-slate-400">
                Initializing Aurelia Obsidian Command Suite...
              </div>
            </div>
          </motion.div>
        )}

        {phase === "login" && (
          <motion.div
            key="login"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.35 }}
            className="relative z-10 w-full max-w-md mx-4 rounded-3xl backdrop-blur-xl bg-black/60 border border-[#242936] p-7 sm:p-8 shadow-2xl space-y-6"
          >
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-[#161922] border border-[#F59E0B]/50 mx-auto flex items-center justify-center shadow-amber-glow">
                <Lock className="w-5 h-5 text-[#F59E0B]" />
              </div>
              <div className="text-[11px] uppercase tracking-[0.24em] text-[#F59E0B] font-semibold">
                {hotelName} • Command OS
              </div>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white">
                Executive Access Gate
              </h1>
              <p className="text-xs text-slate-400">
                Enter your Staff PIN or select a 1-tap Demo Role to launch the dashboard.
              </p>
            </div>

            <form onSubmit={handlePinSubmit} className="space-y-3">
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#F59E0B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Enter PIN (0000)"
                  className="w-full rounded-xl bg-[#0B0D12]/90 border border-[#242936] focus:border-[#F59E0B] pl-10 pr-4 py-3 text-sm text-white tracking-[0.35em] font-mono outline-none"
                />
              </div>

              {error && (
                <div className="text-xs text-[#F43F5E] bg-[#F43F5E]/10 border border-[#F43F5E]/30 rounded-xl px-3 py-2">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-gold-gradient text-[#0B0D12] font-bold text-xs shadow-amber-glow hover:brightness-110 transition flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                Unlock Command Suite
              </button>
            </form>

            <div className="space-y-2 pt-2 border-t border-[#242936]">
              <div className="text-[10px] uppercase tracking-wider text-slate-400 text-center">
                Quick 1-Click Role Access
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { role: "Founder", pinLabel: "0000" },
                    { role: "Manager", pinLabel: "1234" },
                    { role: "Kitchen", pinLabel: "1111" },
                    { role: "Waiter", pinLabel: "2222" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.role}
                    type="button"
                    onClick={() => grantAccess(item.role)}
                    className="px-3 py-2 rounded-xl bg-[#161922] hover:border-[#F59E0B] border border-[#242936] text-xs font-semibold text-slate-200 flex items-center justify-between transition"
                  >
                    <span>{item.role}</span>
                    <span className="font-mono text-[10px] text-[#F59E0B]">
                      {item.pinLabel}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {phase === "beam" && (
          <motion.div
            key="beam"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="relative z-20 flex flex-col items-center justify-center gap-4 w-full h-full"
          >
            {/* Vertical Golden Light-Beam Wipe */}
            <motion.div
              initial={{ scaleY: 0, width: "3px" }}
              animate={{
                scaleY: [0, 1, 1],
                width: ["3px", "3px", "100vw"],
                opacity: [0.6, 1, 0],
              }}
              transition={{ duration: 0.95, times: [0, 0.45, 1], ease: "easeInOut" }}
              className="absolute inset-y-0 bg-gradient-to-b from-transparent via-[#F59E0B] to-transparent pointer-events-none"
            />
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.35 }}
              className="relative z-10 px-7 py-4 rounded-2xl bg-[#161922]/95 border border-[#10B981]/60 shadow-[0_0_40px_-6px_rgba(16,185,129,0.5)] flex items-center gap-3"
            >
              <Sparkles className="w-5 h-5 text-[#10B981]" />
              <div>
                <div className="text-sm font-bold text-[#10B981] uppercase tracking-widest">
                  Access Granted
                </div>
                <div className="text-xs text-slate-300">
                  Welcome, {grantedRole} — Entering Obsidian OS
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
