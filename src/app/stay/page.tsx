"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  BedDouble,
  Car,
  CheckCircle2,
  Clock,
  ConciergeBell,
  CreditCard,
  Droplets,
  FileText,
  Gift,
  KeyRound,
  Lock,
  LogOut,
  MessageCircle,
  Minus,
  Plus,
  Printer,
  Receipt,
  Shirt,
  ShoppingBag,
  Sparkles,
  Star,
  Unlock,
  UtensilsCrossed,
  Wifi,
  Wind,
  X,
} from "lucide-react";
import SmartImage from "@/components/SmartImage";
import { useHospitality } from "@/context/HospitalityContext";
import { MENU_ITEMS } from "@/data/seedData";
import {
  CheckedOutInvoice,
  MenuCategory,
  OrderLineItem,
  PaymentMethod,
  ServiceType,
} from "@/types/hospitality";
import { calculateRoomFolio, formatINR, formatTimeAgo } from "@/utils/formatters";

const SERVICE_TILES: {
  type: ServiceType;
  fee: number;
  eta: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { type: "Housekeeping / Room Cleaning", fee: 0, eta: "15 mins", icon: Sparkles },
  { type: "Fresh Towels & Toiletries", fee: 0, eta: "8 mins", icon: Wind },
  { type: "Mineral Water Bottles", fee: 0, eta: "5 mins", icon: Droplets },
  { type: "AC / Wi-Fi Support", fee: 0, eta: "10 mins", icon: Wifi },
  { type: "Laundry Pickup", fee: 450, eta: "20 mins", icon: Shirt },
  { type: "Local Sightseeing Cab", fee: 1200, eta: "12 mins", icon: Car },
];

const MENU_CATS: ("All" | MenuCategory)[] = [
  "All",
  "Starters",
  "Royal Mains",
  "Artisanal Breads",
  "Desserts",
  "Mocktails",
];

