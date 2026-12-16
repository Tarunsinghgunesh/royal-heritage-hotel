"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BedDouble,
  CheckCircle2,
  Maximize2,
  ShieldCheck,
  Sparkles,
  Wifi,
  X,
} from "lucide-react";
import SmartImage from "@/components/SmartImage";
import { useTapServe } from "@/context/TapServeContext";
import { DirectRoomBooking } from "@/types/tapserve";
import { formatINR } from "@/utils/formatters";
import { playLuxuryChime } from "@/utils/tapServeAudio";

interface LuxuryRoomCardData {
  id: string;
  name: string;
  bookingType: DirectRoomBooking["roomType"];
  roomCode: string;
  sqft: string;
  rate: number;
  otaRate: number;
  image: string;
  badge: string;
  amenities: string[];
  description: string;
}

const LUXURY_ROOMS: LuxuryRoomCardData[] = [
  {
    id: "jharokha",
    name: "Jharokha@Rani Mahal",
    bookingType: "Jharokha@Rani Mahal",
    roomCode: "R101",
    sqft: "540 sq.ft",
    rate: 22500,
    otaRate: 28800,
    image: "/images/royal_suite_1796797406971.jpg",
    badge: "Signature Suite",
    amenities: ["Canopy King Bed", "Marble Bath", "Private Jharokha"],
    description:
      "Carved sandstone arches, four-poster teak canopy, sunken marble soaking bath, and 24x7 TapServe dining.",
  },
  {
    id: "king-garden",
    name: "King Garden View",
    bookingType: "Heritage Deluxe Suite",
    roomCode: "R108",
    sqft: "410 sq.ft",
    rate: 14500,
    otaRate: 18600,
    image: "/images/deluxe_room_1796797392810.jpg",
    badge: "Garden Wing",
    amenities: ["King Bed", "Lawn Terrace", "High-Speed Wi-Fi"],
    description:
      "Sunlit heritage suite opening directly onto Bharatpur's manicured palace garden with courtyard breakfast.",
  },
  {
    id: "double-heritage",
    name: "Double Heritage Suite",
    bookingType: "Family Courtyard Villa",
    roomCode: "R115",
    sqft: "620 sq.ft",
    rate: 16500,
    otaRate: 21200,
    image: "/images/family_villa_1796797421387.jpg",
    badge: "Family Villa",
    amenities: ["Twin King Wing", "Private Lounge", "Room QR Butler"],
    description:
      "Spacious dual-bed courtyard wing tailored for families visiting Keoladeo National Park & palace weddings.",
  },
];

