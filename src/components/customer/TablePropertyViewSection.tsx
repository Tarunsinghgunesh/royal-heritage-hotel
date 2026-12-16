"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera,
  CheckCircle2,
  MapPin,
  PartyPopper,
  UtensilsCrossed,
  Waves,
} from "lucide-react";
import SmartImage from "@/components/SmartImage";
import { useTapServe } from "@/context/TapServeContext";
import { TABLE_CODES } from "@/data/tapserveSeed";
import { formatINR } from "@/utils/formatters";
import { playLuxuryChime } from "@/utils/tapServeAudio";

type VenueTab = "dining" | "pool" | "lawn";

const VENUE_TABS: {
  id: VenueTab;
  label: string;
  title: string;
  subtitle: string;
  image: string;
  badge: string;
  icon: typeof UtensilsCrossed;
}[] = [
  {
    id: "dining",
    label: "Courtyard Dining (T1–T15)",
    title: "Royal Courtyard Fine-Dining Floor",
    subtitle:
      "Tap any table pin (T1–T15) on our courtyard floor to order live or reserve your table.",
    image: "/images/dining-360.jpg",
    badge: "15 Live Smart Tables",
    icon: UtensilsCrossed,
  },
  {
    id: "pool",
    label: "Poolside Twilight Deck",
    title: "Candlelit Infinity Pool Deck",
    subtitle:
      "Serene evening cabanas and live mocktail service overlooking our twilight reflection pool.",
    image: "/images/palace_infinity_pool_twilight_1796801668268.jpg",
    badge: "Twilight Cabanas",
    icon: Waves,
  },
  {
    id: "lawn",
    label: "Wedding Lawn (650 / 1000)",
    title: "Grand Wedding Lawn & Royal Darbar",
    subtitle:
      "Manicured heritage palace lawn supporting 650 Seated or 1,000 Floating wedding guests.",
    image: "/images/lawn-360.jpg",
    badge: "650 Seating / 1000 Floating",
    icon: PartyPopper,
  },
];

// Clean, spacious grid percentages on the photo so pins never collide
const TABLE_PIN_COORDS: Record<string, { x: number; y: number; seats: string }> = {
  T1: { x: 14, y: 26, seats: "2 Seats" },
  T2: { x: 32, y: 26, seats: "2 Seats" },
  T3: { x: 50, y: 26, seats: "4 Seats" },
  T4: { x: 68, y: 26, seats: "4 Seats" },
  T5: { x: 86, y: 26, seats: "4 Seats" },
  T6: { x: 14, y: 52, seats: "2 Seats" },
  T7: { x: 32, y: 52, seats: "4 Seats" },
  T8: { x: 50, y: 52, seats: "8 Seats VIP" },
  T9: { x: 68, y: 52, seats: "4 Seats" },
  T10: { x: 86, y: 52, seats: "4 Seats" },
  T11: { x: 14, y: 78, seats: "4 Seats" },
  T12: { x: 32, y: 78, seats: "2 Seats" },
  T13: { x: 50, y: 78, seats: "6 Seats" },
  T14: { x: 68, y: 78, seats: "6 Seats" },
  T15: { x: 86, y: 78, seats: "8 Seats Royal" },
};

interface TablePropertyViewSectionProps {
  onSelectTableForOrder?: (tableCode: string) => void;
}

