"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Crown,
  Sparkles,
  Volume2,
  VolumeX,
  Menu,
  X,
  QrCode,
  ChefHat,
  BellRing,
  LayoutDashboard,
  TrendingUp,
  Smartphone,
  Compass,
  Download,
} from "lucide-react";
import { useTapServe } from "@/context/TapServeContext";
import { IosInstallModal, usePwaInstall } from "./PwaManager";
import WhiteLabelModal from "./WhiteLabelModal";

export default function Navbar() {
  const pathname = usePathname();
  const { state, syncMode, soundEnabled, setSoundEnabled } = useTapServe();
  const { isIos, isStandalone, showIosGuide, setShowIosGuide, triggerInstall } =
    usePwaInstall();

  const [brandModalOpen, setBrandModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const pendingManager =
    state.orders.filter((o) => o.stage === "placed").length +
    state.bookings.filter((b) => b.status === "pending").length;
  const activeKitchen = state.orders.filter(
    (o) => o.stage === "accepted" || o.stage === "preparing"
  ).length;
  const readyWaiter = state.orders.filter((o) => o.stage === "ready").length;

  const navLinks = [
    { href: "/", label: "3D Showcase", icon: Compass },
    { href: "/customer?table=T1", match: "/customer", label: "Customer", icon: Smartphone },
    { href: "/manager", label: "Manager", icon: LayoutDashboard, badge: pendingManager },
    { href: "/kitchen", label: "Kitchen KDS", icon: ChefHat, badge: activeKitchen },
    { href: "/waiter", label: "Waiter", icon: BellRing, badge: readyWaiter },
    { href: "/founder", label: "Founder", icon: TrendingUp },
    { href: "/qr-codes", label: "QR Studio", icon: QrCode },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-gold/25 bg-obsidian/90 backdrop-blur-xl no-print">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-gold/30 to-obsidian border border-gold/50 flex items-center justify-center shadow-gold-glow group-hover:scale-105 transition">
              <Crown className="w-5 h-5 text-gold" />
            </div>
            <div>
              <div className="font-serif text-sm sm:text-lg font-semibold tracking-wide text-white leading-tight">
                {state.brand.hotelName}
              </div>
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-gold font-medium truncate max-w-[180px] sm:max-w-[220px]">
                <span className="inline-flex items-center gap-1 text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {syncMode === "supabase-realtime" ? "Cloud" : "Live"}
                </span>
                <span>•</span>
                <span className="truncate">{state.brand.city}</span>
              </div>
            </div>
          </Link>

          {/* Role Switcher */}
          <nav
            aria-label="TapServe Panels"
            className="hidden xl:flex items-center gap-0.5 p-1 rounded-full bg-midnight/90 border border-gold/25"
          >
            {navLinks.map((link) => {
              const Icon = link.icon;
              const matchPath = link.match || link.href;
              const active =
                matchPath === "/"
                  ? pathname === "/"
                  : pathname.startsWith(matchPath);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative px-2.5 py-1.5 rounded-full text-xs font-medium transition-colors flex items-center gap-1.5 ${
                    active
                      ? "text-obsidian font-semibold"
                      : "text-slate-200 hover:text-champagne"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="tapServeNavPill"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-gold-gradient shadow-gold-glow"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1 whitespace-nowrap">
                    <Icon className="w-3.5 h-3.5" />
                    {link.label}
                    {typeof link.badge === "number" && link.badge > 0 && (
                      <span
                        className={`px-1.5 rounded-full text-[10px] font-bold ${
                          active
                            ? "bg-obsidian text-champagne"
                            : "bg-cyan-live/20 text-cyan-live"
                        }`}
                      >
                        {link.badge}
                      </span>
                    )}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {!isStandalone && (
              <button
                type="button"
                onClick={triggerInstall}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gold-gradient text-obsidian font-semibold text-xs shadow-gold-glow hover:brightness-110 transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Install App</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setSoundEnabled(!soundEnabled)}
              title={soundEnabled ? "Mute Voice & Chimes" : "Unmute Voice & Chimes"}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border text-xs font-medium transition ${
                soundEnabled
                  ? "border-cyan-live/40 bg-cyan-live/10 text-cyan-live hover:bg-cyan-live/20"
                  : "border-white/15 bg-white/5 text-slate-400 hover:text-white"
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
              <span className="hidden 2xl:inline">
                {soundEnabled ? "Voice On" : "Muted"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setBrandModalOpen(true)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-gold/45 bg-gold/15 hover:bg-gold/25 text-champagne text-xs font-medium transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-gold" />
              <span className="hidden sm:inline">Customize</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="xl:hidden p-2 rounded-xl border border-gold/30 text-champagne hover:bg-white/5"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="xl:hidden border-t border-gold/20 bg-midnight/95 px-4 py-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const matchPath = link.match || link.href;
              const active =
                matchPath === "/"
                  ? pathname === "/"
                  : pathname.startsWith(matchPath);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-between border ${
                    active
                      ? "bg-gold-gradient text-obsidian font-semibold border-gold"
                      : "bg-obsidian/80 text-slate-200 border-white/10"
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <Icon className="w-3.5 h-3.5" />
                    {link.label}
                  </span>
                  {typeof link.badge === "number" && link.badge > 0 && (
                    <span className="px-1.5 rounded-full bg-cyan-live/20 text-cyan-live text-[10px]">
                      {link.badge}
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

      <IosInstallModal
        open={showIosGuide}
        isIos={isIos}
        onClose={() => setShowIosGuide(false)}
      />
    </>
  );
}
