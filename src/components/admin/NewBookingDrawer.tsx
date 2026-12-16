"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BedDouble, Calendar, CheckCircle2, Users, X } from "lucide-react";
import { useTapServe } from "@/context/TapServeContext";
import { ROOM_CODES } from "@/data/tapserveSeed";
import { DirectRoomBooking } from "@/types/tapserve";
import { formatINR } from "@/utils/formatters";
import { playLuxuryChime } from "@/utils/tapServeAudio";

const RATE_MAP: Record<DirectRoomBooking["roomType"], number> = {
  "Jharokha@Rani Mahal": 22500,
  "Heritage Deluxe Suite": 12500,
  "Family Courtyard Villa": 36000,
  "Royal Darbar Banquet / Lawn": 250000,
};

export default function NewBookingDrawer({
  open,
  onClose,
  defaultRoomType = "Jharokha@Rani Mahal",
}: {
  open: boolean;
  onClose: () => void;
  defaultRoomType?: DirectRoomBooking["roomType"];
}) {
  const { createBooking, soundEnabled } = useTapServe();

  const [roomType, setRoomType] =
    useState<DirectRoomBooking["roomType"]>(defaultRoomType);
  const [roomCode, setRoomCode] = useState("R104");
  const [checkInDate, setCheckInDate] = useState("2026-12-22");
  const [checkOutDate, setCheckOutDate] = useState("2026-12-25");
  const [guests, setGuests] = useState(2);
  const [guestName, setGuestName] = useState("");
  const [guestMobile, setGuestMobile] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [createdId, setCreatedId] = useState<string | null>(null);

  const nights = useMemo(() => {
    const diff =
      new Date(checkOutDate).getTime() - new Date(checkInDate).getTime();
    return Math.max(1, Math.round(diff / 86400000) || 1);
  }, [checkInDate, checkOutDate]);

  const nightlyRate = RATE_MAP[roomType];
  const baseTotal =
    roomType === "Royal Darbar Banquet / Lawn"
      ? nightlyRate
      : nightlyRate * nights;
  const gstTax = Math.round(baseTotal * 0.12);
  const grandTotal = baseTotal + gstTax;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !guestMobile.trim()) return;
    const bk = createBooking({
      guestName: guestName.trim(),
      guestMobile: guestMobile.trim(),
      guestEmail: guestEmail.trim() || "guest@grandbarso.in",
      roomType,
      roomCode,
      checkInDate,
      checkOutDate,
      guests,
      estimatedAmount: grandTotal,
      notes: notes.trim() || undefined,
    });
    playLuxuryChime("success", soundEnabled);
    setCreatedId(bk.id);
    setTimeout(() => {
      setCreatedId(null);
      setGuestName("");
      setGuestMobile("");
      setGuestEmail("");
      setNotes("");
      onClose();
    }, 1100);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end"
        >
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 280, damping: 30 }}
            className="w-full max-w-lg h-full bg-[#161922] border-l border-[#242936] text-white p-6 overflow-y-auto flex flex-col justify-between gap-6"
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-[#242936] pb-4">
                <div>
                  <div className="text-[11px] uppercase tracking-widest text-[#F59E0B] font-semibold">
                    Aurelia Reservation Desk
                  </div>
                  <h2 className="font-serif text-2xl font-bold text-white">
                    New Direct Reservation
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 rounded-xl bg-[#0B0D12] border border-[#242936] text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {createdId && (
                <div className="rounded-xl bg-[#10B981]/15 border border-[#10B981]/40 p-3 text-xs text-[#10B981] flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  Booking {createdId} synced live to Supabase &amp; Manager Queue!
                </div>
              )}

              <form id="admin-new-booking" onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] text-slate-400 flex items-center gap-1 mb-1">
                      <BedDouble className="w-3.5 h-3.5 text-[#F59E0B]" /> Suite / Venue
                    </label>
                    <select
                      value={roomType}
                      onChange={(e) =>
                        setRoomType(
                          e.target.value as DirectRoomBooking["roomType"]
                        )
                      }
                      className="w-full rounded-xl bg-[#0B0D12] border border-[#242936] px-3 py-2.5 text-xs text-white"
                    >
                      <option value="Jharokha@Rani Mahal">
                        Jharokha@Rani Mahal (₹22,500)
                      </option>
                      <option value="Heritage Deluxe Suite">
                        Heritage Deluxe Suite (₹12,500)
                      </option>
                      <option value="Family Courtyard Villa">
                        Family Courtyard Villa (₹36,000)
                      </option>
                      <option value="Royal Darbar Banquet / Lawn">
                        Wedding Lawn (₹2,50,000)
                      </option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400 mb-1 block">
                      Assign Unit Code
                    </label>
                    <select
                      value={roomCode}
                      onChange={(e) => setRoomCode(e.target.value)}
                      className="w-full rounded-xl bg-[#0B0D12] border border-[#242936] px-3 py-2.5 text-xs text-white"
                    >
                      {ROOM_CODES.slice(0, 12).map((rc) => (
                        <option key={rc} value={rc}>
                          {rc}
                        </option>
                      ))}
                      <option value="LAWN-1000">LAWN-1000</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] text-slate-400 flex items-center gap-1 mb-1">
                      <Calendar className="w-3.5 h-3.5 text-[#F59E0B]" /> Check-In
                    </label>
                    <input
                      type="date"
                      value={checkInDate}
                      onChange={(e) => setCheckInDate(e.target.value)}
                      className="w-full rounded-xl bg-[#0B0D12] border border-[#242936] px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400 flex items-center gap-1 mb-1">
                      <Calendar className="w-3.5 h-3.5 text-[#F59E0B]" /> Check-Out
                    </label>
                    <input
                      type="date"
                      value={checkOutDate}
                      onChange={(e) => setCheckOutDate(e.target.value)}
                      className="w-full rounded-xl bg-[#0B0D12] border border-[#242936] px-3 py-2 text-xs text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] text-slate-400 flex items-center gap-1 mb-1">
                      <Users className="w-3.5 h-3.5 text-[#F59E0B]" /> Guests
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={1000}
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                      className="w-full rounded-xl bg-[#0B0D12] border border-[#242936] px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400 mb-1 block">
                      Mobile Number *
                    </label>
                    <input
                      type="text"
                      required
                      value={guestMobile}
                      onChange={(e) => setGuestMobile(e.target.value)}
                      placeholder="+91 98..."
                      className="w-full rounded-xl bg-[#0B0D12] border border-[#242936] px-3 py-2 text-xs text-white"
                    />
                  </div>
                </div>

                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Guest Full Name *"
                  className="w-full rounded-xl bg-[#0B0D12] border border-[#242936] px-3 py-2.5 text-xs text-white"
                />

                <input
                  type="email"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="Email Address"
                  className="w-full rounded-xl bg-[#0B0D12] border border-[#242936] px-3 py-2.5 text-xs text-white"
                />

                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="VIP Arrival Note (airport cab, cake, jharokha decor...)"
                  className="w-full rounded-xl bg-[#0B0D12] border border-[#242936] px-3 py-2 text-xs text-white"
                />

                {/* Live Calculation Summary */}
                <div className="rounded-2xl bg-[#0B0D12] border border-[#242936] p-4 space-y-2 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>
                      Tariff ({roomType === "Royal Darbar Banquet / Lawn" ? "Venue Package" : `${nights} Night(s) × ${formatINR(nightlyRate)}`})
                    </span>
                    <span className="text-white font-semibold">{formatINR(baseTotal)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>GST (12% Luxury Tariff)</span>
                    <span className="text-white">{formatINR(gstTax)}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-[#F59E0B] pt-2 border-t border-[#242936]">
                    <span>Net Booking Quote</span>
                    <span>{formatINR(grandTotal)}</span>
                  </div>
                </div>
              </form>
            </div>

            <button
              type="submit"
              form="admin-new-booking"
              className="w-full py-3.5 rounded-xl bg-gold-gradient text-[#0B0D12] font-bold text-xs shadow-amber-glow hover:brightness-110 transition"
            >
              Confirm Booking &amp; Sync Live
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
