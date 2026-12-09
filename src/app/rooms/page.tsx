"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  CalendarCheck,
  CheckCircle2,
  Expand,
  KeyRound,
  Maximize2,
  Sparkles,
  Users,
  Wifi,
  X,
} from "lucide-react";
import SmartImage from "@/components/SmartImage";
import { useHospitality } from "@/context/HospitalityContext";
import { Room, RoomCategory } from "@/types/hospitality";
import { formatINR } from "@/utils/formatters";

type RoomFilter = "all" | RoomCategory;

function RoomCard({
  room,
  onOpenGallery,
  onOpenBookDrawer,
}: {
  room: Room;
  onOpenGallery: (room: Room) => void;
  onOpenBookDrawer: (room: Room) => void;
}) {
  const [imgIdx, setImgIdx] = useState(0);

  const statusBadge =
    room.status === "available"
      ? {
          label: "Available",
          classes: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
        }
      : room.status === "occupied"
      ? {
          label: "Occupied",
          classes: "bg-rose-500/20 text-rose-300 border-rose-500/40",
        }
      : {
          label: "Needs Cleaning",
          classes: "bg-amber-500/20 text-amber-300 border-amber-500/40",
        };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="glass-panel rounded-3xl overflow-hidden flex flex-col justify-between group"
    >
      <div>
        {/* 3-Photo Mini-Carousel */}
        <div className="relative h-60 overflow-hidden bg-obsidian">
          <SmartImage
            src={room.images[imgIdx]}
            alt={`${room.number} ${room.name}`}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-obsidian/30" />

          {/* Room Number & Status */}
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
            <span className="px-3 py-1 rounded-full bg-obsidian/85 border border-gold/40 text-xs font-bold text-champagne">
              Room {room.number}
            </span>
            <span
              className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border backdrop-blur-md ${statusBadge.classes}`}
            >
              {statusBadge.label}
            </span>
          </div>

          {/* Mini-Carousel Prev/Next */}
          <button
            type="button"
            onClick={() =>
              setImgIdx((i) => (i - 1 + room.images.length) % room.images.length)
            }
            aria-label="Previous photo"
            className="absolute left-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-obsidian/70 text-white hover:bg-gold hover:text-obsidian transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setImgIdx((i) => (i + 1) % room.images.length)}
            aria-label="Next photo"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-obsidian/70 text-white hover:bg-gold hover:text-obsidian transition"
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          {/* Dots + View Gallery */}
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
            <div className="flex gap-1.5">
              {room.images.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setImgIdx(idx)}
                  aria-label={`Photo ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === imgIdx ? "w-5 bg-gold" : "w-1.5 bg-white/40"
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => onOpenGallery(room)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full glass-hud text-[11px] text-champagne hover:border-gold transition"
            >
              <Expand className="w-3 h-3" />
              View Room Gallery
            </button>
          </div>
        </div>

        {/* Room Info */}
        <div className="p-5 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-gold font-semibold">
                {room.categoryLabel}
              </div>
              <h3 className="font-serif text-xl text-ivory mt-0.5">
                {room.name}
              </h3>
            </div>
            <div className="text-right shrink-0">
              <div className="font-serif text-xl text-gold font-semibold">
                {formatINR(room.ratePerNight)}
              </div>
              <div className="text-[10px] text-slate-400">per night + GST</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1">
              <Maximize2 className="w-3.5 h-3.5 text-gold" />
              {room.sizeSqFt} sq.ft
            </span>
            <span className="inline-flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-gold" />
              Up to {room.maxGuests} Guests
            </span>
            <span className="inline-flex items-center gap-1">
              <Wifi className="w-3.5 h-3.5 text-cyan-live" />
              Wi-Fi 6
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {room.amenities.map((a) => (
              <span
                key={a}
                className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] text-slate-300"
              >
                {a}
              </span>
            ))}
          </div>

          {room.status === "occupied" && room.guestName && (
            <div className="rounded-xl bg-rose-500/10 border border-rose-500/25 px-3 py-2 text-[11px] text-rose-200 flex items-center justify-between">
              <span>Current Guest: <strong>{room.guestName}</strong></span>
              <span className="font-mono text-champagne">PIN: {room.pinCode}</span>
            </div>
          )}
        </div>
      </div>

      {/* Action Footer */}
      <div className="p-5 pt-0 flex gap-2.5">
        {room.status === "available" ? (
          <button
            type="button"
            onClick={() => onOpenBookDrawer(room)}
            className="flex-1 py-3 rounded-xl bg-gold-gradient text-obsidian font-semibold text-xs shadow-gold-glow hover:brightness-110 flex items-center justify-center gap-2 transition"
          >
            <CalendarCheck className="w-4 h-4" />
            Book Room {room.number}
          </button>
        ) : room.status === "occupied" ? (
          <Link
            href="/stay"
            className="flex-1 py-3 rounded-xl bg-cyan-live/15 border border-cyan-live/40 text-cyan-live font-semibold text-xs flex items-center justify-center gap-2 hover:bg-cyan-live/25 transition"
          >
            <KeyRound className="w-4 h-4" />
            Open Digital Stay Key
          </Link>
        ) : (
          <button
            type="button"
            disabled
            className="flex-1 py-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-medium cursor-not-allowed"
          >
            Housekeeping In Progress
          </button>
        )}
      </div>
    </motion.div>
  );
}

