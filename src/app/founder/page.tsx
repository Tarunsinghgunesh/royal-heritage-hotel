"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Award,
  BedDouble,
  Bell,
  Building2,
  Calculator,
  Crown,
  Megaphone,
  QrCode,
  Repeat,
  RotateCcw,
  Star,
  Tag,
  TrendingUp,
  UtensilsCrossed,
  Video,
  Target,
} from "lucide-react";
import HotelCustomizerStudio from "@/components/HotelCustomizerStudio";
import LiveSyncBadge from "@/components/LiveSyncBadge";
import MenuAndOfferStudio from "@/components/MenuAndOfferStudio";
import { useTapServe } from "@/context/TapServeContext";
import { formatINR } from "@/utils/formatters";
import {
  requestPushPermission,
  shouldAnnounceOnce,
  sourceLabelToHindi,
  stopVoiceAlert,
  triggerStaffAlert,
  unlockBrowserAudio,
} from "@/utils/tapServeAudio";

export default function FounderPage() {
  const { state, soundEnabled, setSoundEnabled, subscribeEvents, resetDemo } =
    useTapServe();
  const [activeTab, setActiveTab] = useState<
    "revenue" | "menu-offers" | "hotel-customizer" | "brandboost"
  >("revenue");
  const [monthlyDirectVolume, setMonthlyDirectVolume] = useState(1500000);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [pushPerm, setPushPerm] = useState<string>("default");

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setPushPerm(Notification.permission);
    }
  }, []);

  // Founder also receives live Hindi voice + Push alerts when orders arrive, and stops on approval
  useEffect(() => {
    return subscribeEvents((evt) => {
      if (evt.type === "NEW_ORDER" && evt.orderId) {
        if (!shouldAnnounceOnce(`founder:${evt.orderId}:placed`)) return;
        const locHindi = sourceLabelToHindi(evt.sourceLabel);
        triggerStaffAlert({
          title: `New Order — ${evt.sourceLabel || "Guest"}`,
          body: `${evt.itemCount || 1} items received (${evt.orderId}).`,
          hindiMessage: `नया ऑर्डर आया है! ${locHindi} से ${
            evt.itemCount || 1
          } आइटम का नया ऑर्डर मिला है।`,
          chimeKind: "manager",
          soundEnabled,
          tag: `founder-${evt.orderId}`,
        });
      } else if (evt.type === "ORDER_STAGE_CHANGED" && evt.stage === "accepted") {
        stopVoiceAlert();
      }
    });
  }, [subscribeEvents, soundEnabled]);

  const totalOrderRevenue = state.orders.reduce(
    (s, o) => s + o.totalAmount,
    0
  );
  const totalBookingValue = state.bookings.reduce(
    (s, b) => s + b.estimatedAmount,
    0
  );
  const todaysTotalRevenue = totalOrderRevenue + totalBookingValue;

  const activeTableCodes = new Set(
    state.orders
      .filter((o) => o.sourceType === "table" && o.stage !== "served")
      .map((o) => o.sourceCode)
  ).size;
  const activeRoomCodes = new Set(
    state.orders
      .filter((o) => o.sourceType === "room" && o.stage !== "served")
      .map((o) => o.sourceCode)
  ).size;

  const repeatGuests = state.guests.filter((g) => g.visitCount > 1).length;
  const repeatRate = Math.round(
    (repeatGuests / Math.max(1, state.guests.length)) * 100
  );

  const topDishes = useMemo(() => {
    const counts = new Map<string, { qty: number; revenue: number }>();
    for (const o of state.orders) {
      for (const item of o.items) {
        const cur = counts.get(item.name) || { qty: 0, revenue: 0 };
        counts.set(item.name, {
          qty: cur.qty + item.qty,
          revenue: cur.revenue + item.qty * item.unitPrice,
        });
      }
    }
    return Array.from(counts.entries())
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);
  }, [state.orders]);

  const otaCommissionRate = 0.22;
  const monthlySaved = Math.round(monthlyDirectVolume * otaCommissionRate);
  const yearlySaved = monthlySaved * 12;

  const currentGoogleReviews =
    (state.hotelSettings.reviewCount || 955) + state.googleReviewsBoosted;
  const reviewTarget = 1500;
  const reviewProgressPct = Math.min(
    100,
    Math.round((currentGoogleReviews / reviewTarget) * 100)
  );

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="glass-panel rounded-3xl p-6 shadow-gold-glow flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.22em] text-gold font-semibold">
              <Crown className="w-4 h-4" />
              Founder &amp; Owner Executive Suite
            </span>
            <LiveSyncBadge />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl text-white">
            {state.hotelSettings.hotelName} — Founder Dashboard
          </h1>
          <p className="text-xs text-slate-300">
            Manage live revenue, OTA savings, Menu Items / Offers / Coupons, and White-Label Hotel Switching in real time.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 self-start lg:self-auto">
          <button
            type="button"
            onClick={async () => {
              unlockBrowserAudio();
              setSoundEnabled(true);
              setAudioUnlocked(true);
              const perm = await requestPushPermission();
              setPushPerm(perm);
              triggerStaffAlert({
                title: `${state.hotelSettings.hotelName} Founder Alerts Active`,
                body: "Push Notifications, Chimes & Hindi Female Voice enabled.",
                hindiMessage:
                  "फाउंडर डैशबोर्ड पुश और वॉयस अलर्ट शुरू हो गए हैं।",
                chimeKind: "manager",
                soundEnabled: true,
                tag: "founder-test",
              });
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full font-semibold text-xs shadow-gold-glow transition ${
              audioUnlocked || pushPerm === "granted"
                ? "bg-emerald-500/20 border border-emerald-400/50 text-emerald-300"
                : "bg-gold-gradient text-obsidian"
            }`}
          >
            <Bell className="w-4 h-4" />
            {audioUnlocked || pushPerm === "granted"
              ? "🔔 Push & Sound Active"
              : "🔔 Enable Push & Sound"}
          </button>

          <Link
            href="/qr-codes"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-gold/40 bg-gold/10 text-champagne font-semibold text-xs"
          >
            <QrCode className="w-4 h-4 text-gold" /> QR Code Studio
          </Link>

          <button
            type="button"
            onClick={() => resetDemo()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs font-semibold"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Demo Data
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("revenue")}
          className={`px-5 py-2.5 rounded-full text-xs font-semibold flex items-center gap-2 transition ${
            activeTab === "revenue"
              ? "bg-gold-gradient text-obsidian shadow-gold-glow"
              : "glass-panel text-slate-200"
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          Revenue &amp; OTA Savings
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("menu-offers")}
          className={`px-5 py-2.5 rounded-full text-xs font-semibold flex items-center gap-2 transition ${
            activeTab === "menu-offers"
              ? "bg-gold-gradient text-obsidian shadow-gold-glow"
              : "glass-panel text-slate-200"
          }`}
        >
          <Tag className="w-4 h-4" />
          Menu, Prices, Offers &amp; Coupons
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("hotel-customizer")}
          className={`px-5 py-2.5 rounded-full text-xs font-semibold flex items-center gap-2 transition ${
            activeTab === "hotel-customizer"
              ? "bg-gold-gradient text-obsidian shadow-gold-glow"
              : "glass-panel text-slate-200"
          }`}
        >
          <Building2 className="w-4 h-4" />
          Hotel Switcher &amp; Customizer
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("brandboost")}
          className={`px-5 py-2.5 rounded-full text-xs font-semibold flex items-center gap-2 transition ${
            activeTab === "brandboost"
              ? "bg-gold-gradient text-obsidian shadow-gold-glow"
              : "glass-panel text-slate-200"
          }`}
        >
          <Megaphone className="w-4 h-4" />
          BrandBoost Marketing Growth
        </button>
      </div>

      {activeTab === "revenue" && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="luxury-white-card rounded-3xl p-5 space-y-1">
              <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                <span>Today&rsquo;s Total Revenue</span>
                <TrendingUp className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="font-serif text-3xl font-bold text-[#0C1220]">
                {formatINR(todaysTotalRevenue)}
              </div>
              <div className="text-[11px] text-emerald-700 font-medium">
                Dining {formatINR(totalOrderRevenue)} + Bookings{" "}
                {formatINR(totalBookingValue)}
              </div>
            </div>

            <div className="luxury-white-card rounded-3xl p-5 space-y-1">
              <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                <span>Active Tables &amp; Rooms</span>
                <BedDouble className="w-4 h-4 text-[#9b7d39]" />
              </div>
              <div className="font-serif text-3xl font-bold text-[#0C1220]">
                {activeTableCodes} Tables / {activeRoomCodes} Rooms
              </div>
              <div className="text-[11px] text-slate-600">
                Across T1–T15 &amp; R101–R132
              </div>
            </div>

            <div className="luxury-white-card rounded-3xl p-5 space-y-1">
              <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                <span>Repeat Guest %</span>
                <Repeat className="w-4 h-4 text-[#9b7d39]" />
              </div>
              <div className="font-serif text-3xl font-bold text-[#0C1220]">
                {repeatRate}%
              </div>
              <div className="text-[11px] text-slate-600">
                {repeatGuests} of {state.guests.length} CRM profiles
              </div>
            </div>

            <div className="luxury-white-card rounded-3xl p-5 space-y-1">
              <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                <span>Google Reviews</span>
                <Star className="w-4 h-4 fill-[#C6A65A] text-[#C6A65A]" />
              </div>
              <div className="font-serif text-3xl font-bold text-[#0C1220]">
                {currentGoogleReviews}+ ★
              </div>
              <div className="text-[11px] text-emerald-700 font-medium">
                Target: 1,500+ via TapServe Booster
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 glass-panel rounded-3xl p-6 space-y-5 shadow-gold-glow">
              <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-gold font-semibold">
                <Calculator className="w-4 h-4" />
                OTA Commission Saved Calculator (vs Booking.com / MMT / Goibibo)
              </div>
              <h2 className="font-serif text-2xl text-white">
                Save 22% Direct Commission on Every Room &amp; Table Booking
              </h2>

              <div className="space-y-2">
                <div className="flex justify-between text-xs text-slate-300">
                  <span>Monthly Direct Bookings + Dining Volume</span>
                  <strong className="text-gold text-sm">
                    {formatINR(monthlyDirectVolume)} / month
                  </strong>
                </div>
                <input
                  type="range"
                  min={300000}
                  max={5000000}
                  step={100000}
                  value={monthlyDirectVolume}
                  onChange={(e) => setMonthlyDirectVolume(Number(e.target.value))}
                  className="w-full accent-gold"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4 pt-2">
                <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/40 p-4">
                  <div className="text-xs text-emerald-200">
                    Monthly Saved vs Booking.com / MMT / Goibibo
                  </div>
                  <div className="font-serif text-3xl font-bold text-emerald-300 mt-1">
                    {formatINR(monthlySaved)}
                  </div>
                </div>
                <div className="rounded-2xl bg-gold/15 border border-gold/40 p-4">
                  <div className="text-xs text-champagne">
                    Annual Net Profit Retained
                  </div>
                  <div className="font-serif text-3xl font-bold text-gold mt-1">
                    {formatINR(yearlySaved)}
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="glass-panel rounded-3xl p-5 space-y-3">
                <h3 className="font-serif text-xl text-champagne flex items-center gap-2">
                  <UtensilsCrossed className="w-4 h-4 text-gold" />
                  Top Selling Dishes
                </h3>
                <div className="space-y-2">
                  {topDishes.map((d, i) => (
                    <div
                      key={d.name}
                      className="rounded-xl bg-obsidian/80 border border-white/10 px-3.5 py-2.5 flex items-center justify-between text-xs"
                    >
                      <span className="text-white font-medium">
                        <span className="text-gold font-bold mr-2">#{i + 1}</span>
                        {d.name}
                      </span>
                      <span className="text-champagne font-semibold">
                        {d.qty} sold • {formatINR(d.revenue)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-panel rounded-3xl p-5 space-y-3">
                <h3 className="font-serif text-xl text-champagne flex items-center gap-2">
                  <Award className="w-4 h-4 text-gold" />
                  Loyalty Tier Snapshot
                </h3>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-xl bg-obsidian/80 p-3 border border-white/10">
                    <div className="font-serif text-xl text-gold">
                      {state.guests.filter((g) => g.tier === "Platinum").length}
                    </div>
                    <div className="text-[10px] text-slate-400">Royal</div>
                  </div>
                  <div className="rounded-xl bg-obsidian/80 p-3 border border-white/10">
                    <div className="font-serif text-xl text-champagne">
                      {state.guests.filter((g) => g.tier === "Gold").length}
                    </div>
                    <div className="text-[10px] text-slate-400">Gold</div>
                  </div>
                  <div className="rounded-xl bg-obsidian/80 p-3 border border-white/10">
                    <div className="font-serif text-xl text-cyan-live">
                      {state.coupons.filter((c) => c.active).length}
                    </div>
                    <div className="text-[10px] text-slate-400">Active Coupons</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {activeTab === "menu-offers" && <MenuAndOfferStudio />}

      {activeTab === "hotel-customizer" && <HotelCustomizerStudio />}

      {activeTab === "brandboost" && (
        <div className="space-y-6">
          <div className="glass-panel rounded-3xl p-6 space-y-4 shadow-gold-glow">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs uppercase tracking-widest text-gold font-semibold">
                  Google Review Growth Engine
                </div>
                <h2 className="font-serif text-2xl text-white mt-0.5">
                  Scaling Verified Google Reviews: 955+ → 1,500+
                </h2>
              </div>
              <span className="px-3.5 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-bold">
                {currentGoogleReviews} / 1,500 ({reviewProgressPct}%)
              </span>
            </div>

            <div className="h-3 rounded-full bg-obsidian overflow-hidden border border-gold/30">
              <div
                className="h-full bg-gold-gradient transition-all duration-500"
                style={{ width: `${reviewProgressPct}%` }}
              />
            </div>
            <p className="text-xs text-slate-300">
              Every TapServe UPI payment triggers an automated Google 5-Star Review Booster + 150 Bonus Loyalty Points incentive on the guest&rsquo;s phone.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="luxury-white-card rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#0C1220] text-[#C6A65A] flex items-center justify-center">
                  <Video className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-[#9b7d39] font-bold">
                    BrandBoost Reels Engine
                  </div>
                  <h3 className="font-serif text-xl text-[#0C1220]">
                    12 Heritage Reels / Month Strategy
                  </h3>
                </div>
              </div>
              <ul className="space-y-2 text-xs text-slate-700">
                <li>
                  • <strong>Jharokha@Rani Mahal POV:</strong> Sunset drone + sunken marble bath candlelight walkthroughs driving direct room inquiries.
                </li>
                <li>
                  • <strong>24-Hour Dal Barso &amp; Laal Maas ASMR:</strong> Chef charcoal smoke reels linked to `/customer?table=T1` QR bio link.
                </li>
                <li>
                  • <strong>650/1000 Lawn Wedding Transitions:</strong> Before/after mandap setups capturing high-ticket destination wedding leads.
                </li>
              </ul>
            </div>

            <div className="luxury-white-card rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#0C1220] text-[#C6A65A] flex items-center justify-center">
                  <Target className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-[#9b7d39] font-bold">
                    Meta Ads Direct Lead Funnel
                  </div>
                  <h3 className="font-serif text-xl text-[#0C1220]">
                    Zero-OTA Wedding &amp; Weekend Stay Funnel
                  </h3>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center pt-1">
                <div className="rounded-xl bg-slate-100 p-3">
                  <div className="font-serif text-xl font-bold text-[#0C1220]">
                    48,200
                  </div>
                  <div className="text-[10px] text-slate-500">Monthly Reach</div>
                </div>
                <div className="rounded-xl bg-slate-100 p-3">
                  <div className="font-serif text-xl font-bold text-[#9b7d39]">
                    312
                  </div>
                  <div className="text-[10px] text-slate-500">WhatsApp / Web Leads</div>
                </div>
                <div className="rounded-xl bg-emerald-50 p-3 border border-emerald-200">
                  <div className="font-serif text-xl font-bold text-emerald-700">
                    ₹0
                  </div>
                  <div className="text-[10px] text-emerald-700">OTA Fee Paid</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
