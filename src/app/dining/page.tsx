"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  Minus,
  Plus,
  QrCode,
  ShoppingBag,
  Sparkles,
  Users,
  UtensilsCrossed,
  X,
} from "lucide-react";
import SmartImage from "@/components/SmartImage";
import { useHospitality } from "@/context/HospitalityContext";
import { MENU_ITEMS } from "@/data/seedData";
import { DiningTable, MenuCategory, OrderLineItem } from "@/types/hospitality";
import { formatINR } from "@/utils/formatters";

const MENU_CATS: ("All" | MenuCategory)[] = [
  "All",
  "Starters",
  "Royal Mains",
  "Artisanal Breads",
  "Desserts",
  "Mocktails",
];

export default function DiningPage() {
  const { state, updateTableStatus, placeFoodOrder } = useHospitality();
  const [zoneFilter, setZoneFilter] = useState<
    "all" | "Couple Window" | "Garden Gazebo" | "8-Seater Family Booth"
  >("all");
  const [bookingTable, setBookingTable] = useState<DiningTable | null>(null);
  const [bookName, setBookName] = useState("");
  const [bookDate, setBookDate] = useState("2026-12-09");
  const [bookTime, setBookTime] = useState("8:30 PM");

  // Direct Table QR Ordering
  const [orderTableId, setOrderTableId] = useState<string>("T02");
  const [catFilter, setCatFilter] = useState<"All" | MenuCategory>("All");
  const [dietFilter, setDietFilter] = useState<"all" | "veg" | "non-veg">("all");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [toast, setToast] = useState<string | null>(null);

  const filteredTables = useMemo(() => {
    if (zoneFilter === "all") return state.tables;
    return state.tables.filter((t) => t.zone === zoneFilter);
  }, [state.tables, zoneFilter]);

  const filteredMenu = useMemo(() => {
    return MENU_ITEMS.filter((m) => {
      if (catFilter !== "All" && m.category !== catFilter) return false;
      if (dietFilter === "veg" && !m.isVeg) return false;
      if (dietFilter === "non-veg" && m.isVeg) return false;
      return true;
    });
  }, [catFilter, dietFilter]);

  const cartItems: OrderLineItem[] = useMemo(() => {
    return Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => {
        const item = MENU_ITEMS.find((m) => m.id === id)!;
        return {
          menuItemId: item.id,
          name: item.name,
          qty,
          unitPrice: item.price,
          isVeg: item.isVeg,
        };
      });
  }, [cart]);

  const cartTotal = cartItems.reduce((s, i) => s + i.unitPrice * i.qty, 0);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const handleLockTable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingTable) return;
    const guest = bookName.trim() || "Mehra Family";
    updateTableStatus(
      bookingTable.id,
      "reserved",
      guest,
      bookTime,
      bookDate
    );
    setOrderTableId(bookingTable.id);
    setBookingTable(null);
    setBookName("");
    showToast(
      `Table ${bookingTable.label} reserved for ${guest} at ${bookTime}!`
    );
  };

  const handleQty = (id: string, delta: number) => {
    setCart((prev) => {
      const next = Math.max(0, (prev[id] || 0) + delta);
      if (next === 0) {
        const c = { ...prev };
        delete c[id];
        return c;
      }
      return { ...prev, [id]: next };
    });
  };

  const handleTableOrder = () => {
    if (cartItems.length === 0) return;
    const tbl = state.tables.find((t) => t.id === orderTableId);
    const placed = placeFoodOrder({
      targetType: "table",
      targetId: orderTableId,
      guestName: tbl?.guestName || `Table #${orderTableId} Diner`,
      items: cartItems,
      paymentMethod: "upi-card",
    });
    setCart({});
    showToast(
      `Order ${placed.id} sent straight to Kitchen KDS for Table #${orderTableId} (0% Commission)!`
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-14">
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            className="fixed top-20 right-4 z-50 glass-panel border-gold/50 px-4 py-3 rounded-2xl shadow-gold-glow flex items-center gap-2 text-xs text-ivory max-w-sm"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-gold font-semibold">
          <UtensilsCrossed className="w-3.5 h-3.5" />
          Fine-Dining &amp; Rooftop Floor (#T01 – #T10)
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl text-ivory">
          Reserve Your Table &amp; Order Commission-Free
        </h1>
        <p className="text-sm text-slate-300 max-w-2xl">
          Choose between Couple Window alcoves, fairy-lit Garden Gazebos, or 8-seater VIP Family Booths—or place an instant QR order directly from your table.
        </p>
      </div>

      {/* Section 1: Visual Floor & Table Selector (#T01 - #T10) */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "all", label: "All Tables (10)" },
                { id: "Couple Window", label: "Couple Window (#T01–T03)" },
                { id: "Garden Gazebo", label: "Garden Gazebo (#T04–T07)" },
                { id: "8-Seater Family Booth", label: "8-Seater VIP Booths (#T08–T10)" },
              ] as const
            ).map((z) => (
              <button
                key={z.id}
                type="button"
                onClick={() => setZoneFilter(z.id)}
                className={`px-4 py-2 rounded-full text-xs font-medium transition ${
                  zoneFilter === z.id
                    ? "bg-gold-gradient text-obsidian font-semibold shadow-gold-glow"
                    : "glass-panel text-slate-300 hover:border-gold/50"
                }`}
              >
                {z.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> Available
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Reserved
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Occupied
            </span>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {filteredTables.map((table) => {
            const badgeStyle =
              table.status === "available"
                ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                : table.status === "reserved"
                ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                : "bg-rose-500/20 text-rose-300 border-rose-500/40";

            return (
              <motion.div
                key={table.id}
                whileHover={{ y: -3 }}
                className="glass-panel rounded-2xl overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  <div className="h-32 relative overflow-hidden">
                    <SmartImage
                      src={table.image}
                      alt={table.tableType}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/20 to-transparent" />
                    <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full bg-obsidian/85 border border-gold/40 text-xs font-bold text-champagne">
                        {table.label}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${badgeStyle}`}
                      >
                        {table.status}
                      </span>
                    </div>
                  </div>
                  <div className="p-3.5 space-y-1">
                    <div className="text-[10px] uppercase tracking-wider text-gold font-semibold">
                      {table.zone}
                    </div>
                    <div className="text-xs font-semibold text-ivory flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-gold" />
                      {table.seats}-Seater Table
                    </div>
                    <p className="text-[11px] text-slate-400 line-clamp-2">
                      {table.description}
                    </p>
                    {table.guestName && (
                      <div className="text-[11px] text-champagne pt-1">
                        {table.guestName} • {table.reservationTime}
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-3.5 pt-0 flex gap-1.5">
                  {table.status === "available" && (
                    <button
                      type="button"
                      onClick={() => setBookingTable(table)}
                      className="flex-1 py-2 rounded-xl bg-gold-gradient text-obsidian font-semibold text-[11px] shadow-gold-glow"
                    >
                      Book Table
                    </button>
                  )}
                  <a
                    href="#menu"
                    onClick={() => setOrderTableId(table.id)}
                    className="flex-1 py-2 rounded-xl bg-white/5 hover:bg-gold/15 border border-white/15 text-champagne text-[11px] font-medium text-center transition"
                  >
                    QR Order
                  </a>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Section 2: Interactive Food Menu & Direct Table QR Ordering */}
      <section id="menu" className="scroll-mt-24 space-y-6">
        <div className="glass-panel rounded-3xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs text-cyan-live font-semibold mb-1">
              <QrCode className="w-3.5 h-3.5" />
              Direct Table QR Ordering • 0% Aggregator Commission
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl text-ivory">
              Curated Royal Dining Menu
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="text-xs text-slate-300">Ordering for Table:</label>
            <select
              value={orderTableId}
              onChange={(e) => setOrderTableId(e.target.value)}
              className="rounded-xl bg-obsidian border border-gold/40 px-3.5 py-2 text-xs text-champagne font-semibold focus:outline-none"
            >
              {state.tables.map((t) => (
                <option key={t.id} value={t.id}>
                  Table {t.label} — {t.zone} ({t.status})
                </option>
              ))}
            </select>

            <div className="inline-flex p-1 rounded-xl bg-obsidian border border-white/10">
              {(
                [
                  { id: "all", label: "All" },
                  { id: "veg", label: "● Veg" },
                  { id: "non-veg", label: "▲ Non-Veg" },
                ] as const
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDietFilter(d.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
                    dietFilter === d.id
                      ? "bg-gold text-obsidian font-semibold"
                      : "text-slate-400"
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {MENU_CATS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCatFilter(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${
                catFilter === cat
                  ? "bg-gold-gradient text-obsidian font-semibold shadow-gold-glow"
                  : "glass-panel text-slate-300"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Menu Grid */}
          <div className="lg:col-span-8 grid sm:grid-cols-2 gap-4">
            {filteredMenu.map((item) => {
              const qty = cart[item.id] || 0;
              return (
                <div
                  key={item.id}
                  className="glass-panel rounded-2xl overflow-hidden flex flex-col justify-between group"
                >
                  <div>
                    <div className="h-40 relative overflow-hidden">
                      <SmartImage
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-transparent" />
                      <span
                        className={`absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[10px] font-bold border bg-obsidian/80 ${
                          item.isVeg
                            ? "border-emerald-400/50 text-emerald-300"
                            : "border-rose-400/50 text-rose-300"
                        }`}
                      >
                        {item.isVeg ? "● VEG" : "▲ NON-VEG"}
                      </span>
                      <span className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-obsidian/85 border border-gold/40 text-xs font-serif text-gold font-semibold">
                        {formatINR(item.price)}
                      </span>
                    </div>
                    <div className="p-4 space-y-1">
                      <h3 className="font-serif text-lg text-ivory">{item.name}</h3>
                      <p className="text-xs text-slate-400 line-clamp-2">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <div className="p-4 pt-0 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400 inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-gold" /> {item.prepTimeMins} min
                    </span>
                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => handleQty(item.id, 1)}
                        className="px-4 py-1.5 rounded-xl bg-gold/15 hover:bg-gold hover:text-obsidian border border-gold/40 text-champagne text-xs font-semibold transition"
                      >
                        + Add Dish
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-2 bg-gold/20 border border-gold/40 rounded-xl px-2 py-1">
                        <button
                          type="button"
                          onClick={() => handleQty(item.id, -1)}
                          className="p-0.5 text-champagne"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-bold text-white">{qty}</span>
                        <button
                          type="button"
                          onClick={() => handleQty(item.id, 1)}
                          className="p-0.5 text-champagne"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Table Cart */}
          <div className="lg:col-span-4 glass-panel rounded-3xl p-5 sticky top-24 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-serif text-xl text-champagne flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-gold" />
                Table #{orderTableId} Order
              </h3>
              <span className="text-xs text-cyan-live font-semibold">
                Direct KDS
              </span>
            </div>

            {cartItems.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center border border-dashed border-white/10 rounded-2xl">
                Select dishes from the menu to send an instant order to the kitchen.
              </p>
            ) : (
              <div className="space-y-3">
                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {cartItems.map((ci) => (
                    <div
                      key={ci.menuItemId}
                      className="flex items-center justify-between text-xs bg-obsidian/70 rounded-xl px-3 py-2"
                    >
                      <span className="text-slate-200">
                        {ci.qty}× {ci.name}
                      </span>
                      <span className="text-gold font-semibold">
                        {formatINR(ci.unitPrice * ci.qty)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between items-baseline pt-2 border-t border-white/10">
                  <span className="text-xs text-slate-300">Subtotal (Instant UPI/Table)</span>
                  <span className="font-serif text-xl text-gold">
                    {formatINR(cartTotal)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleTableOrder}
                  className="w-full py-3 rounded-xl bg-gold-gradient text-obsidian font-semibold text-xs shadow-gold-glow flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  Place Direct Table Order
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Instant Table Booking Modal */}
      <AnimatePresence>
        {bookingTable && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/80 backdrop-blur-md p-4"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-panel w-full max-w-md rounded-3xl p-6 shadow-gold-glow"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
                <div>
                  <div className="text-xs text-gold font-semibold uppercase">
                    {bookingTable.zone}
                  </div>
                  <h3 className="font-serif text-2xl text-ivory">
                    Reserve Table {bookingTable.label}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setBookingTable(null)}
                  className="p-2 rounded-full border border-white/10 text-slate-400"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleLockTable} className="space-y-4">
                <input
                  type="text"
                  required
                  value={bookName}
                  onChange={(e) => setBookName(e.target.value)}
                  placeholder="Guest Name (e.g. Kabir & Nisha)"
                  className="w-full rounded-xl bg-obsidian/80 border border-gold/25 px-3.5 py-2.5 text-sm text-white"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="date"
                    value={bookDate}
                    onChange={(e) => setBookDate(e.target.value)}
                    className="rounded-xl bg-obsidian/80 border border-gold/25 px-3 py-2 text-xs text-white"
                  />
                  <select
                    value={bookTime}
                    onChange={(e) => setBookTime(e.target.value)}
                    className="rounded-xl bg-obsidian/80 border border-gold/25 px-3 py-2 text-xs text-white"
                  >
                    <option value="7:30 PM">7:30 PM</option>
                    <option value="8:00 PM">8:00 PM</option>
                    <option value="8:30 PM">8:30 PM</option>
                    <option value="9:15 PM">9:15 PM</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-gold-gradient text-obsidian font-semibold text-xs shadow-gold-glow flex items-center justify-center gap-2"
                >
                  <CalendarCheck className="w-4 h-4" />
                  Lock Table {bookingTable.label} Now
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
