"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Award,
  BedDouble,
  Calculator,
  Crown,
  QrCode,
  Repeat,
  Star,
  TrendingUp,
  UtensilsCrossed,
} from "lucide-react";
import { useTapServe } from "@/context/TapServeContext";
import { formatINR } from "@/utils/formatters";

export default function FounderPage() {
  const { state } = useTapServe();
  const [monthlyDirectVolume, setMonthlyDirectVolume] = useState(1200000);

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

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="glass-panel rounded-3xl p-6 shadow-gold-glow flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-gold font-semibold mb-1">
            <Crown className="w-4 h-4" />
            Executive Owner &amp; BrandBoost Intelligence
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl text-white">
            {state.brand.hotelName} — Founder Dashboard
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Live revenue pulse, direct OTA commission savings, repeat guest loyalty, and BrandBoost metrics.
          </p>
        </div>

        <Link
          href="/qr-codes"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-gold-gradient text-obsidian font-semibold text-xs shadow-gold-glow self-start lg:self-auto"
        >
          <QrCode className="w-4 h-4" /> Manage Table &amp; Room QR Codes
        </Link>
      </div>

      {/* Executive KPI Grid */}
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
            Dining {formatINR(totalOrderRevenue)} + Bookings {formatINR(totalBookingValue)}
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
            Out of 15 Tables &amp; 32 Rooms (R101–R132)
          </div>
        </div>

        <div className="luxury-white-card rounded-3xl p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Repeat Customer Rate</span>
            <Repeat className="w-4 h-4 text-[#9b7d39]" />
          </div>
          <div className="font-serif text-3xl font-bold text-[#0C1220]">
            {repeatRate}%
          </div>
          <div className="text-[11px] text-slate-600">
            {repeatGuests} of {state.guests.length} CRM guests returning
          </div>
        </div>

        <div className="luxury-white-card rounded-3xl p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>BrandBoost Google Reviews</span>
            <Star className="w-4 h-4 fill-[#C6A65A] text-[#C6A65A]" />
          </div>
          <div className="font-serif text-3xl font-bold text-[#0C1220]">
            {state.googleReviewsBoosted} ★
          </div>
          <div className="text-[11px] text-emerald-700 font-medium">
            4.9 / 5.0 Avg • Post-Checkout Booster
          </div>
        </div>
      </div>

      {/* OTA Savings Calculator + Top Selling Dishes */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 glass-panel rounded-3xl p-6 space-y-5 shadow-gold-glow">
          <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-gold font-semibold">
            <Calculator className="w-4 h-4" />
            Direct vs OTA Commission Saved Calculator
          </div>
          <h2 className="font-serif text-2xl text-white">
            Keep 100% Margin Instead of Paying 22% to Aggregators &amp; OTAs
          </h2>

          <div className="space-y-2">
            <div className="flex justify-between text-xs text-slate-300">
              <span>Monthly Direct Dining &amp; Room Volume</span>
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
                Monthly Commission Saved (22% vs OTAs)
              </div>
              <div className="font-serif text-3xl font-bold text-emerald-300 mt-1">
                {formatINR(monthlySaved)}
              </div>
            </div>
            <div className="rounded-2xl bg-gold/15 border border-gold/40 p-4">
              <div className="text-xs text-champagne">
                Annual Profit Added to Bottom Line
              </div>
              <div className="font-serif text-3xl font-bold text-gold mt-1">
                {formatINR(yearlySaved)}
              </div>
            </div>
          </div>
        </div>

        {/* Top Selling Dishes & Loyalty */}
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
              Loyalty &amp; Marketing Metrics
            </h3>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-xl bg-obsidian/80 p-3 border border-white/10">
                <div className="font-serif text-xl text-gold">
                  {state.guests.filter((g) => g.tier === "Platinum").length}
                </div>
                <div className="text-[10px] text-slate-400">Platinum</div>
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
    </div>
  );
}