export default function TablePropertyViewSection({
  onSelectTableForOrder,
}: TablePropertyViewSectionProps) {
  const { state, createBooking, soundEnabled } = useTapServe();
  const [activeTab, setActiveTab] = useState<VenueTab>("dining");
  const [selectedTable, setSelectedTable] = useState("T3");
  const [reservedToast, setReservedToast] = useState<string | null>(null);

  const activeVenue = VENUE_TABS.find((v) => v.id === activeTab) || VENUE_TABS[0];

  const activeOrdersMap = useMemo(() => {
    const map: Record<
      string,
      { totalAmount: number; stage: string }
    > = {};
    state.orders.forEach((o) => {
      if (o.sourceType === "table" && o.stage !== "served") {
        map[o.sourceCode.toUpperCase()] = {
          totalAmount: o.totalAmount,
          stage: o.stage,
        };
      }
    });
    return map;
  }, [state.orders]);

  const selectedMeta = TABLE_PIN_COORDS[selectedTable] || TABLE_PIN_COORDS.T1;
  const selectedLiveOrder = activeOrdersMap[selectedTable];

  const handleQuickReserve = (tableCode: string) => {
    createBooking({
      guestName: "Table Reservation Guest",
      guestMobile: "9829045108",
      guestEmail: "guest@grandbarso.in",
      roomType: "Heritage Deluxe Suite",
      roomCode: tableCode,
      checkInDate: new Date().toISOString().slice(0, 10),
      checkOutDate: new Date().toISOString().slice(0, 10),
      guests: parseInt(selectedMeta.seats, 10) || 4,
      estimatedAmount: 2400,
      notes: `Reserved Courtyard Table ${tableCode} (${selectedMeta.seats})`,
    });
    playLuxuryChime("success", soundEnabled);
    setReservedToast(
      `Table ${tableCode} reserved and synced live with Reception!`
    );
    setTimeout(() => setReservedToast(null), 4000);
  };

  return (
    <section
      id="table-view"
      className="bg-[#FFF7F8] border-t border-[#FECDD3]/70 scroll-mt-16"
    >
      <div className="py-16 px-4 sm:px-6 max-w-7xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-4"
        >
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFE4E6] border border-[#FECDD3] text-xs font-semibold text-[#BE123C]">
              <Camera className="w-3.5 h-3.5 text-[#E11D48]" />
              Real Photography Property &amp; Floor Tour
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#111827]">
              Courtyard Table View, Poolside &amp; Wedding Lawn
            </h2>
            <p className="text-sm text-[#475569] max-w-2xl">
              Explore real property spaces and tap any Table Pin (`T1–T15`) to
              check live status, reserve, or start ordering immediately.
            </p>
          </div>

          {/* Clean 3-Tab Switcher */}
          <div className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-white border border-[#FECDD3] self-start">
            {VENUE_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                    isActive
                      ? "bg-[#E11D48] text-white shadow-sm"
                      : "text-[#475569] hover:text-[#111827] hover:bg-[#FFF1F2]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {reservedToast && (
          <div className="rounded-2xl bg-white border border-emerald-300 px-4 py-3 text-xs font-semibold text-emerald-700 flex items-center gap-2 shadow-sm">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{reservedToast}</span>
          </div>
        )}

        {/* Crisp Real Photo Card with Non-Overlapping Table Pins */}
        <div className="rounded-2xl bg-white border border-[#FECDD3] overflow-hidden shadow-[0_20px_50px_-20px_rgba(225,29,72,0.14)]">
          <div className="relative h-[320px] sm:h-[460px] w-full bg-[#FFF1F2] overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeVenue.id}
                initial={{ opacity: 0.4, scale: 1.02 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.4 }}
                transition={{ duration: 0.35 }}
                className="w-full h-full"
              >
                <SmartImage
                  src={activeVenue.image}
                  alt={activeVenue.title}
                  fallbackSrc="/images/dining-360.jpg"
                  className="w-full h-full object-cover"
                />
              </motion.div>
            </AnimatePresence>

            {/* Light scrim at top & bottom for readability */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-black/25 pointer-events-none" />

            {/* Top Left Venue Tag */}
            <div className="absolute top-4 left-4 z-10 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 border border-[#FECDD3] text-xs font-bold text-[#111827] shadow-sm">
              <MapPin className="w-3.5 h-3.5 text-[#E11D48]" />
              <span>{activeVenue.badge}</span>
            </div>

            {/* Interactive Table Pins T1-T15 overlaid cleanly on Courtyard Dining view */}
            {activeTab === "dining" && (
              <div className="hidden sm:block absolute inset-0 z-10">
                {TABLE_CODES.map((code) => {
                  const pos = TABLE_PIN_COORDS[code];
                  const live = activeOrdersMap[code];
                  const isSelected = selectedTable === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setSelectedTable(code)}
                      style={{
                        left: `${pos.x}%`,
                        top: `${pos.y}%`,
                        transform: "translate(-50%, -50%)",
                      }}
                      className={`absolute px-3 py-1.5 rounded-full text-xs font-bold border shadow-md transition flex items-center gap-1.5 whitespace-nowrap ${
                        isSelected
                          ? "bg-[#E11D48] border-white text-white scale-110 z-20"
                          : live
                          ? "bg-[#FFE4E6] border-[#E11D48] text-[#BE123C] hover:scale-105"
                          : "bg-white/95 border-[#FECDD3] text-[#111827] hover:bg-[#FFF1F2] hover:scale-105"
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          isSelected
                            ? "bg-white"
                            : live
                            ? "bg-[#E11D48] animate-pulse"
                            : "bg-emerald-500"
                        }`}
                      />
                      <span>{code}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Bottom Venue Action & Selected Table Bar */}
          <div className="p-5 sm:p-6 space-y-5 bg-white">
            {activeTab === "dining" && (
              <>
                {/* Mobile & Desktop Clean Table Quick-Select Pills */}
                <div className="flex flex-wrap gap-1.5">
                  {TABLE_CODES.map((code) => {
                    const live = activeOrdersMap[code];
                    const isSelected = selectedTable === code;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setSelectedTable(code)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
                          isSelected
                            ? "bg-[#E11D48] border-[#E11D48] text-white"
                            : live
                            ? "bg-[#FFE4E6] border-[#FECDD3] text-[#BE123C]"
                            : "bg-[#FFF7F8] border-[#FECDD3] text-[#111827] hover:bg-[#FFF1F2]"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isSelected
                              ? "bg-white"
                              : live
                              ? "bg-[#E11D48]"
                              : "bg-emerald-500"
                          }`}
                        />
                        {code}
                      </button>
                    );
                  })}
                </div>

                {/* Selected Table Card */}
                <div className="rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-serif text-xl font-bold text-[#111827]">
                        Table {selectedTable}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#FECDD3] text-[11px] font-semibold text-[#475569]">
                        {selectedMeta.seats}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          selectedLiveOrder
                            ? "bg-[#E11D48] text-white"
                            : "bg-emerald-50 border border-emerald-200 text-emerald-700"
                        }`}
                      >
                        {selectedLiveOrder
                          ? `Active Order • ${formatINR(
                              selectedLiveOrder.totalAmount
                            )} (${selectedLiveOrder.stage.toUpperCase()})`
                          : "Available Now"}
                      </span>
                    </div>
                    <p className="text-xs text-[#475569]">
                      Tap &ldquo;Order in Menu &amp; Thali&rdquo; to load{" "}
                      <strong>{selectedTable}</strong> directly in the builder,
                      or open the dedicated QR page.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleQuickReserve(selectedTable)}
                      className="px-4 py-2.5 rounded-2xl bg-white border border-[#FECDD3] hover:bg-[#FFE4E6] text-[#111827] text-xs font-semibold transition"
                    >
                      Reserve {selectedTable}
                    </button>
                    {onSelectTableForOrder && (
                      <a
                        href="#menu-thali"
                        onClick={() => onSelectTableForOrder(selectedTable)}
                        className="px-4 py-2.5 rounded-2xl bg-[#E11D48] hover:bg-[#BE123C] text-white text-xs font-semibold transition"
                      >
                        Order on {selectedTable}
                      </a>
                    )}
                    <Link
                      href={`/customer?table=${selectedTable}`}
                      className="px-4 py-2.5 rounded-2xl bg-[#E11D48] hover:bg-[#BE123C] text-white text-xs font-semibold transition"
                    >
                      Open QR Menu ({selectedTable})
                    </Link>
                  </div>
                </div>
              </>
            )}

            {activeTab !== "dining" && (
              <div className="rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="font-serif text-xl font-bold text-[#111827]">
                    {activeVenue.title}
                  </h3>
                  <p className="text-xs text-[#475569]">
                    {activeVenue.subtitle}
                  </p>
                </div>
                <Link
                  href="/customer?tab=booking"
                  className="px-5 py-2.5 rounded-2xl bg-[#E11D48] hover:bg-[#BE123C] text-white text-xs font-semibold shrink-0 text-center transition"
                >
                  {activeTab === "lawn"
                    ? "Calculate Wedding Quote"
                    : "Reserve Poolside Deck"}
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