export default function RoomsPage() {
  const { state, bookOrCheckInRoom } = useHospitality();
  const [filter, setFilter] = useState<RoomFilter>("all");
  const [galleryRoom, setGalleryRoom] = useState<Room | null>(null);
  const [galleryIdx, setGalleryIdx] = useState(0);

  const [bookingRoom, setBookingRoom] = useState<Room | null>(null);
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("+91 ");
  const [checkInDate, setCheckInDate] = useState("2026-12-09");
  const [checkOutDate, setCheckOutDate] = useState("2026-12-11");
  const [guestsCount, setGuestsCount] = useState(2);
  const [issuedKey, setIssuedKey] = useState<{
    roomNumber: string;
    pinCode: string;
    stayPassCode: string;
    guestName: string;
  } | null>(null);

  const filteredRooms = useMemo(() => {
    if (filter === "all") return state.rooms;
    return state.rooms.filter((r) => r.category === filter);
  }, [state.rooms, filter]);

  const nights = useMemo(() => {
    const s = new Date(checkInDate).getTime();
    const e = new Date(checkOutDate).getTime();
    if (isNaN(s) || isNaN(e) || e <= s) return 1;
    return Math.min(14, Math.max(1, Math.round((e - s) / 86400000)));
  }, [checkInDate, checkOutDate]);

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingRoom) return;
    const finalName = guestName.trim() || "Rohan & Anjali Kapoor";
    const { pinCode, stayPassCode } = bookOrCheckInRoom({
      roomId: bookingRoom.id,
      guestName: finalName,
      guestPhone: guestPhone.trim() || "+91 98290 12345",
      checkInDate,
      checkOutDate,
      nights,
      guestsCount,
    });
    setIssuedKey({
      roomNumber: bookingRoom.number,
      pinCode,
      stayPassCode,
      guestName: finalName,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-gold font-semibold">
            <BedDouble className="w-3.5 h-3.5" />
            Palatial Accommodations (#101 – #110)
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl text-ivory">
            Rooms, Couple Suites &amp; Heritage Villas
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl">
            Every suite displays real-time occupancy, a 3-photo preview carousel, and direct booking that issues your 4-digit Digital Room PIN immediately.
          </p>
        </div>

        <Link
          href="/stay"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full glass-panel text-champagne hover:border-gold text-xs font-semibold self-start"
        >
          <KeyRound className="w-4 h-4 text-gold" />
          Already Checked In? Unlock Digital Stay
        </Link>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-2.5">
        {(
          [
            { id: "all", label: "All Rooms (10)" },
            { id: "deluxe", label: "Deluxe Rooms (#101–#104)" },
            { id: "royal-suite", label: "Royal Couple Suites (#105–#108)" },
            { id: "family-villa", label: "Family Heritage Villas (#109–#110)" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-4 py-2 rounded-full text-xs font-medium transition ${
              filter === tab.id
                ? "bg-gold-gradient text-obsidian font-semibold shadow-gold-glow"
                : "glass-panel text-slate-300 hover:border-gold/50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Rooms Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredRooms.map((room) => (
          <RoomCard
            key={room.id}
            room={room}
            onOpenGallery={(r) => {
              setGalleryRoom(r);
              setGalleryIdx(0);
            }}
            onOpenBookDrawer={(r) => {
              setBookingRoom(r);
              setGuestsCount(Math.min(2, r.maxGuests));
              setIssuedKey(null);
            }}
          />
        ))}
      </div>

      {/* Fullscreen Room Gallery Modal */}
      <AnimatePresence>
        {galleryRoom && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-obsidian/95 backdrop-blur-xl flex flex-col justify-between p-4 sm:p-8"
          >
            <div className="flex items-center justify-between max-w-6xl mx-auto w-full">
              <div>
                <div className="text-xs uppercase tracking-widest text-gold font-semibold">
                  {galleryRoom.number} • {galleryRoom.categoryLabel}
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl text-ivory">
                  {galleryRoom.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setGalleryRoom(null)}
                className="p-2.5 rounded-full glass-panel text-ivory hover:border-gold"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative max-w-5xl mx-auto w-full aspect-[16/9] rounded-3xl overflow-hidden border border-gold/30 shadow-gold-glow my-4">
              <SmartImage
                src={galleryRoom.images[galleryIdx]}
                alt={galleryRoom.name}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() =>
                  setGalleryIdx(
                    (i) =>
                      (i - 1 + galleryRoom.images.length) %
                      galleryRoom.images.length
                  )
                }
                className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full glass-hud text-white hover:border-gold"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setGalleryIdx((i) => (i + 1) % galleryRoom.images.length)
                }
                className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full glass-hud text-white hover:border-gold"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center justify-center gap-3">
              {galleryRoom.images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setGalleryIdx(i)}
                  className={`w-24 h-14 rounded-xl overflow-hidden border-2 transition ${
                    i === galleryIdx ? "border-gold scale-105" : "border-white/15 opacity-60"
                  }`}
                >
                  <SmartImage src={img} alt="thumb" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Direct Room Booking & Instant Check-In Drawer */}
      <AnimatePresence>
        {bookingRoom && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-obsidian/80 backdrop-blur-md flex justify-end"
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 280, damping: 28 }}
              className="w-full max-w-lg bg-midnight border-l border-gold/30 p-6 sm:p-8 overflow-y-auto flex flex-col justify-between"
            >
              <div className="space-y-6">
                <div className="flex items-start justify-between border-b border-white/10 pb-4">
                  <div>
                    <div className="text-xs uppercase tracking-widest text-gold font-semibold">
                      Direct Reservation • {bookingRoom.number}
                    </div>
                    <h2 className="font-serif text-2xl text-ivory mt-0.5">
                      {bookingRoom.name}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBookingRoom(null)}
                    className="p-2 rounded-full border border-white/10 text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {issuedKey ? (
                  <div className="space-y-5">
                    <div className="rounded-3xl bg-gradient-to-br from-gold/25 via-obsidian to-midnight border border-gold/60 p-6 text-center shadow-gold-glow space-y-3">
                      <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                      <div className="text-xs uppercase tracking-[0.22em] text-champagne font-semibold">
                        Digital Room Key Issued • {issuedKey.roomNumber}
                      </div>
                      <div className="text-sm text-slate-300">
                        Welcome, <strong className="text-white">{issuedKey.guestName}</strong>! Use your 4-Digit Guest PIN to unlock the Digital Butler Portal:
                      </div>
                      <div className="inline-block px-6 py-3 rounded-2xl bg-obsidian border border-gold/50 font-mono text-3xl font-bold tracking-[0.3em] text-gold">
                        {issuedKey.pinCode}
                      </div>
                      <div className="text-[11px] text-cyan-live font-mono">
                        Stay Pass: {issuedKey.stayPassCode}
                      </div>
                    </div>

                    <Link
                      href="/stay"
                      className="w-full py-3.5 rounded-xl bg-gold-gradient text-obsidian font-semibold text-xs flex items-center justify-center gap-2 shadow-gold-glow"
                    >
                      <KeyRound className="w-4 h-4" />
                      Launch Digital Stay Key Portal
                    </Link>
                  </div>
                ) : (
                  <form onSubmit={handleConfirmBooking} className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-slate-300 mb-1">
                          Check-In Date
                        </label>
                        <input
                          type="date"
                          value={checkInDate}
                          onChange={(e) => setCheckInDate(e.target.value)}
                          className="w-full rounded-xl bg-obsidian border border-gold/25 px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-300 mb-1">
                          Check-Out Date
                        </label>
                        <input
                          type="date"
                          value={checkOutDate}
                          onChange={(e) => setCheckOutDate(e.target.value)}
                          className="w-full rounded-xl bg-obsidian border border-gold/25 px-3 py-2 text-xs text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs text-slate-300 mb-1">
                        Guest Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="e.g. Rohan & Anjali Kapoor"
                        className="w-full rounded-xl bg-obsidian border border-gold/25 px-3.5 py-2.5 text-sm text-white"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-slate-300 mb-1">
                          WhatsApp / Phone
                        </label>
                        <input
                          type="text"
                          required
                          value={guestPhone}
                          onChange={(e) => setGuestPhone(e.target.value)}
                          className="w-full rounded-xl bg-obsidian border border-gold/25 px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-300 mb-1">
                          Guests (Max {bookingRoom.maxGuests})
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={bookingRoom.maxGuests}
                          value={guestsCount}
                          onChange={(e) => setGuestsCount(Number(e.target.value))}
                          className="w-full rounded-xl bg-obsidian border border-gold/25 px-3 py-2 text-xs text-white"
                        />
                      </div>
                    </div>

                    <div className="rounded-2xl bg-obsidian/80 border border-gold/20 p-4 space-y-1.5 text-xs">
                      <div className="flex justify-between text-slate-300">
                        <span>
                          {formatINR(bookingRoom.ratePerNight)} × {nights} night(s)
                        </span>
                        <span>{formatINR(bookingRoom.ratePerNight * nights)}</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>12% GST</span>
                        <span>
                          {formatINR(bookingRoom.ratePerNight * nights * 0.12)}
                        </span>
                      </div>
                      <div className="flex justify-between text-base font-bold text-gold pt-2 border-t border-white/10">
                        <span>Stay Total</span>
                        <span>
                          {formatINR(bookingRoom.ratePerNight * nights * 1.12)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 rounded-xl bg-gold-gradient text-obsidian font-semibold text-xs shadow-gold-glow flex items-center justify-center gap-2"
                    >
                      <Sparkles className="w-4 h-4" />
                      Confirm Check-In &amp; Generate 4-Digit Room PIN
                    </button>
                  </form>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
