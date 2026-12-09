"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  BedDouble,
  CheckCircle2,
  ChefHat,
  Clock,
  ConciergeBell,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  PartyPopper,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  UtensilsCrossed,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useHospitality } from "@/context/HospitalityContext";
import { BANQUET_HALLS } from "@/data/seedData";
import { StaffRole } from "@/types/hospitality";
import { calculateRoomFolio, formatINR, formatTimeAgo } from "@/utils/formatters";

const ROLE_PINS: Record<string, StaffRole> = {
  "0000": "manager",
  "1111": "chef",
  "2222": "housekeeping",
};

export default function CommandCenterPage() {
  const {
    state,
    resetDemoData,
    advanceKitchenOrder,
    updateRoomStatus,
    updateTableStatus,
    assignServiceRequest,
    completeServiceRequest,
    checkOutRoom,
    markEnquiryContacted,
    voiceEnabled,
    setVoiceEnabled,
    triggerHindiVoice,
  } = useHospitality();

  const [role, setRole] = useState<StaffRole | null>(null);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = ROLE_PINS[pinInput.trim()];
    if (!matched) {
      setPinError("Invalid PIN. Use 0000 (Manager), 1111 (Chef), or 2222 (Housekeeping).");
      return;
    }
    setRole(matched);
    setPinError("");
    setPinInput("");
  };

  const quickLogin = (pin: string) => {
    const matched = ROLE_PINS[pin];
    if (matched) {
      setRole(matched);
      setPinError("");
    }
  };

  const activeOrders = state.orders.filter(
    (o) => o.kitchenStatus !== "delivered"
  );
  const openServices = state.serviceRequests.filter(
    (s) => s.status !== "completed"
  );

  const occupiedCount = state.rooms.filter((r) => r.status === "occupied").length;
  const cleaningCount = state.rooms.filter(
    (r) => r.status === "needs-cleaning"
  ).length;
  const totalRunningFolio = state.rooms
    .filter((r) => r.status === "occupied")
    .reduce(
      (sum, r) =>
        sum + calculateRoomFolio(r, state.orders, state.serviceRequests).netPayable,
      0
    );

  // Role-Based PIN Gate
  if (!role) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel rounded-3xl p-6 sm:p-8 shadow-gold-glow space-y-6"
        >
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-cyan-live/15 border border-cyan-live/40 flex items-center justify-center mx-auto text-cyan-live">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <div className="text-xs uppercase tracking-[0.22em] text-cyan-live font-semibold">
              Staff &amp; Management Access
            </div>
            <h1 className="font-serif text-3xl text-ivory">
              Master Command Center
            </h1>
            <p className="text-xs text-slate-400">
              Enter your 4-digit role PIN to access Reception, Kitchen KDS (with Hindi Female Voice Alerts), or Housekeeping Dispatch.
            </p>
          </div>

          {pinError && (
            <div className="rounded-xl bg-rose-500/15 border border-rose-500/40 px-3 py-2 text-xs text-rose-200 text-center">
              {pinError}
            </div>
          )}

          <form onSubmit={handlePinSubmit} className="space-y-4">
            <input
              type="password"
              maxLength={4}
              required
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Enter 4-Digit Staff PIN"
              className="w-full rounded-xl bg-obsidian border border-gold/30 px-4 py-3 text-center font-mono text-xl tracking-[0.4em] text-gold focus:outline-none focus:border-gold"
            />
            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gold-gradient text-obsidian font-semibold text-xs shadow-gold-glow flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              Unlock Command Center
            </button>
          </form>

          {/* 1-Click Demo Role Login */}
          <div className="pt-4 border-t border-white/10 space-y-2.5">
            <div className="text-[11px] uppercase tracking-wider text-slate-400 text-center">
              1-Click Demo Role PINs
            </div>
            <div className="grid sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => quickLogin("0000")}
                className="p-2.5 rounded-xl bg-gold/15 hover:bg-gold/25 border border-gold/40 text-champagne text-xs font-semibold transition"
              >
                Manager / Reception
                <div className="font-mono text-[10px] text-gold mt-0.5">PIN: 0000</div>
              </button>
              <button
                type="button"
                onClick={() => quickLogin("1111")}
                className="p-2.5 rounded-xl bg-cyan-live/15 hover:bg-cyan-live/25 border border-cyan-live/40 text-cyan-live text-xs font-semibold transition"
              >
                Kitchen Chef (KDS)
                <div className="font-mono text-[10px] mt-0.5">PIN: 1111</div>
              </button>
              <button
                type="button"
                onClick={() => quickLogin("2222")}
                className="p-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-semibold transition"
              >
                Housekeeping Staff
                <div className="font-mono text-[10px] mt-0.5">PIN: 2222</div>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header */}
      <div className="glass-panel rounded-3xl p-5 sm:p-6 shadow-gold-glow flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-cyan-live font-semibold mb-1">
            <span className="w-2 h-2 rounded-full bg-cyan-live animate-ping" />
            Logged In:{" "}
            {role === "manager"
              ? "Manager / Reception (Full Access)"
              : role === "chef"
              ? "Kitchen Chef (KDS)"
              : "Housekeeping Staff"}
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl text-ivory">
            Master Command Center &amp; Live Operations
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {occupiedCount}/10 Rooms Occupied • {cleaningCount} Needs Cleaning • Active Folio Pipeline:{" "}
            <strong className="text-gold">{formatINR(totalRunningFolio)}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              triggerHindiVoice(
                "नया ऑर्डर आया है! कमरा नंबर एक सौ दो से पनीर टिक्का और दाल मखनी का ऑर्डर मिला है।"
              )
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gold-gradient text-obsidian font-semibold text-xs shadow-gold-glow hover:brightness-110 transition"
          >
            <Volume2 className="w-4 h-4" />
            🔊 Test Hindi Voice
          </button>

          <button
            type="button"
            onClick={() => setVoiceEnabled(!voiceEnabled)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium ${
              voiceEnabled
                ? "bg-cyan-live/15 border-cyan-live/40 text-cyan-live"
                : "bg-obsidian/70 border-white/15 text-slate-400"
            }`}
          >
            {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            {voiceEnabled ? "Hindi TTS ON" : "Muted"}
          </button>

          {role === "manager" && (
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-200 text-xs font-semibold"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo Data
            </button>
          )}

          <button
            type="button"
            onClick={() => setRole(null)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-white/15 text-xs text-slate-300 hover:bg-white/5"
          >
            <LogOut className="w-3.5 h-3.5" />
            Switch Role
          </button>
        </div>
      </div>

      {/* Kitchen Display System (Visible to Manager & Chef) */}
      {(role === "manager" || role === "chef") && (
        <div className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl text-champagne flex items-center gap-2">
              <ChefHat className="w-5 h-5 text-gold" />
              Kitchen Display System (KDS)
            </h2>
            <span className="px-3 py-1 rounded-full bg-cyan-live/15 text-cyan-live text-xs font-semibold">
              {activeOrders.length} Active Ticket{activeOrders.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {activeOrders.length === 0 ? (
              <div className="md:col-span-2 rounded-2xl border border-dashed border-white/15 p-6 text-center text-xs text-slate-400">
                All active kitchen orders have been delivered! Place an order from /stay or /dining to hear the Hindi female voice alert.
              </div>
            ) : (
              activeOrders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl bg-obsidian/85 border border-gold/30 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-gold text-obsidian font-bold text-xs">
                        {order.targetLabel}
                      </span>
                      <span className="font-mono text-xs text-slate-300">{order.id}</span>
                      <span className="text-xs text-slate-400">• {order.guestName}</span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs text-cyan-live font-mono">
                      <Clock className="w-3 h-3" /> {formatTimeAgo(order.createdAt)}
                    </span>
                  </div>

                  <ul className="space-y-1 text-xs text-slate-200">
                    {order.items.map((item) => (
                      <li key={item.menuItemId} className="flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            item.isVeg ? "bg-emerald-400" : "bg-rose-500"
                          }`}
                        />
                        <span className="font-bold text-white">{item.qty}×</span>
                        <span>{item.name}</span>
                      </li>
                    ))}
                  </ul>

                  {order.notes && (
                    <div className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-lg px-2.5 py-1.5">
                      Note: {order.notes}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
                    <span className="text-xs font-semibold text-gold">
                      {formatINR(order.subtotal)} ({order.paymentStatus === "paid" ? "PAID" : "ROOM BILL"})
                    </span>
                    <div className="flex gap-1.5">
                      {(["accepted", "preparing", "delivered"] as const).map((step) => (
                        <button
                          key={step}
                          type="button"
                          onClick={() => advanceKitchenOrder(order.id, step)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                            order.kitchenStatus === step
                              ? "bg-cyan-live text-obsidian"
                              : "bg-white/10 hover:bg-gold hover:text-obsidian text-slate-200"
                          }`}
                        >
                          {step === "accepted"
                            ? "Accept"
                            : step === "preparing"
                            ? "Preparing"
                            : "Delivered"}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Housekeeping & Service Dispatch Queue (Visible to Manager & Housekeeping) */}
      {(role === "manager" || role === "housekeeping") && (
        <div className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl text-champagne flex items-center gap-2">
              <ConciergeBell className="w-5 h-5 text-gold" />
              Housekeeping &amp; Concierge Dispatch Queue
            </h2>
            <span className="px-3 py-1 rounded-full bg-gold/20 text-champagne text-xs font-semibold">
              {openServices.length} Open Request{openServices.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {state.serviceRequests.map((req) => (
              <div
                key={req.id}
                className="rounded-2xl bg-obsidian/80 border border-white/10 p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-gold/20 text-champagne text-xs font-bold">
                        {req.roomLabel}
                      </span>
                      <span className="text-xs font-semibold text-white">
                        {req.serviceType}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1">
                      {req.guestName} • {formatTimeAgo(req.createdAt)} •{" "}
                      {req.fee === 0 ? "Complimentary" : formatINR(req.fee)}
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      req.status === "completed"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : req.status === "assigned"
                        ? "bg-cyan-live/20 text-cyan-live"
                        : "bg-amber-500/20 text-amber-300"
                    }`}
                  >
                    {req.status}
                  </span>
                </div>

                {req.status !== "completed" && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {["Ramesh", "Priya", "Vikram"].map((staff) => (
                      <button
                        key={staff}
                        type="button"
                        onClick={() => assignServiceRequest(req.id, staff)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] border transition ${
                          req.assignedTo === staff
                            ? "bg-cyan-live/20 border-cyan-live text-cyan-live font-semibold"
                            : "bg-white/5 border-white/10 text-slate-300"
                        }`}
                      >
                        Assign {staff}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => completeServiceRequest(req.id)}
                      className="ml-auto px-3 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[11px] font-semibold"
                    >
                      Mark Completed
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {role === "housekeeping" && (
            <div className="pt-4 border-t border-white/10">
              <div className="text-xs text-champagne font-semibold mb-3">
                Rooms Requiring Cleaning Turnover
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                {state.rooms
                  .filter((r) => r.status === "needs-cleaning")
                  .map((r) => (
                    <div
                      key={r.id}
                      className="rounded-2xl bg-amber-500/10 border border-amber-500/35 p-4 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-serif text-lg text-white">
                          Room {r.number}
                        </div>
                        <div className="text-[11px] text-amber-300">{r.name}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateRoomStatus(r.id, "available")}
                        className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold"
                      >
                        Mark Clean
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Manager-Only: Full 10 Rooms, 10 Tables, 2 Banquets & Enquiries */}
      {role === "manager" && (
        <>
          <div className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-2xl text-champagne flex items-center gap-2">
                <BedDouble className="w-5 h-5 text-gold" />
                Reception 10-Room Matrix (#101 – #110) &amp; Guest PINs
              </h2>
              <Link
                href="/rooms"
                className="text-xs text-gold hover:text-champagne underline"
              >
                + Check-In Guest via Rooms Page
              </Link>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {state.rooms.map((room) => {
                const folio = calculateRoomFolio(
                  room,
                  state.orders,
                  state.serviceRequests
                );
                return (
                  <div
                    key={room.id}
                    className={`rounded-2xl bg-obsidian/80 border p-3.5 flex flex-col justify-between gap-3 ${
                      room.status === "available"
                        ? "border-emerald-500/30"
                        : room.status === "occupied"
                        ? "border-rose-500/40"
                        : "border-amber-500/40"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-serif text-lg text-champagne font-semibold">
                          {room.number}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            room.status === "available"
                              ? "bg-emerald-500/20 text-emerald-300"
                              : room.status === "occupied"
                              ? "bg-rose-500/20 text-rose-300"
                              : "bg-amber-500/20 text-amber-300"
                          }`}
                        >
                          {room.status === "needs-cleaning" ? "Cleaning" : room.status}
                        </span>
                      </div>
                      <div className="text-xs text-white truncate mt-1">
                        {room.name}
                      </div>
                      {room.status === "occupied" ? (
                        <div className="mt-2 pt-2 border-t border-white/10 text-[11px] space-y-0.5">
                          <div className="text-slate-200 font-medium truncate">
                            {room.guestName}
                          </div>
                          <div className="text-cyan-live font-mono flex items-center gap-1">
                            <KeyRound className="w-3 h-3" /> PIN: {room.pinCode}
                          </div>
                          <div className="text-gold font-semibold">
                            Bill: {formatINR(folio.netPayable)}
                          </div>
                        </div>
                      ) : (
                        <div className="text-[11px] text-slate-400 mt-1">
                          {formatINR(room.ratePerNight)}/night
                        </div>
                      )}
                    </div>

                    <div className="flex gap-1.5">
                      {room.status === "available" && (
                        <button
                          type="button"
                          onClick={() => updateRoomStatus(room.id, "occupied")}
                          className="flex-1 py-1.5 rounded-lg bg-gold/20 hover:bg-gold text-champagne hover:text-obsidian text-[11px] font-semibold transition"
                        >
                          Quick Check-In
                        </button>
                      )}
                      {room.status === "occupied" && (
                        <button
                          type="button"
                          onClick={() => checkOutRoom(room.id)}
                          className="flex-1 py-1.5 rounded-lg bg-rose-500/20 text-rose-200 text-[11px] font-semibold hover:bg-rose-500/30"
                        >
                          Check-Out
                        </button>
                      )}
                      {room.status === "needs-cleaning" && (
                        <button
                          type="button"
                          onClick={() => updateRoomStatus(room.id, "available")}
                          className="flex-1 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 text-[11px] font-semibold flex items-center justify-center gap-1"
                        >
                          <CheckCircle2 className="w-3 h-3" /> Mark Clean
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            {/* Tables */}
            <div className="lg:col-span-6 glass-panel rounded-3xl p-5 space-y-4">
              <h2 className="font-serif text-xl text-champagne flex items-center gap-2">
                <UtensilsCrossed className="w-5 h-5 text-gold" />
                10 Fine-Dine Tables (#T01 – #T10)
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {state.tables.map((t) => (
                  <div
                    key={t.id}
                    className="rounded-xl bg-obsidian/80 border border-white/10 p-2.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-white">
                      <span>{t.label}</span>
                      <span
                        className={`w-2 h-2 rounded-full ${
                          t.status === "available"
                            ? "bg-emerald-400"
                            : t.status === "reserved"
                            ? "bg-amber-400"
                            : "bg-rose-500"
                        }`}
                      />
                    </div>
                    <select
                      value={t.status}
                      onChange={(e) =>
                        updateTableStatus(
                          t.id,
                          e.target.value as "available" | "reserved" | "occupied"
                        )
                      }
                      className="w-full rounded bg-midnight border border-white/15 px-1 py-1 text-[10px] text-slate-200"
                    >
                      <option value="available">Available</option>
                      <option value="reserved">Reserved</option>
                      <option value="occupied">Occupied</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>

            {/* Banquets & Enquiry Leads */}
            <div className="lg:col-span-6 glass-panel rounded-3xl p-5 space-y-4">
              <h2 className="font-serif text-xl text-champagne flex items-center gap-2">
                <PartyPopper className="w-5 h-5 text-gold" />
                Banquet Bookings &amp; Callback Leads
              </h2>
              <div className="space-y-2 max-h-44 overflow-y-auto">
                {state.banquetBookings.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-xl bg-obsidian/75 border border-gold/25 px-3 py-2 text-xs flex justify-between items-center"
                  >
                    <div>
                      <div className="text-white font-semibold">
                        {b.hallName} • {b.eventDate}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {b.contactName} ({b.guestCount} guests • {b.packageName})
                      </div>
                    </div>
                    <span className="text-gold font-bold shrink-0">
                      {formatINR(b.estimatedTotal)}
                    </span>
                  </div>
                ))}
                {BANQUET_HALLS.length === 0 && null}
              </div>

              <div className="pt-3 border-t border-white/10 space-y-2">
                <div className="text-xs font-semibold text-champagne flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-cyan-live" />
                  Website Callback &amp; Event Leads ({state.enquiries.length})
                </div>
                <div className="space-y-2 max-h-44 overflow-y-auto">
                  {state.enquiries.map((enq) => (
                    <div
                      key={enq.id}
                      className="rounded-xl bg-obsidian/75 border border-white/10 px-3 py-2 text-xs flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="text-white font-medium">
                          {enq.name} • {enq.enquiryType} ({enq.guests}P)
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {enq.phone} • {enq.date}
                        </div>
                      </div>
                      {enq.status === "new" ? (
                        <button
                          type="button"
                          onClick={() => markEnquiryContacted(enq.id)}
                          className="px-2.5 py-1 rounded-lg bg-cyan-live/15 text-cyan-live text-[10px] font-semibold shrink-0"
                        >
                          Mark Contacted
                        </button>
                      ) : (
                        <span className="text-emerald-400 text-[10px] font-semibold inline-flex items-center gap-1">
                          <Sparkles className="w-3 h-3" /> Contacted
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
