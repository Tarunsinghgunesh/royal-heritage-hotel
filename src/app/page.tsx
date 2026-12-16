"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BedDouble,
  CalendarCheck,
  CheckCircle2,
  Compass,
  PartyPopper,
  Star,
  Users,
} from "lucide-react";
import RotatingDishHero from "@/components/customer/RotatingDishHero";
import TableBuilderSection from "@/components/customer/TableBuilderSection";
import MenuFlipBook from "@/components/customer/MenuFlipBook";
import Property3DExplorer from "@/components/Property3DExplorer";
import SmartImage from "@/components/SmartImage";
import { useTapServe } from "@/context/TapServeContext";
import { ROOM_SHOWCASE_IMAGES } from "@/data/tapserveSeed";
import { DirectRoomBooking } from "@/types/tapserve";
import { formatINR } from "@/utils/formatters";
import { playLuxuryChime } from "@/utils/tapServeAudio";

const TIME_SLOTS = [
  "01:00 PM (Lunch)",
  "07:30 PM (Sunset Courtyard)",
  "09:00 PM (Candlelight)",
];

export default function HomePage() {
  const { state, createBooking, soundEnabled } = useTapServe();
  const hotel = state.hotelSettings;

  // Interactive Table & Room Quick Booking Card state
  const [quickBookType, setQuickBookType] = useState<"table" | "room" | "lawn">(
    "table"
  );
  const [quickDate, setQuickDate] = useState("2026-12-20");
  const [quickTimeSlot, setQuickTimeSlot] = useState(TIME_SLOTS[1]);
  const [quickGuests, setQuickGuests] = useState(4);
  const [quickRoomType, setQuickRoomType] =
    useState<DirectRoomBooking["roomType"]>("Jharokha@Rani Mahal");
  const [quickName, setQuickName] = useState("");
  const [quickMobile, setQuickMobile] = useState("");
  const [quickSuccessId, setQuickSuccessId] = useState<string | null>(null);

  const handleQuickBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const estAmount =
      quickBookType === "table"
        ? quickGuests * 850
        : quickBookType === "lawn"
        ? 250000 + quickGuests * 2450
        : quickRoomType === "Jharokha@Rani Mahal"
        ? 22500
        : quickRoomType === "Family Courtyard Villa"
        ? 36000
        : 12500;

    const bk = createBooking({
      guestName: quickName.trim() || "Heritage Guest",
      guestMobile: quickMobile.trim() || "9829012345",
      guestEmail: "guest@grandbarso.in",
      roomType:
        quickBookType === "lawn"
          ? "Royal Darbar Banquet / Lawn"
          : quickRoomType,
      roomCode:
        quickBookType === "table"
          ? `T-${quickGuests}P`
          : quickBookType === "lawn"
          ? "650 Seating / 1000 Floating"
          : "R101",
      checkInDate: quickDate,
      checkOutDate: quickDate,
      guests: quickGuests,
      estimatedAmount: estAmount,
      notes:
        quickBookType === "table"
          ? `Table Reservation • ${quickTimeSlot}`
          : quickBookType === "lawn"
          ? `Wedding Lawn Inquiry • ${quickGuests} guests`
          : "Direct Suite Booking",
    });
    playLuxuryChime("success", soundEnabled);
    setQuickSuccessId(bk.id);
    setQuickName("");
    setQuickMobile("");
  };

  return (
    <div className="wok-paper space-y-20 pb-20">
      {/* 1. Splash & Rotating 360° Signature Dish Hero */}
      <RotatingDishHero />

      {/* 2. "SET YOUR OWN TABLE" Interactive Visual Platter Builder */}
      <TableBuilderSection />

      {/* 3. ORGANISED FULL MENU — 3D INTERACTIVE FLIP-BOOK ("OPEN THE BOOK") */}
      <MenuFlipBook />

      {/* 4. 3D/360° Real Photo Property Explorer + Instant Table & Room Booking Card */}
      <section
        id="property-3d"
        className="max-w-[1400px] mx-auto px-4 sm:px-6 space-y-8 scroll-mt-24"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#9E1B32] font-bold mb-1.5">
              <Compass className="w-3.5 h-3.5" />
              360° Interactive Spatial Tour
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#111827]">
              Courtyard Dining, Jharokha Suites &amp; Wedding Lawn
            </h2>
            <p className="text-xs sm:text-sm text-[#475569] mt-1">
              Drag to inspect tables, rooms, pool, and our {hotel.lawnCapacity}{" "}
              Wedding Lawn—or reserve instantly below.
            </p>
          </div>
          <Link
            href="/customer?table=T1"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#9E1B32] hover:bg-[#E11D48] text-white font-semibold text-xs shadow-crimson-glow self-start transition"
          >
            Order Direct &amp; Pay UPI <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <Property3DExplorer />

        {/* Interactive Table & Room Quick Reservation Card */}
        <div className="wok-card rounded-3xl p-6 sm:p-8 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#9E1B32]/10 border border-[#9E1B32]/25 text-[#9E1B32] text-[11px] font-bold uppercase tracking-wider">
              <CalendarCheck className="w-3.5 h-3.5" /> Zero-Commission Reservation
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#111827]">
              Instant Table, Suite &amp; Wedding Reservation
            </h3>
            <p className="text-xs text-[#475569] leading-relaxed">
              Lock a courtyard table, book <strong>Jharokha@Rani Mahal</strong>, or request our{" "}
              <strong>{hotel.lawnCapacity}</strong> lawn—synced live to Reception.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {(
                [
                  { id: "table", label: "Courtyard Table", icon: Users },
                  { id: "room", label: "Heritage Suite", icon: BedDouble },
                  { id: "lawn", label: "Wedding Lawn", icon: PartyPopper },
                ] as const
              ).map((m) => {
                const Icon = m.icon;
                const active = quickBookType === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setQuickBookType(m.id);
                      setQuickGuests(m.id === "lawn" ? 650 : m.id === "room" ? 2 : 4);
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition ${
                      active
                        ? "bg-[#9E1B32] border-[#9E1B32] text-white"
                        : "bg-[#FAF6EE] border-[#C6A65A]/50 text-[#111827]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>

          <form
            onSubmit={handleQuickBooking}
            className="lg:col-span-7 bg-[#FAF6EE] border border-[#C6A65A]/55 rounded-2xl p-5 space-y-3"
          >
            {quickSuccessId && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-300 px-3.5 py-2.5 text-xs text-emerald-800 font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Confirmed ({quickSuccessId})! Synced live to Reception Manager.
              </div>
            )}

            <div className="grid sm:grid-cols-3 gap-2.5">
              <input
                type="date"
                value={quickDate}
                onChange={(e) => setQuickDate(e.target.value)}
                className="rounded-xl bg-white border border-[#C6A65A]/50 px-3 py-2 text-xs text-[#111827]"
              />
              {quickBookType === "table" ? (
                <select
                  value={quickTimeSlot}
                  onChange={(e) => setQuickTimeSlot(e.target.value)}
                  className="rounded-xl bg-white border border-[#C6A65A]/50 px-3 py-2 text-xs text-[#111827]"
                >
                  {TIME_SLOTS.map((ts) => (
                    <option key={ts} value={ts}>
                      {ts}
                    </option>
                  ))}
                </select>
              ) : (
                <select
                  value={quickRoomType}
                  onChange={(e) =>
                    setQuickRoomType(
                      e.target.value as DirectRoomBooking["roomType"]
                    )
                  }
                  className="rounded-xl bg-white border border-[#C6A65A]/50 px-3 py-2 text-xs text-[#111827]"
                >
                  <option value="Jharokha@Rani Mahal">Jharokha@Rani Mahal</option>
                  <option value="Heritage Deluxe Suite">Heritage Deluxe Suite</option>
                  <option value="Family Courtyard Villa">Family Courtyard Villa</option>
                </select>
              )}
              <div className="flex gap-1">
                {(quickBookType === "lawn"
                  ? [300, 650, 1000]
                  : [2, 4, 6]
                ).map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setQuickGuests(cnt)}
                    className={`flex-1 rounded-xl text-xs font-bold border transition ${
                      quickGuests === cnt
                        ? "bg-[#9E1B32] border-[#9E1B32] text-white"
                        : "bg-white border-[#C6A65A]/50 text-[#111827]"
                    }`}
                  >
                    {cnt}P
                  </button>
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                required
                value={quickName}
                onChange={(e) => setQuickName(e.target.value)}
                placeholder="Your Full Name"
                className="rounded-xl bg-white border border-[#C6A65A]/50 px-3 py-2 text-xs text-[#111827]"
              />
              <input
                type="text"
                required
                value={quickMobile}
                onChange={(e) => setQuickMobile(e.target.value)}
                placeholder="Mobile Number"
                className="rounded-xl bg-white border border-[#C6A65A]/50 px-3 py-2 text-xs text-[#111827]"
              />
              <button
                type="submit"
                className="py-2.5 px-4 rounded-xl bg-[#9E1B32] hover:bg-[#E11D48] text-white font-semibold text-xs shadow-crimson-glow transition"
              >
                Reserve Instant
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* 5. Heritage Suites Showcase */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#9E1B32] font-bold mb-1.5">
              <BedDouble className="w-3.5 h-3.5" />
              {hotel.roomsCount} Luxury Heritage Rooms &amp; Suites
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#111827]">
              Sandstone Suites &amp; Courtyard Villas
            </h2>
          </div>
          <Link
            href="/customer?tab=booking"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-[#C6A65A] text-[#9E1B32] hover:bg-[#9E1B32] hover:text-white text-xs font-semibold transition"
          >
            Book Room / Banquet <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {ROOM_SHOWCASE_IMAGES.map((r) => (
            <div
              key={r.name}
              className="wok-card rounded-3xl overflow-hidden flex flex-col justify-between group"
            >
              <div>
                <div className="h-44 relative overflow-hidden">
                  <SmartImage
                    src={r.image}
                    alt={r.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#9E1B32] text-white text-[10px] font-semibold">
                    {r.tag}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="font-serif text-lg font-bold text-[#111827]">
                    {r.name}
                  </h3>
                  <div className="text-sm font-bold text-[#9E1B32] mt-1">
                    {formatINR(r.rate)}{" "}
                    <span className="text-xs font-normal text-[#475569]">
                      / night • 0% OTA Fee
                    </span>
                  </div>
                </div>
              </div>
              <div className="p-4 pt-0">
                <Link
                  href="/customer?tab=booking"
                  className="block w-full py-2.5 rounded-xl bg-[#9E1B32] hover:bg-[#E11D48] text-white text-center text-xs font-semibold transition"
                >
                  Reserve Direct
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Royal Guest Loyalty & Google Review Highlight */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="rounded-3xl bg-crimson-gradient text-white p-6 sm:p-8 border-2 border-[#C6A65A] shadow-crimson-glow grid lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-2.5">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#EAD9A6] font-bold">
              <Award className="w-4 h-4" />
              Direct Guest Loyalty &amp; {hotel.googleRating}★ Verified Hospitality
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">
              Unlock Member Pricing, Instant UPI Billing &amp; VIP Loyalty Rewards
            </h2>
            <p className="text-xs sm:text-sm text-[#FAF6EE]/90 leading-relaxed max-w-2xl">
              Enter your mobile number or email during ordering to load your Digital Loyalty Card, apply <strong className="text-[#EAD9A6]">BARSO5</strong> / <strong className="text-[#EAD9A6]">WELCOME10</strong>, receive instant GST Tax Invoices via email, and join {hotel.reviewCount}+ five-star reviewers.
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
            <Link
              href="/customer?tab=loyalty"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#EAD9A6] hover:bg-white text-[#111827] font-bold text-xs shadow-gold-glow transition"
            >
              <Star className="w-4 h-4 fill-[#9E1B32] text-[#9E1B32]" />
              My Loyalty &amp; Orders
            </Link>
            <Link
              href="/customer?table=T1"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#EAD9A6]/60 text-white font-semibold text-xs hover:bg-white/15 transition"
            >
              Scan / Order Now
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
