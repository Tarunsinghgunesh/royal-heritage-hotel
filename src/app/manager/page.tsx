"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BedDouble,
  IndianRupee,
  LayoutDashboard,
  Plus,
  QrCode,
  RotateCcw,
  Tag,
  Trash2,
  Users,
  UtensilsCrossed,
  Volume2,
} from "lucide-react";
import { useTapServe } from "@/context/TapServeContext";
import { formatINR, formatTimeAgo } from "@/utils/formatters";
import { speakTapServeAlert } from "@/utils/tapServeAudio";

export default function ManagerPage() {
  const {
    state,
    soundEnabled,
    subscribeEvents,
    approveOrderToKitchen,
    payOrder,
    approveBooking,
    addCoupon,
    toggleCoupon,
    deleteCoupon,
    toggleMenuAvailability,
    updateMenuPrice,
    toggleFormula105,
    resetDemo,
  } = useTapServe();

  const [newCode, setNewCode] = useState("");
  const [newType, setNewType] = useState<"percent" | "flat">("percent");
  const [newVal, setNewVal] = useState(15);
  const [newMin, setNewMin] = useState(500);
  const [newDesc, setNewDesc] = useState("");
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});

  // Real-time voice alerts when orders/bookings arrive from Customer tab
  useEffect(() => {
    return subscribeEvents((evt) => {
      if (evt.type === "NEW_ORDER") {
        speakTapServeAlert(
          evt.message || `New order received from ${evt.sourceLabel || "Guest"}`,
          soundEnabled,
          "manager"
        );
      } else if (evt.type === "NEW_BOOKING") {
        speakTapServeAlert(
          "New room booking request",
          soundEnabled,
          "manager"
        );
      }
    });
  }, [subscribeEvents, soundEnabled]);

  const incomingOrders = state.orders.filter((o) => o.stage === "placed");
  const activeOrders = state.orders.filter((o) => o.stage !== "placed");

  const paidRevenue = state.orders
    .filter((o) => o.paymentStatus === "paid")
    .reduce((s, o) => s + o.totalAmount, 0);
  const pendingRevenue = state.orders
    .filter((o) => o.paymentStatus === "pending")
    .reduce((s, o) => s + o.totalAmount, 0);
  const upiRevenue = state.orders
    .filter((o) => o.paymentChannel === "upi")
    .reduce((s, o) => s + o.totalAmount, 0);
  const cashOrFolioRevenue = state.orders
    .filter((o) => o.paymentChannel !== "upi")
    .reduce((s, o) => s + o.totalAmount, 0);
  const tableRevenue = state.orders
    .filter((o) => o.sourceType === "table")
    .reduce((s, o) => s + o.totalAmount, 0);
  const roomRevenue = state.orders
    .filter((o) => o.sourceType === "room")
    .reduce((s, o) => s + o.totalAmount, 0);

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim()) return;
    addCoupon({
      code: newCode.trim().toUpperCase(),
      type: newType,
      value: Number(newVal) || 10,
      minOrder: Number(newMin) || 0,
      active: true,
      description:
        newDesc.trim() ||
        (newType === "percent"
          ? `${newVal}% Off on TapServe`
          : `Flat ₹${newVal} Off`),
    });
    setNewCode("");
    setNewDesc("");
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="glass-panel rounded-3xl p-5 sm:p-6 shadow-gold-glow flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-cyan-live font-semibold mb-1">
            <LayoutDashboard className="w-3.5 h-3.5" />
            Manager Operations Console • Real-Time Sync
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl text-white">
            {state.brand.hotelName} — Live Manager Panel
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Approve incoming orders to Kitchen KDS, manage Coupons &amp; 105/110 Pricing, and monitor Guest CRM.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() =>
              speakTapServeAlert(
                "New order received from Table 3",
                soundEnabled,
                "manager"
              )
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gold-gradient text-obsidian font-semibold text-xs shadow-gold-glow"
          >
            <Volume2 className="w-4 h-4" /> Test Voice Alert
          </button>
          <Link
            href="/qr-codes"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-gold/40 bg-gold/10 text-champagne text-xs font-semibold"
          >
            <QrCode className="w-4 h-4 text-gold" /> QR Studio
          </Link>
          <button
            type="button"
            onClick={resetDemo}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs font-semibold"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Demo
          </button>
        </div>
      </div>

      {/* Revenue Dashboard */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="luxury-white-card rounded-2xl p-4">
          <div className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
            Paid Revenue
          </div>
          <div className="font-serif text-2xl font-bold text-emerald-700 mt-1">
            {formatINR(paidRevenue)}
          </div>
          <div className="text-[11px] text-slate-600 mt-0.5">
            Pending: {formatINR(pendingRevenue)}
          </div>
        </div>
        <div className="luxury-white-card rounded-2xl p-4">
          <div className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
            UPI vs Cash / Folio
          </div>
          <div className="font-serif text-2xl font-bold text-[#0C1220] mt-1">
            {formatINR(upiRevenue)}
          </div>
          <div className="text-[11px] text-slate-600 mt-0.5">
            Cash/Folio: {formatINR(cashOrFolioRevenue)}
          </div>
        </div>
        <div className="luxury-white-card rounded-2xl p-4">
          <div className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
            Table vs Room Dining
          </div>
          <div className="font-serif text-2xl font-bold text-[#9b7d39] mt-1">
            {formatINR(tableRevenue)}
          </div>
          <div className="text-[11px] text-slate-600 mt-0.5">
            In-Room: {formatINR(roomRevenue)}
          </div>
        </div>
        <div className="luxury-white-card rounded-2xl p-4">
          <div className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
            Captured Guest CRM
          </div>
          <div className="font-serif text-2xl font-bold text-[#0C1220] mt-1">
            {state.guests.length} Profiles
          </div>
          <div className="text-[11px] text-emerald-700 font-medium mt-0.5">
            {state.bookings.length} Direct Room Booking(s)
          </div>
        </div>
      </div>

      {/* Incoming Orders + Room Bookings */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Incoming Orders Queue */}
        <div className="lg:col-span-7 glass-panel rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl text-champagne flex items-center gap-2">
              <UtensilsCrossed className="w-5 h-5 text-gold" />
              Incoming Orders Queue ({incomingOrders.length} Waiting Approval)
            </h2>
          </div>

          {incomingOrders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 p-6 text-center text-xs text-slate-400">
              No unapproved orders right now. Place an order on <strong>/customer</strong> to see it arrive live!
            </div>
          ) : (
            <div className="space-y-3">
              {incomingOrders.map((o) => (
                <motion.div
                  key={o.id}
                  layout
                  className="rounded-2xl bg-obsidian/90 border border-gold/45 p-4 space-y-3 shadow-gold-glow"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-gold text-obsidian font-bold text-xs">
                        {o.sourceLabel}
                      </span>
                      <span className="font-mono text-xs text-white">{o.id}</span>
                      <span className="text-xs text-slate-300">• {o.guestName}</span>
                    </div>
                    <span className="text-xs text-cyan-live">
                      {formatTimeAgo(o.createdAt)}
                    </span>
                  </div>

                  <div className="text-xs text-slate-200">
                    {o.items.map((i) => `${i.qty}× ${i.name}`).join(" • ")}
                  </div>
                  {o.specialNotes && (
                    <div className="text-[11px] text-amber-300">
                      Note: {o.specialNotes}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
                    <div className="text-xs">
                      <strong className="text-gold">{formatINR(o.totalAmount)}</strong>{" "}
                      <span className="text-slate-400">
                        ({o.paymentStatus.toUpperCase()} • {o.paymentChannel.toUpperCase()})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => approveOrderToKitchen(o.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gold-gradient text-obsidian font-semibold text-xs shadow-gold-glow hover:brightness-110"
                    >
                      Approve &amp; Forward to Kitchen
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {/* Active & Historical Orders Payment Control */}
          <div className="pt-3 border-t border-white/10 space-y-2">
            <div className="text-xs uppercase tracking-wider text-slate-400">
              All Kitchen &amp; Served Orders ({activeOrders.length})
            </div>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {activeOrders.map((o) => (
                <div
                  key={o.id}
                  className="rounded-xl bg-obsidian/70 border border-white/10 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <span className="font-bold text-champagne">{o.sourceLabel}</span>{" "}
                    <span className="text-slate-400">({o.id})</span> •{" "}
                    <span className="text-white">{o.guestName}</span>
                    <div className="text-[11px] text-slate-400">
                      Stage: <strong className="text-cyan-live uppercase">{o.stage}</strong> •{" "}
                      {formatINR(o.totalAmount)}
                    </div>
                  </div>
                  {o.paymentStatus === "pending" ? (
                    <button
                      type="button"
                      onClick={() => payOrder(o.id, "upi")}
                      className="px-3 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[11px] font-semibold"
                    >
                      Mark Paid (UPI)
                    </button>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                      PAID
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Direct Room Bookings & Live Coupon Generator */}
        <div className="lg:col-span-5 space-y-6">
          {/* Room Bookings */}
          <div className="glass-panel rounded-3xl p-5 space-y-3">
            <h2 className="font-serif text-xl text-champagne flex items-center gap-2">
              <BedDouble className="w-5 h-5 text-gold" />
              Direct Room &amp; Banquet Bookings ({state.bookings.length})
            </h2>
            <div className="space-y-2.5 max-h-56 overflow-y-auto">
              {state.bookings.map((bk) => (
                <div
                  key={bk.id}
                  className="rounded-2xl bg-obsidian/80 border border-gold/25 p-3.5 text-xs space-y-2"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-semibold text-white">
                        {bk.guestName} • {bk.roomType}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {bk.checkInDate} → {bk.checkOutDate} ({bk.guests}P) •{" "}
                        {formatINR(bk.estimatedAmount)}
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        bk.status === "approved"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-amber-500/20 text-amber-300"
                      }`}
                    >
                      {bk.status}
                    </span>
                  </div>
                  {bk.status === "pending" && (
                    <button
                      type="button"
                      onClick={() => approveBooking(bk.id)}
                      className="w-full py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-semibold text-[11px]"
                    >
                      Approve Direct Booking
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Live Coupon Code Generator */}
          <div className="glass-panel rounded-3xl p-5 space-y-4">
            <h2 className="font-serif text-xl text-champagne flex items-center gap-2">
              <Tag className="w-5 h-5 text-gold" />
              Live Coupon Code Generator
            </h2>

            <form onSubmit={handleCreateCoupon} className="space-y-2.5">
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  placeholder="CODE (ROYAL15)"
                  className="rounded-xl bg-obsidian border border-gold/30 px-2.5 py-2 text-xs text-white uppercase"
                />
                <select
                  value={newType}
                  onChange={(e) =>
                    setNewType(e.target.value as "percent" | "flat")
                  }
                  className="rounded-xl bg-obsidian border border-gold/30 px-2 py-2 text-xs text-white"
                >
                  <option value="percent">% Off</option>
                  <option value="flat">Flat ₹ Off</option>
                </select>
                <input
                  type="number"
                  min={1}
                  value={newVal}
                  onChange={(e) => setNewVal(Number(e.target.value))}
                  placeholder="Value"
                  className="rounded-xl bg-obsidian border border-gold/30 px-2.5 py-2 text-xs text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={0}
                  value={newMin}
                  onChange={(e) => setNewMin(Number(e.target.value))}
                  placeholder="Min Order ₹"
                  className="rounded-xl bg-obsidian border border-gold/30 px-2.5 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Description"
                  className="rounded-xl bg-obsidian border border-gold/30 px-2.5 py-2 text-xs text-white"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-gold-gradient text-obsidian font-semibold text-xs flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Create Live Coupon
              </button>
            </form>

            <div className="space-y-2 max-h-48 overflow-y-auto">
              {state.coupons.map((cp) => (
                <div
                  key={cp.id}
                  className="rounded-xl bg-obsidian/80 border border-white/10 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="font-mono font-bold text-champagne">
                      {cp.code} •{" "}
                      <span className="text-gold">
                        {cp.type === "percent" ? `${cp.value}% OFF` : `₹${cp.value} OFF`}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Min {formatINR(cp.minOrder)} • {cp.description}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleCoupon(cp.id)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold ${
                        cp.active
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-slate-700 text-slate-300"
                      }`}
                    >
                      {cp.active ? "ACTIVE" : "PAUSED"}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCoupon(cp.id)}
                      className="p-1 text-rose-400 hover:text-rose-200"
                      aria-label="Delete coupon"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Menu & Pricing Manager + Guest CRM */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 glass-panel rounded-3xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-xl text-champagne flex items-center gap-2">
              <IndianRupee className="w-5 h-5 text-gold" />
              Menu &amp; 105/110 Pricing Manager
            </h2>
            <button
              type="button"
              onClick={toggleFormula105}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                state.formula105Enabled
                  ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-300"
                  : "bg-white/5 border-white/15 text-slate-400"
              }`}
            >
              105/110 Direct Saving: {state.formula105Enabled ? "ON" : "OFF"}
            </button>
          </div>

          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {state.menu.map((item) => (
              <div
                key={item.id}
                className="rounded-xl bg-obsidian/80 border border-white/10 px-3 py-2 flex items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-white truncate">
                    {item.name}
                  </div>
                  <div className="text-[10px] text-slate-400">{item.category}</div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <input
                    type="number"
                    value={priceDrafts[item.id] ?? String(item.price)}
                    onChange={(e) =>
                      setPriceDrafts((p) => ({ ...p, [item.id]: e.target.value }))
                    }
                    onBlur={() => {
                      const val = Number(priceDrafts[item.id]);
                      if (val > 0) updateMenuPrice(item.id, val);
                    }}
                    className="w-20 rounded-lg bg-midnight border border-gold/25 px-2 py-1 text-xs text-gold font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() => toggleMenuAvailability(item.id)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${
                      item.available
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-rose-500/20 text-rose-300"
                    }`}
                  >
                    {item.available ? "In Stock" : "Sold Out"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Guest CRM Directory */}
        <div className="lg:col-span-6 glass-panel rounded-3xl p-5 space-y-4">
          <h2 className="font-serif text-xl text-champagne flex items-center gap-2">
            <Users className="w-5 h-5 text-gold" />
            Guest CRM &amp; Loyalty Directory ({state.guests.length})
          </h2>
          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {state.guests.map((g) => (
              <div
                key={g.id}
                className="rounded-2xl bg-obsidian/80 border border-white/10 p-3.5 text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <div className="font-semibold text-white flex items-center gap-2">
                    <span>{g.name}</span>
                    <span className="px-2 py-0.5 rounded-full bg-gold/20 text-champagne text-[10px]">
                      {g.tier}
                    </span>
                  </div>
                  <span className="text-gold font-bold">{g.points} pts</span>
                </div>
                <div className="text-[11px] text-slate-400">
                  {g.mobile} • {g.email} • {g.visitCount} Visits • Spent{" "}
                  <strong className="text-slate-200">{formatINR(g.totalSpent)}</strong>
                </div>
                <div className="text-[11px] text-cyan-live truncate">
                  Favorites: {g.favoriteDishes.join(", ")}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
