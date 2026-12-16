"use client";

import React, { useState } from "react";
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
      body: "Push Notifications, Chimes & Hindi Female Voice stay ON until turned off.",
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
      title: "Aurelia Admin Suite",
      subtitle: "Full Obsidian Sidebar Dashboard with Entry Gate, Recharts Analytics & All Modules",
      href: "/admin",
      icon: Crown,
      badge: "Command OS",
      accent: "border-[#F59E0B]/40 bg-[#F59E0B]/15 text-[#F59E0B]",
    },
    {
      title: "Manager Console (Isolated)",
      subtitle: "Standalone Manager View: Orders, Approvals, Coupons, Menu & Billing",
      href: "/manager",
      icon: LayoutDashboard,
      badge: pendingManager > 0 ? `${pendingManager} Pending` : "Live",
      accent: "border-[#38BDF8]/40 bg-[#38BDF8]/15 text-[#38BDF8]",
    },
    {
      title: "Kitchen Display (KDS)",
      subtitle: "Isolated Chef Queue, Timers, Start Preparing & Mark READY",
      href: "/kitchen",
      icon: ChefHat,
      badge: activeKitchen > 0 ? `${activeKitchen} Active` : "Ready",
      accent: "border-[#F43F5E]/40 bg-[#F43F5E]/15 text-[#F43F5E]",
    },
    {
      title: "Waiter Alert App",
      subtitle: "Isolated Waiter Queue with Pulsing Ready Alerts & 1-Tap Served",
      href: "/waiter",
      icon: BellRing,
      badge: readyWaiter > 0 ? `${readyWaiter} Ready` : "Standby",
      accent: "border-[#10B981]/40 bg-[#10B981]/15 text-[#10B981]",
    },
    {
      title: "Founder / Owner Panel",
      subtitle: "Revenue KPIs, OTA Savings, BrandBoost & Hotel Customizer",
      href: "/founder",
      icon: TrendingUp,
      badge: "Executive",
      accent: "border-[#F59E0B]/40 bg-[#F59E0B]/15 text-[#F59E0B]",
    },
    {
      title: "Live QR Code Studio",
      subtitle: "Scannable QR Standees for Tables T1–T15 & Rooms R101–R132",
      href: "/qr-codes",
      icon: QrCode,
      badge: "Print & Scan",
      accent: "border-purple-400/40 bg-purple-500/15 text-purple-300",
    },
  ];

  return (
    <div className="aurelia-bg min-h-screen py-10">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 space-y-8">
        <div className="aurelia-card rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-[#F59E0B] font-bold">
                <ShieldCheck className="w-4 h-4" /> Aurelia Staff Launchpad
              </span>
              <LiveSyncBadge />
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white">
              {hotel.hotelName} — Command Hub
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
              Open the unified Obsidian Admin Suite (`/admin`) or launch each isolated role panel in its own browser tab for Manager, Kitchen Chef, and Waiter devices.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleTogglePushAndSound}
              className={`px-4 py-2.5 rounded-full text-xs font-semibold flex items-center gap-2 transition border ${
                isAlertsActive
                  ? "border-[#10B981]/50 bg-[#10B981]/15 text-[#10B981]"
                  : "border-[#F59E0B] bg-gold-gradient text-[#0B0D12] shadow-amber-glow"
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
              className="px-4 py-2.5 rounded-full border border-[#242936] bg-[#0B0D12] hover:border-[#F59E0B] text-xs font-semibold text-slate-200 flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#F59E0B]" />
              {resetDone ? "Demo Data Reset!" : "Reset Demo Data"}
            </button>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {panels.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.href}
                className="aurelia-card rounded-3xl p-6 flex flex-col justify-between gap-5 hover:border-[#F59E0B]/60 transition"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-11 h-11 rounded-2xl bg-[#0B0D12] border border-[#242936] flex items-center justify-center text-[#F59E0B]">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${p.accent}`}
                    >
                      {p.badge}
                    </span>
                  </div>
                  <div>
                    <h2 className="font-serif text-xl font-bold text-white">
                      {p.title}
                    </h2>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      {p.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <Link
                    href={p.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2.5 px-4 rounded-xl bg-gold-gradient text-[#0B0D12] font-bold text-xs flex items-center justify-center gap-1.5 shadow-amber-glow hover:brightness-110 transition"
                  >
                    Open New Tab <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    href={p.href}
                    className="py-2.5 px-3.5 rounded-xl border border-[#242936] bg-[#0B0D12] hover:border-[#F59E0B] text-slate-200 text-xs font-medium transition"
                  >
                    Open Here
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        <div className="aurelia-card rounded-3xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#0B0D12] border border-[#242936] flex items-center justify-center text-[#F59E0B]">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-[#F59E0B] font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5" /> Active Hotel Branding
              </div>
              <div className="font-serif text-lg font-bold text-white">
                {hotel.hotelName}{" "}
                <span className="text-xs font-sans font-normal text-slate-400">
                  • {hotel.address} • {hotel.googleRating}★ ({hotel.reviewCount}+)
                </span>
              </div>
            </div>
          </div>
          <Link
            href="/customer?table=T1"
            target="_blank"
            className="px-4 py-2 rounded-full border border-[#242936] bg-[#0B0D12] text-slate-200 text-xs font-semibold hover:border-[#F59E0B] inline-flex items-center gap-1.5"
          >
            <Smartphone className="w-3.5 h-3.5 text-[#F59E0B]" /> Test Customer QR ↗
          </Link>
        </div>
      </div>
    </div>
  );
}
