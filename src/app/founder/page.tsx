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
  shouldAnnounceOnce,
  sourceLabelToHindi,
  stopVoiceAlert,
  triggerStaffAlert,
} from "@/utils/tapServeAudio";

export default function FounderPage() {
  const {
    state,
    soundEnabled,
    alertsArmed,
    armPushAndVoice,
    disarmPushAndVoice,
    subscribeEvents,
    resetDemo,
  } = useTapServe();
  const [activeTab, setActiveTab] = useState<
    "revenue" | "menu-offers" | "hotel-customizer" | "brandboost"
  >("revenue");
  const [monthlyDirectVolume, setMonthlyDirectVolume] = useState(1500000);
  const isAlertsActive = alertsArmed && soundEnabled;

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
            <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.22em] text-rose-700 font-bold">
              <Crown className="w-4 h-4" />
              Founder &amp; Owner Executive Suite
            </span>
            <LiveSyncBadge />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#3B0714]">
            {state.hotelSettings.hotelName} — Founder Dashboard
          </h1>
          <p className="text-xs text-[#6B2135]">
            Manage live revenue, OTA savings, Menu Items / Offers / Coupons, and White-Label Hotel Switching in real time.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 self-start lg:self-auto">
          <button
            type="button"
            onClick={async () => {
              if (isAlertsActive) {
                disarmPushAndVoice();
                return;
              }
              await armPushAndVoice();
              triggerStaffAlert({
                title: `${state.hotelSettings.hotelName} Founder Alerts ON`,
                body: "Push Notifications, Chimes & Hindi Female Voice stay ON until you turn them off.",
                hindiMessage:
                  "फाउंडर डैशबोर्ड पुश और वॉयस अलर्ट शुरू हो गए हैं। जब तक आप बंद नहीं करेंगे, यह चालू रहेंगे।",
                chimeKind: "manager",
                soundEnabled: true,
                tag: "founder-test",
              });
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full font-semibold text-xs shadow-gold-glow transition ${
              isAlertsActive
                ? "bg-emerald-50 border border-emerald-300 text-emerald-800 hover:bg-emerald-100"
                : "bg-gold-gradient text-white"
            }`}
          >
            <Bell className="w-4 h-4" />
            {isAlertsActive
              ? "🔔 Push & Voice ON (Click to Turn Off)"
              : "🔔 Enable Push & Sound"}
          </button>

          <Link
            href="/qr-codes"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-rose-200 bg-rose-50 text-rose-800 font-semibold text-xs hover:bg-rose-100"
          >
            <QrCode className="w-4 h-4 text-rose-700" /> QR Code Studio
          </Link>

          <button
            type="button"
            onClick={() => resetDemo()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-rose-100 border border-rose-300 text-rose-800 text-xs font-semibold hover:bg-rose-200"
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
              ? "bg-gold-gradient text-white shadow-gold-glow"
              : "bg-white border border-rose-200 text-[#3B0714]"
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
              ? "bg-gold-gradient text-white shadow-gold-glow"
              : "bg-white border border-rose-200 text-[#3B0714]"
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
              ? "bg-gold-gradient text-white shadow-gold-glow"
              : "bg-white border border-rose-200 text-[#3B0714]"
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
              ? "bg-gold-gradient text-white shadow-gold-glow"
              : "bg-white border border-rose-200 text-[#3B0714]"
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
              <div className="flex items-center justify-between text-xs text-[#6B2135] font-semibold">
                <span>Today&rsquo;s Total Revenue</span>
                <TrendingUp className="w-4 h-4 text-emerald-700" />
              </div>
              <div className="font-serif text-3xl font-bold text-[#3B0714]">
                {formatINR(todaysTotalRevenue)}
              </div>
              <div className="text-[11px] text-emerald-700 font-medium">
                Dining {formatINR(totalOrderRevenue)} + Bookings{" "}
                {formatINR(totalBookingValue)}
              </div>
            </div>

            <div className="luxury-white-card rounded-3xl p-5 space-y-1">
              <div className="flex items-center justify-between text-xs text-[#6B2135] font-semibold">
                <span>Active Tables &amp; Rooms</span>
                <BedDouble className="w-4 h-4 text-rose-700" />
              </div>
              <div className="font-serif text-3xl font-bold text-[#3B0714]">
                {activeTableCodes} Tables / {activeRoomCodes} Rooms
              </div>
              <div className="text-[11px] text-[#6B2135]">
                Across T1–T15 &amp; R101–R132
              </div>
            </div>

            <div className="luxury-white-card rounded-3xl p-5 space-y-1">
              <div className="flex items-center justify-between text-xs text-[#6B2135] font-semibold">
                <span>Repeat Guest %</span>
                <Repeat className="w-4 h-4 text-rose-700" />
              </div>
              <div className="font-serif text-3xl font-bold text-[#3B0714]">
                {repeatRate}%
              </div>
              <div className="text-[11px] text-[#6B2135]">
                {repeatGuests} of {state.guests.length} CRM profiles
              </div>
            </div>

            <div className="luxury-white-card rounded-3xl p-5 space-y-1">
              <div className="flex items-center justify-between text-xs text-[#6B2135] font-semibold">
                <span>Google Reviews</span>
                <Star className="w-4 h-4 fill-rose-600 text-rose-600" />
              </div>
              <div className="font-serif text-3xl font-bold text-[#3B0714]">
                {currentGoogleReviews}+ ★
              </div>
              <div className="text-[11px] text-emerald-700 font-medium">
                Target: 1,500+ via TapServe Booster
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 glass-panel rounded-3xl p-6 space-y-5 shadow-gold-glow">
              <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-rose-700 font-bold">
                <Calculator className="w-4 h-4" />
                OTA Commission Saved Calculator (vs Booking.com / MMT / Goibibo)
              </div>
              <h2 className="font-serif text-2xl font-bold text-[#3B0714]">
                Save 22% Direct Commission on Every Room &amp; Table Booking
              </h2>

              <div className="space-y-2">
                <div className="flex justify-between text-xs text-[#6B2135]">
                  <span>Monthly Direct Bookings + Dining Volume</span>
                  <strong className="text-rose-800 text-sm">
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
                  className="w-full accent-rose-700"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4 pt-2">
                <div className="rounded-2xl bg-emerald-50 border border-emerald-300 p-4">
                  <div className="text-xs text-emerald-800 font-medium">
                    Monthly Saved vs Booking.com / MMT / Goibibo
                  </div>
                  <div className="font-serif text-3xl font-bold text-emerald-800 mt-1">
                    {formatINR(monthlySaved)}
                  </div>
                </div>
                <div className="rounded-2xl bg-rose-50 border border-rose-300 p-4">
                  <div className="text-xs text-rose-800 font-medium">
                    Annual Net Profit Retained
                  </div>
                  <div className="font-serif text-3xl font-bold text-rose-800 mt-1">
                    {formatINR(yearlySaved)}
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="glass-panel rounded-3xl p-5 space-y-3">
                <h3 className="font-serif text-xl font-bold text-[#3B0714] flex items-center gap-2">
                  <UtensilsCrossed className="w-4 h-4 text-rose-700" />
                  Top Selling Dishes
                </h3>
                <div className="space-y-2">
                  {topDishes.map((d, i) => (
                    <div
                      key={d.name}
                      className="rounded-xl bg-white border border-rose-200 px-3.5 py-2.5 flex items-center justify-between text-xs shadow-sm"
                    >
                      <span className="text-[#3B0714] font-semibold">
                        <span className="text-rose-700 font-bold mr-2">#{i + 1}</span>
                        {d.name}
                      </span>
                      <span className="text-rose-800 font-semibold">
                        {d.qty} sold • {formatINR(d.revenue)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-panel rounded-3xl p-5 space-y-2.5">
                <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-rose-700 font-bold">
                  <Award className="w-4 h-4" /> Loyalty &amp; Coupon Snapshot
                </div>
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="rounded-xl bg-white border border-rose-200 p-3">
                    <div className="font-serif text-2xl font-bold text-[#3B0714]">
                      {state.guests.reduce((s, g) => s + g.points, 0)}
                    </div>
                    <div className="text-[10px] text-[#6B2135]">Active Points</div>
                  </div>
                  <div className="rounded-xl bg-white border border-rose-200 p-3">
                    <div className="font-serif text-2xl font-bold text-rose-700">
                      {state.coupons.filter((c) => c.active).length}
                    </div>
                    <div className="text-[10px] text-[#6B2135]">Active Coupons</div>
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
                <div className="text-xs uppercase tracking-widest text-rose-700 font-bold">
                  Google Review Growth Engine
                </div>
                <h2 className="font-serif text-2xl font-bold text-[#3B0714] mt-0.5">
                  Scaling Verified Google Reviews: {state.hotelSettings.reviewCount}+ → 1,500+
                </h2>
              </div>
              <span className="px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold">
                {currentGoogleReviews} / 1,500 ({reviewProgressPct}%)
              </span>
            </div>

            <div className="h-3 rounded-full bg-rose-100 overflow-hidden border border-rose-200">
              <div
                className="h-full bg-gold-gradient transition-all duration-500"
                style={{ width: `${reviewProgressPct}%` }}
              />
            </div>
            <p className="text-xs text-[#6B2135]">
              Every TapServe UPI payment triggers an automated Google 5-Star Review Booster + 150 Bonus Loyalty Points incentive on the guest&rsquo;s phone.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="luxury-white-card rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-rose-700 text-white flex items-center justify-center">
                  <Video className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-rose-700 font-bold">
                    BrandBoost Reels Engine
                  </div>
                  <h3 className="font-serif text-xl font-bold text-[#3B0714]">
                    12 Heritage Reels / Month Strategy
                  </h3>
                </div>
              </div>
              <ul className="space-y-2 text-xs text-[#5E1929]">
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
                <div className="w-10 h-10 rounded-xl bg-rose-700 text-white flex items-center justify-center">
                  <Target className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-rose-700 font-bold">
                    Meta Ads Direct Lead Funnel
                  </div>
                  <h3 className="font-serif text-xl font-bold text-[#3B0714]">
                    Zero-OTA Wedding &amp; Weekend Stay Funnel
                  </h3>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center pt-1">
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3">
                  <div className="font-serif text-xl font-bold text-[#3B0714]">
                    48,200
                  </div>
                  <div className="text-[10px] text-[#6B2135]">Monthly Reach</div>
                </div>
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3">
                  <div className="font-serif text-xl font-bold text-rose-700">
                    312
                  </div>
                  <div className="text-[10px] text-[#6B2135]">WhatsApp / Web Leads</div>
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
