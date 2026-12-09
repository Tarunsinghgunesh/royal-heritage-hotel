"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Crown,
  Sparkles,
  KeyRound,
  ShieldCheck,
  Menu,
  X,
} from "lucide-react";
import { useHospitality } from "@/context/HospitalityContext";
import WhiteLabelModal from "./WhiteLabelModal";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/rooms", label: "Rooms (#101–110)" },
  { href: "/dining", label: "Fine Dining" },
  { href: "/banquets", label: "Banquets" },
  { href: "/stay", label: "Digital Stay Key" },
  { href: "/command-center", label: "Command Center" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { state } = useHospitality();
  const [brandModalOpen, setBrandModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const staffAlerts =
    state.orders.filter((o) => o.kitchenStatus !== "delivered").length +
    state.serviceRequests.filter((s) => s.status !== "completed").length;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-gold/20 bg-obsidian/85 backdrop-blur-xl no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold/25 to-obsidian border border-gold/40 flex items-center justify-center shadow-gold-glow group-hover:scale-105 transition">
              <Crown className="w-5 h-5 text-gold" />
            </div>
            <div>
              <div className="font-serif text-base sm:text-lg font-semibold tracking-wide text-ivory leading-tight">
                {state.brand.hotelName}
              </div>
              <div className="text-[11px] text-champagne/80 truncate max-w-[160px] sm:max-w-[220px]">
                {state.brand.city}
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden xl:flex items-center gap-1 p-1 rounded-full bg-midnight/85 border border-gold/20"
          >
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors flex items-center gap-1.5 ${
                    active
                      ? "text-obsidian font-semibold"
                      : "text-slate-300 hover:text-champagne"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="activeRoutePill"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-gold-gradient shadow-gold-glow"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    {link.href === "/stay" && <KeyRound className="w-3 h-3" />}
                    {link.href === "/command-center" && (
                      <ShieldCheck className="w-3 h-3" />
                    )}
                    {link.label}
                    {link.href === "/command-center" && staffAlerts > 0 && (
                      <span
                        className={`px-1.5 rounded-full text-[10px] font-bold ${
                          active
                            ? "bg-obsidian text-champagne"
                            : "bg-cyan-live/20 text-cyan-live"
                        }`}
                      >
                        {staffAlerts}
                      </span>
                    )}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setBrandModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-gold/40 bg-gold/10 hover:bg-gold/20 text-champagne text-xs font-medium transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-gold" />
              <span className="hidden sm:inline">Customize Hotel</span>
              <span className="sm:hidden">Brand</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="xl:hidden p-2 rounded-xl border border-gold/25 text-champagne hover:bg-white/5"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="xl:hidden border-t border-gold/15 bg-midnight/95 px-4 py-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-between border ${
                    active
                      ? "bg-gold-gradient text-obsidian font-semibold border-gold"
                      : "bg-obsidian/70 text-slate-200 border-white/10"
                  }`}
                >
                  <span>{link.label}</span>
                  {link.href === "/command-center" && staffAlerts > 0 && (
                    <span className="px-1.5 rounded-full bg-cyan-live/20 text-cyan-live text-[10px]">
                      {staffAlerts}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </header>

      <WhiteLabelModal
        open={brandModalOpen}
        onClose={() => setBrandModalOpen(false)}
      />
    </>
  );
}