export default function StayPortalPage() {
  const {
    state,
    unlockRoomWithPin,
    logoutStayPortal,
    placeFoodOrder,
    createServiceRequest,
    checkOutRoom,
  } = useHospitality();

  // Login form state
  const [roomInput, setRoomInput] = useState("102");
  const [pinInput, setPinInput] = useState("");
  const [loginError, setLoginError] = useState("");

  // Digital key door unlock animation
  const [doorUnlocked, setDoorUnlocked] = useState(false);

  // Ordering & Menu state
  const [catFilter, setCatFilter] = useState<"All" | MenuCategory>("All");
  const [dietFilter, setDietFilter] = useState<"all" | "veg" | "non-veg">("all");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("room-bill");
  const [notes, setNotes] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [invoiceModal, setInvoiceModal] = useState<CheckedOutInvoice | null>(null);

  const occupiedRooms = state.rooms.filter((r) => r.status === "occupied");
  const activeRoom = state.activeStayRoomId
    ? state.rooms.find(
        (r) => r.id === state.activeStayRoomId && r.status === "occupied"
      ) || null
    : null;

  const filteredMenu = useMemo(() => {
    return MENU_ITEMS.filter((item) => {
      if (catFilter !== "All" && item.category !== catFilter) return false;
      if (dietFilter === "veg" && !item.isVeg) return false;
      if (dietFilter === "non-veg" && item.isVeg) return false;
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

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = unlockRoomWithPin(roomInput, pinInput);
    if (!ok) {
      setLoginError(
        "Invalid Room Number or 4-digit Guest PIN. Try Room #102 with PIN 1234."
      );
      return;
    }
    setLoginError("");
    setPinInput("");
  };

  const handleDemoLogin = (roomId: string, pin: string) => {
    setRoomInput(roomId);
    setPinInput(pin);
    unlockRoomWithPin(roomId, pin);
    setLoginError("");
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

  const handlePlaceOrder = () => {
    if (!activeRoom || cartItems.length === 0) return;
    const placed = placeFoodOrder({
      targetType: "room",
      targetId: activeRoom.id,
      guestName: activeRoom.guestName || "Suite Guest",
      items: cartItems,
      paymentMethod,
      notes: notes.trim() || undefined,
    });
    setCart({});
    setNotes("");
    showToast(
      paymentMethod === "upi-card"
        ? `Order ${placed.id} sent to Kitchen & Paid via UPI!`
        : `Order ${placed.id} sent to Kitchen & added to Room ${activeRoom.number} Folio!`
    );
  };

  const handleTapService = (tile: (typeof SERVICE_TILES)[number]) => {
    if (!activeRoom) return;
    createServiceRequest({
      roomId: activeRoom.id,
      serviceType: tile.type,
      fee: tile.fee,
    });
    showToast(`Sent "${tile.type}" to Reception & Staff!`);
  };

  const handleTapDoor = () => {
    setDoorUnlocked(true);
    setTimeout(() => setDoorUnlocked(false), 3200);
  };

  const handleCheckOut = () => {
    if (!activeRoom) return;
    const inv = checkOutRoom(activeRoom.id);
    if (inv) setInvoiceModal(inv);
  };

  const folio = activeRoom
    ? calculateRoomFolio(activeRoom, state.orders, state.serviceRequests)
    : null;

  const roomOrders = activeRoom
    ? state.orders.filter(
        (o) => o.targetType === "room" && o.targetId === activeRoom.id
      )
    : [];

  const roomServices = activeRoom
    ? state.serviceRequests.filter((s) => s.roomId === activeRoom.id)
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            className="fixed top-20 right-4 z-50 glass-panel border-cyan-live/50 px-4 py-3 rounded-2xl shadow-cyan-glow flex items-center gap-2 text-xs text-ivory max-w-sm"
          >
            <CheckCircle2 className="w-4 h-4 text-cyan-live shrink-0" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PIN Login Gate */}
      {!activeRoom ? (
        <div className="max-w-xl mx-auto py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel rounded-3xl p-6 sm:p-8 shadow-gold-glow space-y-6"
          >
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-2xl bg-gold/15 border border-gold/40 flex items-center justify-center mx-auto text-gold shadow-gold-glow">
                <Lock className="w-7 h-7" />
              </div>
              <div className="text-xs uppercase tracking-[0.22em] text-gold font-semibold">
                PIN-Protected Guest Portal
              </div>
              <h1 className="font-serif text-3xl text-ivory">
                Unlock Your Digital Room Key
              </h1>
              <p className="text-xs text-slate-400">
                Enter your checked-in Room Number and 4-digit Guest PIN to access your Digital Room Key, In-Room Dining, 1-Tap Concierge, and Live Running Bill.
              </p>
            </div>

            {loginError && (
              <div className="rounded-xl bg-rose-500/15 border border-rose-500/40 px-3.5 py-2.5 text-xs text-rose-200 text-center">
                {loginError}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs text-champagne mb-1.5">
                  Room Number
                </label>
                <select
                  value={roomInput}
                  onChange={(e) => setRoomInput(e.target.value)}
                  className="w-full rounded-xl bg-obsidian border border-gold/30 px-3.5 py-3 text-sm text-white focus:outline-none focus:border-gold"
                >
                  {state.rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      Room {r.number} — {r.name} ({r.status.toUpperCase()})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-champagne mb-1.5">
                  4-Digit Guest PIN
                </label>
                <input
                  type="password"
                  maxLength={4}
                  required
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="••••"
                  className="w-full rounded-xl bg-obsidian border border-gold/30 px-3.5 py-3 text-center font-mono text-xl tracking-[0.5em] text-gold focus:outline-none focus:border-gold"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-gold-gradient text-obsidian font-semibold text-xs shadow-gold-glow hover:brightness-110 flex items-center justify-center gap-2 transition"
              >
                <KeyRound className="w-4 h-4" />
                Unlock My Suite Portal
              </button>
            </form>

            {/* 1-Click Demo Login Helpers */}
            <div className="pt-4 border-t border-white/10 space-y-2.5">
              <div className="text-[11px] uppercase tracking-wider text-slate-400 text-center">
                1-Click Demo Guest Login (For Pitching)
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {occupiedRooms.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleDemoLogin(r.id, r.pinCode || "1234")}
                    className="px-3.5 py-2 rounded-xl bg-cyan-live/15 hover:bg-cyan-live/25 border border-cyan-live/40 text-cyan-live text-xs font-semibold transition"
                  >
                    1-Click Login: Room {r.number} (PIN: {r.pinCode || "1234"})
                  </button>
                ))}
              </div>
              <div className="text-center pt-1">
                <Link
                  href="/rooms"
                  className="text-xs text-gold hover:text-champagne underline underline-offset-4"
                >
                  Need a new check-in? Book a Room first →
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      ) : (
        /* Unlocked Digital Butler Portal */
        <div className="space-y-8">
          {/* Animated Digital Room Key Card */}
          <div className="grid lg:grid-cols-12 gap-6 items-stretch">
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="lg:col-span-7 rounded-3xl bg-gradient-to-br from-gold/25 via-midnight to-obsidian border border-gold/50 p-6 shadow-gold-glow flex flex-col justify-between gap-6 relative overflow-hidden"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.22em] text-cyan-live font-semibold">
                    <Sparkles className="w-3.5 h-3.5" />
                    Active Digital Room Key • {activeRoom.stayPassCode}
                  </div>
                  <h1 className="font-serif text-3xl sm:text-4xl text-ivory mt-1">
                    {activeRoom.number} {activeRoom.name}
                  </h1>
                  <p className="text-xs text-slate-300 mt-1">
                    Guest: <strong className="text-champagne">{activeRoom.guestName}</strong> • PIN:{" "}
                    <span className="font-mono text-gold font-bold">{activeRoom.pinCode}</span> • Check-Out:{" "}
                    <strong>{activeRoom.checkOutDate || "2026-12-10"}</strong>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={logoutStayPortal}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/15 text-xs text-slate-300 hover:text-white hover:bg-white/5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Switch Room
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-gold/20">
                <div className="space-y-1 text-xs">
                  <div className="text-slate-400">Suite Wi-Fi 6 Password</div>
                  <div className="font-mono text-sm text-champagne font-semibold">
                    {activeRoom.wifiPassword}
                  </div>
                </div>

                <motion.button
                  whileTap={{ scale: 0.94 }}
                  type="button"
                  onClick={handleTapDoor}
                  className={`px-6 py-3 rounded-2xl font-semibold text-xs flex items-center gap-2 transition shadow-lg ${
                    doorUnlocked
                      ? "bg-emerald-400 text-obsidian shadow-[0_0_25px_rgba(52,211,153,0.7)]"
                      : "bg-gold-gradient text-obsidian shadow-gold-glow"
                  }`}
                >
                  {doorUnlocked ? (
                    <>
                      <Unlock className="w-4 h-4 animate-bounce" />
                      Suite Door Unlocked! Welcome In
                    </>
                  ) : (
                    <>
                      <KeyRound className="w-4 h-4" />
                      Tap to Unlock Suite Door
                    </>
                  )}
                </motion.button>
              </div>
            </motion.div>

            {/* Live Running Folio Card */}
            {folio && (
              <div className="lg:col-span-5 glass-panel rounded-3xl p-6 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
                    <div>
                      <div className="text-[10px] uppercase tracking-widest text-gold font-semibold">
                        Live Running Folio
                      </div>
                      <h2 className="font-serif text-xl text-ivory flex items-center gap-2">
                        <Receipt className="w-4 h-4 text-gold" />
                        Room {activeRoom.number} Bill
                      </h2>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-semibold">
                      LIVE SYNC
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between text-slate-300">
                      <span>
                        Room Nights ({activeRoom.nights}N × {formatINR(activeRoom.ratePerNight)})
                      </span>
                      <span className="text-white">{formatINR(folio.roomCharge)}</span>
                    </div>
                    <div className="flex justify-between text-slate-300">
                      <span>Food Added to Room Bill (Due)</span>
                      <span className="text-white">{formatINR(folio.foodDue)}</span>
                    </div>
                    <div className="flex justify-between text-emerald-400">
                      <span>Food Paid via UPI</span>
                      <span>{formatINR(folio.foodPaid)} (PAID)</span>
                    </div>
                    <div className="flex justify-between text-slate-300">
                      <span>Concierge Services</span>
                      <span className="text-white">{formatINR(folio.serviceCharges)}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>GST (12% Room / 5% Due Food)</span>
                      <span>{formatINR(folio.roomGst + folio.foodGst)}</span>
                    </div>
                    <div className="flex justify-between items-baseline pt-2 border-t border-gold/25">
                      <span className="font-semibold text-champagne">Balance Due</span>
                      <span className="font-serif text-2xl text-gold">
                        {formatINR(folio.netPayable)}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCheckOut}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-300 text-obsidian font-bold text-xs flex items-center justify-center gap-2 hover:brightness-110 transition"
                >
                  <FileText className="w-4 h-4" />
                  One-Click Check-Out &amp; GST Invoice
                </button>
              </div>
            )}
          </div>

          {/* 1-Tap Room Services */}
          <div className="glass-panel rounded-3xl p-5 sm:p-6">
            <h2 className="font-serif text-2xl text-champagne flex items-center gap-2 mb-4">
              <ConciergeBell className="w-5 h-5 text-gold" />
              1-Tap Room Services (Zero Calls to Reception)
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {SERVICE_TILES.map((tile) => {
                const Icon = tile.icon;
                return (
                  <motion.button
                    key={tile.type}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    onClick={() => handleTapService(tile)}
                    className="rounded-2xl bg-obsidian/75 hover:bg-gold/10 border border-white/10 hover:border-gold/40 p-3.5 text-left transition"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <Icon className="w-4 h-4 text-gold" />
                      <span className="text-[10px] text-slate-400">
                        {tile.fee === 0 ? "Free" : formatINR(tile.fee)}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-white leading-snug">
                      {tile.type}
                    </div>
                    <div className="text-[10px] text-cyan-live mt-1">
                      ETA ~{tile.eta}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Order Food to Room + Active Status */}
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif text-2xl text-champagne flex items-center gap-2">
                  <UtensilsCrossed className="w-5 h-5 text-gold" />
                  In-Room Dining Menu
                </h2>
                <div className="inline-flex p-1 rounded-xl bg-obsidian border border-white/10">
                  {(["all", "veg", "non-veg"] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDietFilter(d)}
                      className={`px-3 py-1 rounded-lg text-xs font-medium ${
                        dietFilter === d
                          ? "bg-gold text-obsidian font-semibold"
                          : "text-slate-400"
                      }`}
                    >
                      {d === "all" ? "All" : d === "veg" ? "● Veg" : "▲ Non-Veg"}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1">
                {MENU_CATS.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCatFilter(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${
                      catFilter === cat
                        ? "bg-gold-gradient text-obsidian font-semibold"
                        : "bg-obsidian/70 border border-white/10 text-slate-300"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {filteredMenu.map((item) => {
                  const qty = cart[item.id] || 0;
                  return (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-obsidian/75 border border-white/10 overflow-hidden flex flex-col justify-between"
                    >
                      <div className="flex gap-3 p-3">
                        <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0">
                          <SmartImage
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`w-2 h-2 rounded-full ${
                                item.isVeg ? "bg-emerald-400" : "bg-rose-500"
                              }`}
                            />
                            <span className="text-[10px] text-gold uppercase font-semibold">
                              {item.category}
                            </span>
                          </div>
                          <h3 className="font-serif text-base text-white truncate">
                            {item.name}
                          </h3>
                          <p className="text-[11px] text-slate-400 line-clamp-2">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      <div className="px-3 pb-3 flex items-center justify-between">
                        <span className="font-serif text-base text-gold font-semibold">
                          {formatINR(item.price)}
                        </span>
                        {qty === 0 ? (
                          <button
                            type="button"
                            onClick={() => handleQty(item.id, 1)}
                            className="px-3.5 py-1.5 rounded-xl bg-gold/15 hover:bg-gold hover:text-obsidian border border-gold/40 text-champagne text-xs font-semibold transition"
                          >
                            + Add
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
            </div>

            {/* Cart + Live Order Feed */}
            <div className="lg:col-span-4 space-y-6">
              <div className="glass-panel rounded-3xl p-5 space-y-4">
                <h3 className="font-serif text-lg text-champagne flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-gold" />
                  Room {activeRoom.number} Order Tray
                </h3>

                {cartItems.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-4 border border-dashed border-white/10 rounded-2xl">
                    Add dishes from the menu to order directly to your suite.
                  </p>
                ) : (
                  <div className="space-y-3">
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {cartItems.map((ci) => (
                        <div
                          key={ci.menuItemId}
                          className="flex justify-between text-xs bg-obsidian/70 rounded-xl px-3 py-2"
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

                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Chef notes (less spicy, balcony serve...)"
                      className="w-full rounded-xl bg-obsidian border border-white/10 px-3 py-2 text-xs text-white"
                    />

                    <div className="space-y-2">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod("room-bill")}
                        className={`w-full p-2.5 rounded-xl border text-left text-xs flex items-center justify-between ${
                          paymentMethod === "room-bill"
                            ? "bg-gold/15 border-gold text-champagne"
                            : "bg-obsidian/70 border-white/10 text-slate-400"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <BedDouble className="w-3.5 h-3.5 text-gold" />
                          Add to Room Running Bill
                        </span>
                        <span className="text-[10px]">Pay at Checkout</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMethod("upi-card")}
                        className={`w-full p-2.5 rounded-xl border text-left text-xs flex items-center justify-between ${
                          paymentMethod === "upi-card"
                            ? "bg-cyan-live/15 border-cyan-live text-cyan-live"
                            : "bg-obsidian/70 border-white/10 text-slate-400"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <CreditCard className="w-3.5 h-3.5" />
                          Pay Now via UPI
                        </span>
                        <span className="text-[10px] font-bold">Instant PAID</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handlePlaceOrder}
                      className="w-full py-3 rounded-xl bg-gold-gradient text-obsidian font-semibold text-xs shadow-gold-glow"
                    >
                      Confirm Order • {formatINR(cartTotal)}
                    </button>
                  </div>
                )}
              </div>

              <div className="glass-panel rounded-3xl p-5 space-y-3">
                <h4 className="font-serif text-base text-champagne flex items-center gap-2">
                  <Clock className="w-4 h-4 text-cyan-live" />
                  Live Room Orders &amp; Service Feed
                </h4>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {roomOrders.map((o) => (
                    <div
                      key={o.id}
                      className="rounded-xl bg-obsidian/75 border border-white/10 p-3 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-champagne">{o.id}</span>
                        <span className="px-2 py-0.5 rounded-full bg-cyan-live/15 text-cyan-live text-[10px] uppercase font-bold">
                          {o.kitchenStatus}
                        </span>
                      </div>
                      <div className="text-slate-300">
                        {o.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}
                      </div>
                      <div className="flex justify-between text-[10px] text-slate-500">
                        <span>{o.paymentStatus === "paid" ? "PAID (UPI)" : "Added to Folio"}</span>
                        <span className="text-gold font-semibold">
                          {formatINR(o.subtotal)}
                        </span>
                      </div>
                    </div>
                  ))}
                  {roomServices.map((s) => (
                    <div
                      key={s.id}
                      className="rounded-xl bg-obsidian/75 border border-cyan-live/20 p-3 text-xs flex items-center justify-between"
                    >
                      <div>
                        <div className="text-white font-medium">{s.serviceType}</div>
                        <div className="text-[10px] text-slate-400">
                          {s.assignedTo ? `Assigned to ${s.assignedTo}` : "Queued"} •{" "}
                          {formatTimeAgo(s.createdAt)}
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-gold/15 text-champagne text-[10px] uppercase">
                        {s.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Checkout GST Invoice & WhatsApp Review Modal */}
      <AnimatePresence>
        {invoiceModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/85 backdrop-blur-md p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-panel w-full max-w-2xl rounded-3xl p-6 shadow-gold-glow my-8"
            >
              <div className="flex items-start justify-between border-b border-white/10 pb-4 mb-4">
                <div>
                  <div className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
                    Check-Out Complete • Room Marked Needs Cleaning
                  </div>
                  <h3 className="font-serif text-2xl text-champagne">
                    GST Invoice &amp; WhatsApp Review Message
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setInvoiceModal(null)}
                  className="p-2 rounded-full border border-white/10 text-slate-400 no-print"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="rounded-2xl bg-obsidian/90 border border-gold/25 p-5 space-y-2 text-xs">
                <div className="flex justify-between border-b border-white/10 pb-2">
                  <div>
                    <div className="font-serif text-lg text-champagne">
                      {state.brand.hotelName}
                    </div>
                    <div className="text-slate-400">{state.brand.city}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-white">{invoiceModal.invoiceNumber}</div>
                    <div className="text-slate-400">
                      {invoiceModal.guestName} ({invoiceModal.roomNumber})
                    </div>
                  </div>
                </div>
                <div className="flex justify-between">
                  <span>Suite Nights ({invoiceModal.nights} × {formatINR(invoiceModal.ratePerNight)})</span>
                  <span>{formatINR(invoiceModal.roomCharge)}</span>
                </div>
                <div className="flex justify-between">
                  <span>In-Room Dining (On Folio)</span>
                  <span>{formatINR(invoiceModal.foodDue)}</span>
                </div>
                <div className="flex justify-between text-emerald-400">
                  <span>Dining Paid via UPI</span>
                  <span>{formatINR(invoiceModal.foodPaid)} (PAID)</span>
                </div>
                <div className="flex justify-between">
                  <span>Services &amp; Cab</span>
                  <span>{formatINR(invoiceModal.serviceCharges)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>GST (12% Room / 5% Food)</span>
                  <span>{formatINR(invoiceModal.roomGst + invoiceModal.foodGst)}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-gold pt-2 border-t border-white/10">
                  <span>Net Payable Settled</span>
                  <span>{formatINR(invoiceModal.netPayable)}</span>
                </div>
              </div>

              <div className="mt-4 rounded-2xl bg-emerald-950/35 border border-emerald-500/30 p-4 space-y-2 text-xs">
                <div className="flex items-center gap-2 text-emerald-300 font-semibold">
                  <MessageCircle className="w-4 h-4" />
                  Automated WhatsApp Dispatch Preview
                </div>
                <p className="text-slate-300">
                  &ldquo;Namaste {invoiceModal.guestName}! Your bill {invoiceModal.invoiceNumber} ({formatINR(invoiceModal.netPayable)}) at {state.brand.hotelName} is settled. Tap to leave a 5-Star Google Review &amp; claim 20% off with code <strong className="text-gold">{invoiceModal.loyaltyCoupon}</strong>!&rdquo;
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gold/20 text-champagne">
                    <Star className="w-3 h-3 fill-gold text-gold" /> 5-Star Review Link
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-cyan-live/15 text-cyan-live">
                    <Gift className="w-3 h-3" /> {invoiceModal.loyaltyCoupon} (20% Off)
                  </span>
                </div>
              </div>

              <div className="mt-5 flex justify-end gap-3 no-print">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-gold/35 text-champagne text-xs"
                >
                  <Printer className="w-4 h-4" /> Print Bill
                </button>
                <button
                  type="button"
                  onClick={() => setInvoiceModal(null)}
                  className="px-5 py-2 rounded-xl bg-gold-gradient text-obsidian font-semibold text-xs"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
