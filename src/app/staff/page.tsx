"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bell,
  BellRing,
  Building2,
  ChefHat,
  Crown,
  LayoutDashboard,
  QrCode,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  TrendingUp,
  Volume2,
} from "lucide-react";
import { useTapServe } from "@/context/TapServeContext";
import LiveSyncBadge from "@/components/LiveSyncBadge";
import { triggerStaffAlert } from "@/utils/tapServeAudio";

export default function StaffLaunchpadPage() {
  const {
    state,
    soundEnabled,
    alertsArmed,
    armPushAndVoice,
    disarmPushAndVoice,
    resetDemo,
  } = useTapServe();
  const [resetDone, setResetDone] = useState(false);

  const hotel = state.hotelSettings;
  const isAlertsActive = alertsArmed && soundEnabled;

  const handleTogglePushAndSound = async () => {
    if (isAlertsActive) {
      disarmPushAndVoice();
      return;
    }
    await armPushAndVoice();
    triggerStaffAlert({
      title: `${hotel.hotelName} — Alerts Active`,
      body: "Push Notifications, Chimes & Hindi Female Voice stay ON until you turn them off.",
      hindiMessage:
        "स्टाफ अलर्ट सक्रिय हो गए हैं। जब तक आप बंद नहीं करेंगे, यह अलर्ट चालू रहेंगे।",
      chimeKind: "manager",
      soundEnabled: true,
      tag: "staff-test-alert",
    });
  };

  const pendingManager =
    state.orders.filter((o) => o.stage === "placed").length +
    state.bookings.filter((b) => b.status === "pending").length;
  const activeKitchen = state.orders.filter(
    (o) => o.stage === "accepted" || o.stage === "preparing"
  ).length;
  const readyWaiter = state.orders.filter((o) => o.stage === "ready").length;

  const panels = [
    {
      title: "Manager Console",
      subtitle: "Orders, Approvals, Coupons, Menu & Billing",
      href: "/manager",
      icon: LayoutDashboard,
      badge: pendingManager > 0 ? `${pendingManager} Pending` : "Live",
      accent: "border-amber-300 bg-amber-50 text-amber-800",
    },
    {
      title: "Kitchen Display (KDS)",
      subtitle: "Chef Queue, Timers, Start Preparing & Mark READY",
      href: "/kitchen",
      icon: ChefHat,
      badge: activeKitchen > 0 ? `${activeKitchen} Active` : "Ready",
      accent: "border-rose-300 bg-rose-50 text-rose-800",
    },
    {
      title: "Waiter Alert App",
      subtitle: "Pulsing Ready-to-Serve Alerts & 1-Tap Served",
      href: "/waiter",
      icon: BellRing,
      badge: readyWaiter > 0 ? `${readyWaiter} Ready` : "Standby",
      accent: "border-emerald-300 bg-emerald-50 text-emerald-800",
    },
    {
      title: "Founder / Owner Panel",
      subtitle: "Revenue KPIs, OTA Savings, BrandBoost & Hotel Customizer",
      href: "/founder",
      icon: TrendingUp,
      badge: "Executive",
      accent: "border-rose-300 bg-rose-100 text-rose-900",
    },
    {
      title: "Live QR Code Studio",
      subtitle: "Scannable QR Standees for Tables T1–T15 & Rooms R101–R132",
      href: "/qr-codes",
      icon: QrCode,
      badge: "Print & Scan",
      accent: "border-purple-300 bg-purple-50 text-purple-800",
    },
    {
      title: "Customer QR Simulation",
      subtitle: "Test Guest Experience (Table T1 or Room R101)",
      href: "/customer?table=T1",
      icon: Smartphone,
      badge: "Guest View",
      accent: "border-slate-300 bg-slate-100 text-slate-800",
    },
  ];

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-rose-700 font-bold">
              <ShieldCheck className="w-4 h-4" /> Staff Operations Launchpad
            </span>
            <LiveSyncBadge />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#3B0714]">
            {hotel.hotelName} — Command Hub
          </h1>
          <p className="text-xs sm:text-sm text-[#6B2135] max-w-2xl">
            Open each role panel in a separate browser tab for multi-screen or
            phone-to-laptop operations. Public guest pages (`/`, `/customer`)
            stay completely clean and free of staff links.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleTogglePushAndSound}
            className={`px-4 py-2.5 rounded-full text-xs font-semibold flex items-center gap-2 transition border ${
              isAlertsActive
                ? "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                : "border-rose-700 bg-gold-gradient text-white shadow-gold-glow animate-pulse"
            }`}
          >
            <Bell className="w-4 h-4" />
            {isAlertsActive
              ? "🔔 Push & Voice ON (Click to Turn Off)"
              : "🔔 Enable Push & Sound Alerts"}
          </button>

          <button
            type="button"
            onClick={async () => {
              await resetDemo();
              setResetDone(true);
              setTimeout(() => setResetDone(false), 3000);
            }}
            className="px-4 py-2.5 rounded-full border border-rose-200 bg-white hover:bg-rose-50 text-xs font-semibold text-[#3B0714] flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5 text-rose-700" />
            {resetDone ? "Demo Data Reset!" : "Reset Demo Data"}
          </button>
        </div>
      </div>

      {/* Role Launch Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {panels.map((p) => {
          const Icon = p.icon;
          return (
            <div
              key={p.href}
              className="luxury-white-card rounded-3xl p-6 flex flex-col justify-between gap-5 hover:border-rose-400 transition"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-11 h-11 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-700">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${p.accent}`}
                  >
                    {p.badge}
                  </span>
                </div>
                <div>
                  <h2 className="font-serif text-xl font-bold text-[#3B0714]">
                    {p.title}
                  </h2>
                  <p className="text-xs text-[#6B2135] mt-1 leading-relaxed">
                    {p.subtitle}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <Link
                  href={p.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2.5 px-4 rounded-xl bg-gold-gradient text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-gold-glow hover:brightness-110 transition"
                >
                  Open in New Tab <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href={p.href}
                  className="py-2.5 px-3.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-[#3B0714] text-xs font-semibold transition"
                >
                  Open Here
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Active White-Label Hotel Card */}
      <div className="glass-panel rounded-3xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-700">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-rose-700 font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Crown className="w-3.5 h-3.5" /> Active Hotel Branding
            </div>
            <div className="font-serif text-lg font-bold text-[#3B0714]">
              {hotel.hotelName}{" "}
              <span className="text-xs font-sans font-normal text-[#6B2135]">
                • {hotel.address} • {hotel.googleRating}★ ({hotel.reviewCount}+)
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/founder"
            className="px-4 py-2 rounded-full bg-gold-gradient text-white text-xs font-semibold shadow-gold-glow hover:brightness-110 transition inline-flex items-center gap-1.5"
          >
            <Volume2 className="w-3.5 h-3.5" /> Switch Hotel / Customizer
          </Link>
        </div>
      </div>
    </div>
  );
}