export default function RoomsShowcaseSection() {
  const { createBooking, soundEnabled } = useTapServe();
  const [modalRoom, setModalRoom] = useState<LuxuryRoomCardData | null>(null);
  const [guestName, setGuestName] = useState("");
  const [guestMobile, setGuestMobile] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [checkIn, setCheckIn] = useState("2026-12-20");
  const [checkOut, setCheckOut] = useState("2026-12-22");
  const [guestsCount, setGuestsCount] = useState(2);
  const [confirmedId, setConfirmedId] = useState<string | null>(null);

  const nights = Math.max(
    1,
    Math.round(
      (new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000
    ) || 1
  );

  const handleBookDirect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalRoom) return;
    const estTotal = modalRoom.rate * nights;
    const bk = createBooking({
      guestName: guestName.trim() || "Heritage Guest",
      guestMobile: guestMobile.trim() || "9829045108",
      guestEmail: guestEmail.trim() || "guest@grandbarso.in",
      roomType: modalRoom.bookingType,
      roomCode: modalRoom.roomCode,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      guests: guestsCount,
      estimatedAmount: estTotal,
      notes: `Direct Room Website Booking • ${modalRoom.name} (${nights} nights)`,
    });
    playLuxuryChime("success", soundEnabled);
    setConfirmedId(bk.id);
  };

  return (
    <section id="rooms-showcase" className="bg-white scroll-mt-16">
      <div className="py-16 px-4 sm:px-6 max-w-7xl mx-auto space-y-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4"
        >
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF1F2] border border-[#FECDD3] text-xs font-semibold text-[#BE123C]">
              <BedDouble className="w-3.5 h-3.5 text-[#E11D48]" />
              0% OTA Commission • Direct Savings
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#111827]">
              Luxury Heritage Suites &amp; Direct Booking
            </h2>
            <p className="text-sm text-[#475569] max-w-2xl">
              Reserve directly with our palace desk—no middlemen, instant Manager
              confirmation, and transparent nightly tariffs.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] text-xs font-semibold text-[#BE123C] self-start">
            <ShieldCheck className="w-4 h-4 text-[#E11D48]" />
            Save ~22% vs Booking.com &amp; MMT
          </div>
        </motion.div>

        {/* Clean 3-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {LUXURY_ROOMS.map((room, index) => (
            <motion.div
              key={room.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.08 }}
              className="rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md transition"
            >
              <div>
                <div className="h-56 relative overflow-hidden bg-[#FFE4E6]">
                  <SmartImage
                    src={room.image}
                    alt={room.name}
                    fallbackSrc="/images/royal_suite_1796797406971.jpg"
                    className="w-full h-full object-cover hover:scale-105 transition duration-500"
                  />
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 border border-[#FECDD3] text-[11px] font-bold text-[#BE123C]">
                    {room.badge}
                  </span>
                  <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#E11D48] text-white text-[11px] font-semibold inline-flex items-center gap-1">
                    <Maximize2 className="w-3 h-3" /> {room.sqft}
                  </span>
                </div>

                <div className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-serif text-2xl font-bold text-[#111827]">
                      {room.name}
                    </h3>
                  </div>

                  <p className="text-xs text-[#475569] leading-relaxed">
                    {room.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {room.amenities.map((am) => (
                      <span
                        key={am}
                        className="px-2.5 py-1 rounded-full bg-white border border-[#FECDD3] text-[11px] font-medium text-[#475569] inline-flex items-center gap-1"
                      >
                        <Wifi className="w-3 h-3 text-[#E11D48]" />
                        {am}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-5 pt-3 border-t border-[#FECDD3] bg-white/70 space-y-3">
                <div className="flex items-end justify-between gap-2">
                  <div>
                    <div className="text-[11px] text-[#475569] font-medium">
                      Direct Nightly Tariff (0% OTA Fee)
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="font-serif text-2xl font-bold text-[#E11D48]">
                        {formatINR(room.rate)}
                      </span>
                      <span className="text-xs line-through text-slate-400">
                        {formatINR(room.otaRate)}
                      </span>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                    {room.roomCode}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setModalRoom(room);
                    setConfirmedId(null);
                  }}
                  className="w-full py-3 rounded-2xl bg-[#E11D48] hover:bg-[#BE123C] text-white font-semibold text-xs shadow-sm transition"
                >
                  Book Room Direct
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Direct Room Booking Modal */}
      <AnimatePresence>
        {modalRoom && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-[#FECDD3] w-full max-w-lg rounded-2xl p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#FECDD3] pb-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#E11D48]">
                    Zero-OTA Direct Reservation
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-[#111827]">
                    {modalRoom.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setModalRoom(null)}
                  className="p-2 rounded-full bg-[#FFF1F2] border border-[#FECDD3] text-[#E11D48] hover:bg-[#FFE4E6]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {confirmedId ? (
                <div className="rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] p-5 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-[#E11D48] mx-auto" />
                  <h4 className="font-serif text-xl font-bold text-[#111827]">
                    Booking Synced Live! ({confirmedId})
                  </h4>
                  <p className="text-xs text-[#475569]">
                    Your request for <strong>{modalRoom.name}</strong> ({nights}{" "}
                    night{nights > 1 ? "s" : ""} •{" "}
                    {formatINR(modalRoom.rate * nights)}) has been dispatched to
                    the Manager Panel.
                  </p>
                  <button
                    type="button"
                    onClick={() => setModalRoom(null)}
                    className="px-6 py-2.5 rounded-2xl bg-[#E11D48] hover:bg-[#BE123C] text-white text-xs font-semibold"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleBookDirect} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="Guest Full Name"
                      className="rounded-xl bg-[#FFF7F8] border border-[#FECDD3] px-3.5 py-2.5 text-xs text-[#111827] focus:border-[#E11D48] focus:outline-none"
                    />
                    <input
                      type="tel"
                      required
                      value={guestMobile}
                      onChange={(e) => setGuestMobile(e.target.value)}
                      placeholder="Mobile Number"
                      className="rounded-xl bg-[#FFF7F8] border border-[#FECDD3] px-3.5 py-2.5 text-xs text-[#111827] focus:border-[#E11D48] focus:outline-none"
                    />
                  </div>
                  <input
                    type="email"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="Email Address (for PDF Confirmation)"
                    className="w-full rounded-xl bg-[#FFF7F8] border border-[#FECDD3] px-3.5 py-2.5 text-xs text-[#111827] focus:border-[#E11D48] focus:outline-none"
                  />
                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-medium text-[#475569] mb-1">
                        Check-In
                      </label>
                      <input
                        type="date"
                        value={checkIn}
                        onChange={(e) => setCheckIn(e.target.value)}
                        className="w-full rounded-xl bg-[#FFF7F8] border border-[#FECDD3] px-2.5 py-2 text-xs text-[#111827]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#475569] mb-1">
                        Check-Out
                      </label>
                      <input
                        type="date"
                        value={checkOut}
                        onChange={(e) => setCheckOut(e.target.value)}
                        className="w-full rounded-xl bg-[#FFF7F8] border border-[#FECDD3] px-2.5 py-2 text-xs text-[#111827]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#475569] mb-1">
                        Guests
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={6}
                        value={guestsCount}
                        onChange={(e) => setGuestsCount(Number(e.target.value))}
                        className="w-full rounded-xl bg-[#FFF7F8] border border-[#FECDD3] px-2.5 py-2 text-xs text-[#111827]"
                      />
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] p-3.5 flex items-center justify-between text-xs">
                    <span className="text-[#475569] font-medium">
                      {nights} Night{nights > 1 ? "s" : ""} ×{" "}
                      {formatINR(modalRoom.rate)}
                    </span>
                    <span className="font-serif text-xl font-bold text-[#E11D48]">
                      {formatINR(modalRoom.rate * nights)}
                    </span>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-2xl bg-[#E11D48] hover:bg-[#BE123C] text-white font-semibold text-xs shadow-sm transition inline-flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    Confirm Direct Booking
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
