"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Crown,
  Volume2,
  VolumeX,
  Menu,
  X,
  QrCode,
  ChefHat,
  BellRing,
  LayoutDashboard,
  TrendingUp,
  Download,
  ExternalLink,
  ShieldCheck,
  Compass,
  UtensilsCrossed,
  BedDouble,
  Award,
} from "lucide-react";
import { useTapServe } from "@/context/TapServeContext";
import { IosInstallModal, usePwaInstall } from "./PwaManager";

const STAFF_PREFIXES = [
  "/staff",
  "/manager",
  "/kitchen",
  "/waiter",
  "/founder",
  "/qr-codes",
  "/command-center",
];

export default function Navbar() {
  const pathname = usePathname();
  const { state, syncMode, soundEnabled, setSoundEnabled } = useTapServe();
  const { isIos, isStandalone, showIosGuide, setShowIosGuide, triggerInstall } =
    usePwaInstall();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isStaffRoute = STAFF_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );
  const hotel = state.hotelSettings;

  // =========================================================================
  // 1. PUBLIC CUSTOMER NAVBAR (/ & /customer & guest routes)
  // Strictly customer-focused — ZERO internal staff/debug links or controls.
  // =========================================================================
  if (!isStaffRoute) {
    const publicLinks = [
      {
        href: "/#property-3d",
        label: "3D Experience",
        icon: Compass,
        active: pathname === "/",
      },
      {
        href: "/customer?table=T1",
        label: "Digital Menu & Order",
        icon: UtensilsCrossed,
        active: pathname.startsWith("/customer"),
      },
      {
        href: "/customer?tab=booking",
        label: "Room & Banquet Booking",
        icon: BedDouble,
        active:
          pathname.startsWith("/rooms") || pathname.startsWith("/banquets"),
      },
      {
        href: "/customer?tab=loyalty",
        label: "My Loyalty / Orders",
        icon: Award,
        active: pathname.startsWith("/stay"),
      },
    ];

    return (
      <header className="sticky top-0 z-40 border-b border-gold/20 bg-obsidian/85 backdrop-blur-xl no-print">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Left: Current Hotel Logo + Hotel Name + Location Subtitle */}
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <div
              className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold/25 to-obsidian border flex items-center justify-center shadow-gold-glow group-hover:scale-105 transition overflow-hidden"
              style={{ borderColor: hotel.primaryColor || "#C6A65A" }}
            >
              {hotel.logoUrl ? (
                <img
                  src={hotel.logoUrl}
                  alt={hotel.hotelName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Crown
                  className="w-5 h-5"
                  style={{ color: hotel.primaryColor || "#C6A65A" }}
                />
              )}
            </div>
            <div>
              <div className="font-serif text-base sm:text-lg font-semibold tracking-wide text-white leading-tight">
                {hotel.hotelName}
              </div>
              <div className="text-[10px] sm:text-[11px] text-champagne/80 truncate max-w-[190px] sm:max-w-[280px]">
                {hotel.address}
              </div>
            </div>
          </Link>

          {/* Center/Right: Customer Navigation */}
          <nav
            aria-label="Guest Navigation"
            className="hidden lg:flex items-center gap-1 p-1 rounded-full bg-midnight/85 border border-gold/20"
          >
            {publicLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition flex items-center gap-1.5 whitespace-nowrap ${
                    link.active
                      ? "bg-gold-gradient text-obsidian font-semibold shadow-gold-glow"
                      : "text-slate-200 hover:text-champagne hover:bg-white/5"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden p-2 rounded-xl border border-gold/30 text-champagne hover:bg-white/5"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Mobile Customer Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-gold/20 bg-midnight/95 px-4 py-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
            {publicLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-3 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2 border ${
                    link.active
                      ? "bg-gold-gradient text-obsidian font-semibold border-gold"
                      : "bg-obsidian/80 text-slate-200 border-white/10"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {link.label}
                </Link>
              );
            })}
          </div>
        )}
      </header>
    );
  }

  // =========================================================================
  // 2. DEDICATED STAFF TOP BAR (/staff, /manager, /kitchen, /waiter, /founder, /qr-codes)
  // =========================================================================
  const pendingManager =
    state.orders.filter((o) => o.stage === "placed").length +
    state.bookings.filter((b) => b.status === "pending").length;
  const activeKitchen = state.orders.filter(
    (o) => o.stage === "accepted" || o.stage === "preparing"
  ).length;
  const readyWaiter = state.orders.filter((o) => o.stage === "ready").length;

  const staffLinks = [
    { href: "/staff", label: "Staff Hub", icon: ShieldCheck },
    {
      href: "/manager",
      label: "Manager",
      icon: LayoutDashboard,
      badge: pendingManager,
    },
    {
      href: "/kitchen",
      label: "Kitchen KDS",
      icon: ChefHat,
      badge: activeKitchen,
    },
    {
      href: "/waiter",
      label: "Waiter",
      icon: BellRing,
      badge: readyWaiter,
    },
    { href: "/founder", label: "Founder", icon: TrendingUp },
    { href: "/qr-codes", label: "QR Studio", icon: QrCode },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-gold/25 bg-obsidian/95 backdrop-blur-xl no-print">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          {/* Staff Header Brand */}
          <Link href="/staff" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-gold/30 to-obsidian border border-gold/50 flex items-center justify-center shadow-gold-glow group-hover:scale-105 transition overflow-hidden">
              {hotel.logoUrl ? (
                <img
                  src={hotel.logoUrl}
                  alt={hotel.hotelName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Crown className="w-5 h-5 text-gold" />
              )}
            </div>
            <div>
              <div className="font-serif text-sm sm:text-base font-semibold tracking-wide text-white leading-tight flex items-center gap-2">
                <span>{hotel.hotelName}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-gold/20 text-champagne border border-gold/40 font-sans uppercase tracking-wider">
                  Staff OS
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-gold font-medium truncate max-w-[200px] sm:max-w-[250px]">
                <span className="inline-flex items-center gap-1 text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {syncMode === "supabase-realtime" ? "Cloud Synced" : "Live Sync"}
                </span>
                <span>•</span>
                <span className="truncate">{hotel.address}</span>
              </div>
            </div>
          </Link>

          {/* Staff Role Switcher */}
          <nav
            aria-label="Staff Operations Panels"
            className="hidden xl:flex items-center gap-0.5 p-1 rounded-full bg-midnight/90 border border-gold/25"
          >
            {staffLinks.map((link) => {
              const Icon = link.icon;
              const active = pathname.startsWith(link.href);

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
                      layoutId="tapServeStaffNavPill"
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

          {/* Staff Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              href="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-white/15 bg-white/5 hover:bg-white/10 text-slate-200 text-xs font-medium transition"
            >
              <span>Public Site</span>
              <ExternalLink className="w-3 h-3 text-gold" />
            </Link>

            {!isStandalone && (
              <button
                type="button"
                onClick={triggerInstall}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gold-gradient text-obsidian font-semibold text-xs shadow-gold-glow hover:brightness-110 transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Install App</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setSoundEnabled(!soundEnabled)}
              title={
                soundEnabled ? "Mute Voice & Chimes" : "Unmute Voice & Chimes"
              }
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
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="xl:hidden p-2 rounded-xl border border-gold/30 text-champagne hover:bg-white/5"
              aria-label="Toggle Staff Menu"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Staff Drawer */}
        {mobileMenuOpen && (
          <div className="xl:hidden border-t border-gold/20 bg-midnight/95 px-4 py-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
            {staffLinks.map((link) => {
              const Icon = link.icon;
              const active = pathname.startsWith(link.href);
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
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-1.5 border bg-obsidian/80 text-gold border-gold/30"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Public Site
            </Link>
          </div>
        )}
      </header>

      <IosInstallModal
        open={showIosGuide}
        isIos={isIos}
        onClose={() => setShowIosGuide(false)}
      />
    </>
  );
}
