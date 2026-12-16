"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Crown,
  Bell,
  BellOff,
  Menu,
  X,
  QrCode,
  Download,
  ExternalLink,
  ShieldCheck,
  Compass,
  UtensilsCrossed,
  BedDouble,
  Award,
  TrendingUp,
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

function getIsolatedRoleMeta(pathname: string) {
  if (pathname.startsWith("/manager")) {
    return {
      key: "manager",
      badge: "Manager Console",
      homeHref: "/manager",
      isOwnerOrAdmin: false,
    };
  }
  if (pathname.startsWith("/kitchen")) {
    return {
      key: "kitchen",
      badge: "Kitchen KDS",
      homeHref: "/kitchen",
      isOwnerOrAdmin: false,
    };
  }
  if (pathname.startsWith("/waiter")) {
    return {
      key: "waiter",
      badge: "Waiter Panel",
      homeHref: "/waiter",
      isOwnerOrAdmin: false,
    };
  }
  if (pathname.startsWith("/founder")) {
    return {
      key: "founder",
      badge: "Founder Suite",
      homeHref: "/founder",
      isOwnerOrAdmin: true,
    };
  }
  if (pathname.startsWith("/qr-codes")) {
    return {
      key: "qr",
      badge: "Live QR Studio",
      homeHref: "/qr-codes",
      isOwnerOrAdmin: true,
    };
  }
  return {
    key: "staff",
    badge: "Admin Launchpad",
    homeHref: "/staff",
    isOwnerOrAdmin: true,
  };
}

export default function Navbar() {
  const pathname = usePathname();
  const {
    state,
    syncMode,
    soundEnabled,
    alertsArmed,
    armPushAndVoice,
    disarmPushAndVoice,
  } = useTapServe();
  const { isIos, isStandalone, showIosGuide, setShowIosGuide, triggerInstall } =
    usePwaInstall();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isStaffRoute = STAFF_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );
  const hotel = state.hotelSettings;

  // =========================================================================
  // 1. PUBLIC CUSTOMER NAVBAR (/ & /customer & guest routes)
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
      <header className="sticky top-0 z-40 border-b border-rose-200 bg-white/90 backdrop-blur-xl shadow-sm no-print">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <div
              className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-100 to-white border-2 flex items-center justify-center shadow-gold-glow group-hover:scale-105 transition overflow-hidden"
              style={{ borderColor: hotel.primaryColor || "#BE123C" }}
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
                  style={{ color: hotel.primaryColor || "#BE123C" }}
                />
              )}
            </div>
            <div>
              <div className="font-serif text-base sm:text-lg font-bold tracking-wide text-[#3B0714] leading-tight">
                {hotel.hotelName}
              </div>
              <div className="text-[10px] sm:text-[11px] text-rose-700 font-medium truncate max-w-[190px] sm:max-w-[280px]">
                {hotel.address}
              </div>
            </div>
          </Link>

          <nav
            aria-label="Guest Navigation"
            className="hidden lg:flex items-center gap-1 p-1 rounded-full bg-rose-50/95 border border-rose-200"
          >
            {publicLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition flex items-center gap-1.5 whitespace-nowrap ${
                    link.active
                      ? "bg-gold-gradient text-white font-semibold shadow-gold-glow"
                      : "text-[#5E1929] hover:text-rose-700 hover:bg-rose-100/80"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden p-2 rounded-xl border border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-rose-200 bg-white/95 px-4 py-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
            {publicLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-3 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2 border ${
                    link.active
                      ? "bg-gold-gradient text-white font-semibold border-rose-600"
                      : "bg-rose-50 text-[#3B0714] border-rose-200"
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
  // 2. STRICTLY ISOLATED STAFF / OWNER HEADERS
  // Manager sees ONLY Manager; Kitchen sees ONLY Kitchen; Waiter sees ONLY Waiter;
  // Founder sees Owner Suite + Studio shortcuts; Admin sees Launchpad.
  // =========================================================================
  const role = getIsolatedRoleMeta(pathname);
  const isAlertsActive = alertsArmed && soundEnabled;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-rose-200 bg-white/95 backdrop-blur-xl shadow-sm no-print">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          {/* Isolated Role Brand */}
          <Link href={role.homeHref} className="flex items-center gap-2.5 group shrink-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-rose-100 to-white border border-rose-400 flex items-center justify-center shadow-gold-glow group-hover:scale-105 transition overflow-hidden">
              {hotel.logoUrl ? (
                <img
                  src={hotel.logoUrl}
                  alt={hotel.hotelName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Crown className="w-5 h-5 text-rose-700" />
              )}
            </div>
            <div>
              <div className="font-serif text-sm sm:text-base font-bold tracking-wide text-[#3B0714] leading-tight flex items-center gap-2">
                <span>{hotel.hotelName}</span>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-rose-700 text-white font-sans uppercase tracking-wider">
                  {role.badge}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-rose-700 font-semibold truncate max-w-[210px] sm:max-w-[290px]">
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                  {syncMode === "supabase-realtime" ? "Cloud Synced" : "Live Sync"}
                </span>
                <span>•</span>
                <span className="truncate">{hotel.address}</span>
              </div>
            </div>
          </Link>

          {/* Owner / Admin ONLY Shortcuts (Never shown to Manager, Kitchen, or Waiter) */}
          {role.isOwnerOrAdmin && (
            <nav
              aria-label="Owner Shortcuts"
              className="hidden lg:flex items-center gap-1 p-1 rounded-full bg-rose-50 border border-rose-200"
            >
              <Link
                href="/staff"
                className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition ${
                  pathname.startsWith("/staff")
                    ? "bg-gold-gradient text-white shadow-gold-glow"
                    : "text-[#5E1929] hover:text-rose-700"
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Launchpad
              </Link>
              <Link
                href="/founder"
                className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition ${
                  pathname.startsWith("/founder")
                    ? "bg-gold-gradient text-white shadow-gold-glow"
                    : "text-[#5E1929] hover:text-rose-700"
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                Founder Suite
              </Link>
              <Link
                href="/qr-codes"
                className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition ${
                  pathname.startsWith("/qr-codes")
                    ? "bg-gold-gradient text-white shadow-gold-glow"
                    : "text-[#5E1929] hover:text-rose-700"
                }`}
              >
                <QrCode className="w-3.5 h-3.5" />
                QR Studio
              </Link>
              <Link
                href="/"
                target="_blank"
                className="px-3 py-1.5 rounded-full text-xs font-semibold text-rose-800 hover:bg-rose-100 flex items-center gap-1 transition"
              >
                Public Site <ExternalLink className="w-3 h-3" />
              </Link>
            </nav>
          )}

          {/* Persistent Push & Voice Alert Control + Install App */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (isAlertsActive) {
                  disarmPushAndVoice();
                } else {
                  armPushAndVoice();
                }
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-semibold transition ${
                isAlertsActive
                  ? "border-emerald-400 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                  : "border-rose-700 bg-gold-gradient text-white shadow-gold-glow hover:brightness-110"
              }`}
              title="Stays ON across reloads until you turn it OFF"
            >
              {isAlertsActive ? (
                <>
                  <Bell className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Push &amp; Voice ON</span>
                </>
              ) : (
                <>
                  <BellOff className="w-3.5 h-3.5" />
                  <span>Enable Push &amp; Voice</span>
                </>
              )}
            </button>

            {!isStandalone && (
              <button
                type="button"
                onClick={triggerInstall}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-800 font-semibold text-xs transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Install App</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <IosInstallModal
        open={showIosGuide}
        isIos={isIos}
        onClose={() => setShowIosGuide(false)}
      />
    </>
  );
}
