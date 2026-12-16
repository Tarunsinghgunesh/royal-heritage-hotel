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
  UtensilsCrossed,
  BedDouble,
  Camera,
  Receipt,
  TrendingUp,
} from "lucide-react";
import { useTapServe } from "@/context/TapServeContext";
import { IosInstallModal, usePwaInstall } from "./PwaManager";

const STAFF_PREFIXES = [
  "/admin",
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
    badge: "Staff Launchpad",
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
    guestCart,
  } = useTapServe();
  const { isIos, isStandalone, showIosGuide, setShowIosGuide, triggerInstall } =
    usePwaInstall();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // /admin renders its own full-screen Aurelia Grand Obsidian Sidebar + Top Header
  if (pathname.startsWith("/admin")) {
    return null;
  }

  const isStaffRoute = STAFF_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );
  const hotel = state.hotelSettings;
  const cartCount = Object.values(guestCart).reduce((s, q) => s + q, 0);

  // =========================================================================
  // 1. CLEAN CUSTOMER NAVBAR (Sticky White + Blur • Rose + Crimson Accents)
  // Zero staff/admin/customize clutter!
  // =========================================================================
  if (!isStaffRoute) {
    const publicLinks = [
      {
        href: "/#menu-thali",
        label: "Menu & Thali",
        icon: UtensilsCrossed,
      },
      {
        href: "/#rooms-showcase",
        label: "Rooms",
        icon: BedDouble,
      },
      {
        href: "/#table-view",
        label: "Table View",
        icon: Camera,
      },
      {
        href: "/customer?table=T1",
        label: cartCount > 0 ? `My Orders (${cartCount})` : "My Orders",
        icon: Receipt,
        highlight: pathname.startsWith("/customer"),
      },
    ];

    return (
      <header className="sticky top-0 z-40 border-b border-[#FECDD3] bg-white/95 backdrop-blur-xl shadow-sm no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 group shrink-0 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[#E11D48] border border-[#FECDD3] flex items-center justify-center shadow-sm group-hover:bg-[#BE123C] transition overflow-hidden shrink-0">
              {hotel.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={hotel.logoUrl}
                  alt={hotel.hotelName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Crown className="w-5 h-5 text-white" />
              )}
            </div>
            <div className="min-w-0">
              <div className="font-serif text-base sm:text-lg font-bold tracking-tight text-[#111827] leading-tight truncate">
                {hotel.hotelName}
              </div>
              <div className="text-[11px] text-[#E11D48] font-medium truncate max-w-[180px] sm:max-w-[300px]">
                {hotel.address}
              </div>
            </div>
          </Link>

          <nav
            aria-label="Customer Navigation"
            className="hidden md:flex items-center gap-1.5"
          >
            {publicLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition flex items-center gap-1.5 whitespace-nowrap ${
                    link.highlight
                      ? "bg-[#E11D48] hover:bg-[#BE123C] text-white shadow-sm"
                      : "text-[#475569] hover:text-[#E11D48] hover:bg-[#FFF1F2]"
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
            className="md:hidden p-2 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] text-[#E11D48] hover:bg-[#FFE4E6] transition"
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
          <div className="md:hidden border-t border-[#FECDD3] bg-white px-4 py-3 grid grid-cols-2 gap-2">
            {publicLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 border transition ${
                    link.highlight
                      ? "bg-[#E11D48] text-white border-[#E11D48]"
                      : "bg-[#FFF1F2] text-[#111827] border-[#FECDD3] hover:bg-[#FFE4E6]"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{link.label}</span>
                </Link>
              );
            })}
          </div>
        )}
      </header>
    );
  }

  // =========================================================================
  // 2. ISOLATED STAFF / ADMIN HEADERS ("Aurelia Grand" Obsidian Theme)
  // =========================================================================
  const role = getIsolatedRoleMeta(pathname);
  const isAlertsActive = alertsArmed && soundEnabled;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#242936] bg-[#0B0D12]/95 backdrop-blur-xl no-print">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          <Link href={role.homeHref} className="flex items-center gap-2.5 group shrink-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#161922] border border-[#F59E0B]/50 flex items-center justify-center shadow-amber-glow group-hover:scale-105 transition overflow-hidden">
              {hotel.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={hotel.logoUrl}
                  alt={hotel.hotelName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Crown className="w-5 h-5 text-[#F59E0B]" />
              )}
            </div>
            <div>
              <div className="font-serif text-sm sm:text-base font-bold tracking-wide text-white leading-tight flex items-center gap-2">
                <span>{hotel.hotelName}</span>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#F59E0B]/20 border border-[#F59E0B]/40 text-[#F59E0B] font-sans uppercase tracking-wider">
                  {role.badge}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-slate-400 font-semibold truncate max-w-[210px] sm:max-w-[290px]">
                <span className="inline-flex items-center gap-1 text-[#10B981]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
                  {syncMode === "supabase-realtime" ? "Cloud Synced" : "Live Sync"}
                </span>
                <span>•</span>
                <span className="truncate">{hotel.address}</span>
              </div>
            </div>
          </Link>

          {role.isOwnerOrAdmin && (
            <nav
              aria-label="Owner Shortcuts"
              className="hidden lg:flex items-center gap-1 p-1 rounded-full bg-[#161922] border border-[#242936]"
            >
              <Link
                href="/admin"
                className="px-3 py-1.5 rounded-full text-xs font-semibold bg-gold-gradient text-[#0B0D12] shadow-amber-glow flex items-center gap-1.5"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Aurelia Admin
              </Link>
              <Link
                href="/staff"
                className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition ${
                  pathname.startsWith("/staff")
                    ? "bg-[#242936] text-[#F59E0B]"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                Launchpad
              </Link>
              <Link
                href="/founder"
                className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition ${
                  pathname.startsWith("/founder")
                    ? "bg-[#242936] text-[#F59E0B]"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                Founder
              </Link>
              <Link
                href="/qr-codes"
                className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition ${
                  pathname.startsWith("/qr-codes")
                    ? "bg-[#242936] text-[#F59E0B]"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <QrCode className="w-3.5 h-3.5" />
                QR Studio
              </Link>
              <Link
                href="/"
                target="_blank"
                className="px-3 py-1.5 rounded-full text-xs font-semibold text-slate-300 hover:text-white flex items-center gap-1"
              >
                Public Site <ExternalLink className="w-3 h-3 text-[#F59E0B]" />
              </Link>
            </nav>
          )}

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
                  ? "border-[#10B981]/50 bg-[#10B981]/15 text-[#10B981]"
                  : "border-[#F59E0B] bg-gold-gradient text-[#0B0D12] shadow-amber-glow"
              }`}
            >
              {isAlertsActive ? (
                <>
                  <Bell className="w-3.5 h-3.5" />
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
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#242936] bg-[#161922] hover:border-[#F59E0B] text-slate-200 font-semibold text-xs transition"
              >
                <Download className="w-3.5 h-3.5 text-[#F59E0B]" />
                <span>Install PWA</span>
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
