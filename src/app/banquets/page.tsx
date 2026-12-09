"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  CheckCircle2,
  Crown,
  PartyPopper,
  Sparkles,
  Users,
} from "lucide-react";
import SmartImage from "@/components/SmartImage";
import { useHospitality } from "@/context/HospitalityContext";
import { BANQUET_HALLS } from "@/data/seedData";
import { formatINR } from "@/utils/formatters";

const DECOR_ADDONS = [
  { id: "classic", label: "Classic Candlelight & Brass", cost: 0 },
  { id: "floral", label: "Royal Floral Mandap & Crystal Rig", cost: 85000 },
  { id: "projection", label: "360° Palace Projection & DJ Lounge", cost: 120000 },
];

export default function BanquetsPage() {
  const { createBanquetBooking } = useHospitality();
  const [slideMap, setSlideMap] = useState<Record<string, number>>({
    darbar: 0,
    sapphire: 0,
  });

  // Calculator / Booking Form
  const [hallId, setHallId] = useState<"darbar" | "sapphire">("darbar");
  const [eventDate, setEventDate] = useState("2027-02-14");
  const [eventType, setEventType] = useState("Royal Wedding Reception");
  const [guestCount, setGuestCount] = useState(250);
  const [tierIdx, setTierIdx] = useState(1);
  const [decorIdx, setDecorIdx] = useState(1);
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("+91 ");
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  const selectedHall =
    BANQUET_HALLS.find((h) => h.id === hallId) || BANQUET_HALLS[0];
  const selectedPkg =
    selectedHall.packages[tierIdx] || selectedHall.packages[0];
  const selectedDecor = DECOR_ADDONS[decorIdx] || DECOR_ADDONS[0];

  const cateringTotal = guestCount * selectedPkg.perPlate;
  const estimatedTotal =
    selectedHall.baseRental + cateringTotal + selectedDecor.cost;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const booking = createBanquetBooking({
      hallId: selectedHall.id,
      hallName: selectedHall.name,
      eventDate,
      eventType,
      guestCount,
      packageName: selectedPkg.name,
      decorAddon: selectedDecor.label,
      estimatedTotal,
      contactName: contactName.trim() || "Rathore Family",
      contactPhone: contactPhone.trim() || "+91 98290 55441",
    });
    setConfirmedRef(booking.id);
    setContactName("");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-14">
      {/* Header */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-gold font-semibold">
          <PartyPopper className="w-3.5 h-3.5" />
          Grand Banquet Halls &amp; Royal Celebrations
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl text-ivory">
          Where Milestone Celebrations Become Legend
        </h1>
        <p className="text-sm text-slate-300 max-w-2xl">
          Two architectural venues—The Royal Darbar Hall (350 guests) and The Sapphire Terrace &amp; Lawn (150 guests)—with transparent Silver, Gold, and Royal Platinum per-plate catering tiers.
        </p>
      </div>

      {/* 2 Grand Banquet Hall Showcases */}
      <div className="grid lg:grid-cols-2 gap-8">
        {BANQUET_HALLS.map((hall) => {
          const sIdx = slideMap[hall.id] || 0;
          return (
            <motion.div
              key={hall.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="glass-panel rounded-3xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                {/* Photo Carousel */}
                <div className="relative h-72 overflow-hidden">
                  <SmartImage
                    src={hall.images[sIdx]}
                    alt={hall.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-obsidian/30" />
                  <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full glass-hud text-xs text-champagne font-semibold">
                    <Users className="w-3.5 h-3.5 text-gold" />
                    Capacity: {hall.capacity} Guests
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setSlideMap((m) => ({
                        ...m,
                        [hall.id]:
                          (sIdx - 1 + hall.images.length) % hall.images.length,
                      }))
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-obsidian/70 text-white hover:bg-gold hover:text-obsidian transition"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSlideMap((m) => ({
                        ...m,
                        [hall.id]: (sIdx + 1) % hall.images.length,
                      }))
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-obsidian/70 text-white hover:bg-gold hover:text-obsidian transition"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-6 space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="font-serif text-2xl text-ivory">
                        {hall.name}
                      </h2>
                      <p className="text-xs text-gold mt-0.5">{hall.subtitle}</p>
                      <p className="text-xs text-slate-400 mt-1">
                        {hall.dimensions}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-serif text-xl text-gold font-semibold">
                        {formatINR(hall.baseRental)}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Venue Base Rental
                      </div>
                    </div>
                  </div>

                  <ul className="grid sm:grid-cols-2 gap-2 text-xs text-slate-300">
                    {hall.highlights.map((hl) => (
                      <li key={hl} className="flex items-start gap-2">
                        <Crown className="w-3.5 h-3.5 text-gold shrink-0 mt-0.5" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>

                  {/* 3 Catering Tiers */}
                  <div className="space-y-2 pt-2 border-t border-white/10">
                    <div className="text-[11px] uppercase tracking-wider text-champagne font-semibold">
                      Catering Packages (Per Plate)
                    </div>
                    <div className="grid sm:grid-cols-3 gap-2.5">
                      {hall.packages.map((pkg) => (
                        <div
                          key={pkg.id}
                          className="rounded-2xl bg-obsidian/75 border border-gold/25 p-3 space-y-1"
                        >
                          <div className="text-[10px] uppercase tracking-wider text-gold font-bold">
                            {pkg.tier}
                          </div>
                          <div className="font-serif text-base text-white font-semibold">
                            {formatINR(pkg.perPlate)}
                            <span className="text-[10px] text-slate-400 font-sans">
                              /plate
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400 leading-snug">
                            {pkg.includes.slice(0, 3).join(" • ")}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 pt-0">
                <a
                  href="#banquet-calculator"
                  onClick={() => {
                    setHallId(hall.id);
                    setGuestCount(hall.id === "darbar" ? 280 : 120);
                  }}
                  className="w-full py-3 rounded-xl bg-gold-gradient text-obsidian font-semibold text-xs shadow-gold-glow flex items-center justify-center gap-2 hover:brightness-110 transition"
                >
                  <Calculator className="w-4 h-4" />
                  Calculate Quote for {hall.name}
                </a>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Event & Party Booking Calculator Form */}
      <section id="banquet-calculator" className="scroll-mt-24">
        <div className="glass-panel rounded-3xl p-6 sm:p-8 shadow-gold-glow">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5 mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs text-gold font-semibold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                Live Event Quote &amp; Booking Engine
              </div>
              <h2 className="font-serif text-3xl text-ivory mt-1">
                Banquet Package Calculator
              </h2>
            </div>
            <div className="text-right">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">
                Estimated Package Total
              </div>
              <div className="font-serif text-3xl text-gold font-bold">
                {formatINR(estimatedTotal)}
              </div>
            </div>
          </div>

          {confirmedRef && (
            <div className="mb-6 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 p-4 flex items-center gap-3 text-xs text-emerald-200">
              <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
              <span>
                Booking Reference <strong>{confirmedRef}</strong> confirmed for{" "}
                <strong>{selectedHall.name}</strong>! Synced to Manager Command Center with Hindi voice alert.
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                {BANQUET_HALLS.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => {
                      setHallId(h.id);
                      setGuestCount(Math.min(guestCount, h.capacity));
                    }}
                    className={`p-3.5 rounded-2xl border text-left transition ${
                      hallId === h.id
                        ? "bg-gold/15 border-gold text-champagne"
                        : "bg-obsidian/70 border-white/10 text-slate-300"
                    }`}
                  >
                    <div className="font-serif text-base">{h.name}</div>
                    <div className="text-[11px] text-slate-400">
                      Max {h.capacity} Guests • Base {formatINR(h.baseRental)}
                    </div>
                  </button>
                ))}
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Event Date</label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full rounded-xl bg-obsidian border border-gold/25 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Occasion</label>
                  <select
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="w-full rounded-xl bg-obsidian border border-gold/25 px-3 py-2 text-xs text-white"
                  >
                    <option>Royal Wedding Reception</option>
                    <option>Sangeet &amp; Mehendi</option>
                    <option>Milestone Birthday</option>
                    <option>Corporate Gala</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    Guests ({guestCount} / {selectedHall.capacity})
                  </label>
                  <input
                    type="range"
                    min={30}
                    max={selectedHall.capacity}
                    step={10}
                    value={guestCount}
                    onChange={(e) => setGuestCount(Number(e.target.value))}
                    className="w-full accent-gold mt-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1.5">
                  Catering Tier
                </label>
                <div className="grid sm:grid-cols-3 gap-2.5">
                  {selectedHall.packages.map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setTierIdx(idx)}
                      className={`p-3 rounded-xl border text-left transition ${
                        tierIdx === idx
                          ? "bg-gold/15 border-gold text-champagne"
                          : "bg-obsidian/70 border-white/10 text-slate-300"
                      }`}
                    >
                      <div className="text-xs font-bold text-gold">{p.tier}</div>
                      <div className="text-xs font-semibold mt-0.5">
                        {formatINR(p.perPlate)} / plate
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1.5">
                  Decor &amp; Production Add-On
                </label>
                <div className="grid sm:grid-cols-3 gap-2.5">
                  {DECOR_ADDONS.map((d, idx) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setDecorIdx(idx)}
                      className={`p-3 rounded-xl border text-left text-xs transition ${
                        decorIdx === idx
                          ? "bg-cyan-live/15 border-cyan-live text-cyan-live"
                          : "bg-obsidian/70 border-white/10 text-slate-300"
                      }`}
                    >
                      <div className="font-semibold">{d.label}</div>
                      <div className="text-[11px] opacity-80 mt-0.5">
                        {d.cost === 0 ? "Included" : `+ ${formatINR(d.cost)}`}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-obsidian/80 border border-gold/25 p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-2.5 text-xs">
                <div className="text-sm font-serif text-champagne pb-2 border-b border-white/10">
                  Instant Estimate Breakdown
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>{selectedHall.name} Rental</span>
                  <span>{formatINR(selectedHall.baseRental)}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>
                    {selectedPkg.name} ({guestCount} × {formatINR(selectedPkg.perPlate)})
                  </span>
                  <span>{formatINR(cateringTotal)}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>{selectedDecor.label}</span>
                  <span>{formatINR(selectedDecor.cost)}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-gold pt-2 border-t border-white/10">
                  <span>Estimated Total</span>
                  <span>{formatINR(estimatedTotal)}</span>
                </div>
              </div>

              <div className="space-y-3">
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Host / Organizer Name"
                  className="w-full rounded-xl bg-midnight border border-gold/25 px-3.5 py-2.5 text-xs text-white"
                />
                <input
                  type="text"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="Phone / WhatsApp Number"
                  className="w-full rounded-xl bg-midnight border border-gold/25 px-3.5 py-2.5 text-xs text-white"
                />
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-gold-gradient text-obsidian font-semibold text-xs shadow-gold-glow hover:brightness-110 transition"
                >
                  Submit Event Booking &amp; Sync Command Center
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
