"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Award,
  BedDouble,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  Heart,
  History,
  Minus,
  Plus,
  QrCode,
  Receipt,
  ShoppingBag,
  Sparkles,
  Star,
  Tag,
  UserCheck,
  UtensilsCrossed,
  X,
} from "lucide-react";
import SmartImage from "@/components/SmartImage";
import { useTapServe } from "@/context/TapServeContext";
import { ROOM_CODES, TABLE_CODES } from "@/data/tapserveSeed";
import {
  DirectRoomBooking,
  GuestProfile,
  OrderCartItem,
  OrderStage,
  PaymentChannel,
  TapServeOrder,
} from "@/types/tapserve";
import { formatINR } from "@/utils/formatters";
import { playLuxuryChime } from "@/utils/tapServeAudio";

const CATEGORIES = [
  "All",
  "Royal Starters",
  "Main Course",
  "Artisanal Breads",
  "Desserts",
  "Beverages",
] as const;

const STAGES: { key: OrderStage; label: string }[] = [
  { key: "placed", label: "Placed" },
  { key: "accepted", label: "Accepted" },
  { key: "preparing", label: "Cooking" },
  { key: "ready", label: "Ready" },
  { key: "served", label: "Served" },
];

function CustomerPanelInner() {
  const searchParams = useSearchParams();
  const {
    state,
    soundEnabled,
    findGuestByContact,
    placeOrder,
    payOrder,
    createBooking,
    boostGoogleReview,
  } = useTapServe();

  const qpTable = searchParams.get("table");
  const qpRoom = searchParams.get("room");

  const [sourceType, setSourceType] = useState<"table" | "room">(
    qpRoom ? "room" : "table"
  );
  const [sourceCode, setSourceCode] = useState<string>(
    qpRoom
      ? qpRoom.toUpperCase()
      : qpTable
      ? qpTable.toUpperCase()
      : "T1"
  );

  useEffect(() => {
    if (qpRoom) {
      setSourceType("room");
      setSourceCode(qpRoom.toUpperCase());
    } else if (qpTable) {
      setSourceType("table");
      setSourceCode(qpTable.toUpperCase());
    }
  }, [qpTable, qpRoom]);

  const [activeTab, setActiveTab] = useState<"dining" | "booking">("dining");
  const [catFilter, setCatFilter] = useState<string>("All");
  const [dietFilter, setDietFilter] = useState<"all" | "veg" | "non-veg">("all");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [specialNotes, setSpecialNotes] = useState("");
  const [couponInput, setCouponInput] = useState("BARSO5");
  const [appliedCouponCode, setAppliedCouponCode] = useState<string>("BARSO5");
  const [couponFeedback, setCouponFeedback] = useState<string | null>(null);
  const [paymentChannel, setPaymentChannel] = useState<PaymentChannel>("upi");

  // Guest Recognition Profile
  const [guestName, setGuestName] = useState("");
  const [guestMobile, setGuestMobile] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [recognizedGuest, setRecognizedGuest] = useState<GuestProfile | null>(
    null
  );
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  // Room/Banquet Booking Tab
  const [bookRoomType, setBookRoomType] =
    useState<DirectRoomBooking["roomType"]>("Jharokha@Rani Mahal");
  const [bookCheckIn, setBookCheckIn] = useState("2026-12-18");
  const [bookCheckOut, setBookCheckOut] = useState("2026-12-20");
  const [bookGuests, setBookGuests] = useState(2);
  const [bookNotes, setBookNotes] = useState("");
  const [bookingConfirmedId, setBookingConfirmedId] = useState<string | null>(
    null
  );

  // Active Order / Payment / Receipt / Review Booster
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [upiModalOrder, setUpiModalOrder] = useState<TapServeOrder | null>(null);
  const [reviewBoosterOpen, setReviewBoosterOpen] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // Auto-recognize guest whenever mobile or email changes
  useEffect(() => {
    const match =
      findGuestByContact(guestMobile) || findGuestByContact(guestEmail);
    if (match) {
      setRecognizedGuest(match);
      if (!guestName) setGuestName(match.name);
      if (!guestMobile) setGuestMobile(match.mobile);
      if (!guestEmail) setGuestEmail(match.email);
    } else {
      setRecognizedGuest(null);
    }
  }, [guestMobile, guestEmail, guestName, findGuestByContact]);

  const loadDemoGuest = (contact: string) => {
    const match = findGuestByContact(contact);
    if (match) {
      setGuestName(match.name);
      setGuestMobile(match.mobile);
      setGuestEmail(match.email);
      setRecognizedGuest(match);
      setProfileModalOpen(false);
    }
  };

  const sourceBannerText =
    sourceType === "table"
      ? `Welcome to Table ${sourceCode.replace(/^T/i, "")}`
      : `Room ${sourceCode.replace(/^R/i, "")} — In-Room Dining`;

  const filteredMenu = useMemo(() => {
    return state.menu.filter((item) => {
      if (catFilter !== "All" && item.category !== catFilter) return false;
      if (dietFilter === "veg" && !item.isVeg) return false;
      if (dietFilter === "non-veg" && item.isVeg) return false;
      return true;
    });
  }, [state.menu, catFilter, dietFilter]);

  const cartItems: OrderCartItem[] = useMemo(() => {
    return Object.entries(cart)
      .filter(([, q]) => q > 0)
      .map(([id, qty]) => {
        const item = state.menu.find((m) => m.id === id);
        if (!item) return null;
        return {
          menuItemId: item.id,
          name: item.name,
          qty,
          unitPrice: item.price,
          isVeg: item.isVeg,
        };
      })
      .filter((x): x is OrderCartItem => x !== null);
  }, [cart, state.menu]);

  const subtotal = cartItems.reduce((s, i) => s + i.unitPrice * i.qty, 0);

  const activeCoupon = state.coupons.find(
    (c) =>
      c.active &&
      c.code.toUpperCase() === appliedCouponCode.toUpperCase() &&
      subtotal >= c.minOrder
  );

  const discountAmount = activeCoupon
    ? activeCoupon.type === "percent"
      ? Math.round((subtotal * activeCoupon.value) / 100)
      : Math.min(subtotal, activeCoupon.value)
    : 0;

  const netBeforeTax = Math.max(0, subtotal - discountAmount);
  const gstAmount = Math.round(netBeforeTax * 0.05);
  const grandTotal = netBeforeTax + gstAmount;

  const handleQty = (id: string, delta: number) => {
    setCart((prev) => {
      const next = Math.max(0, (prev[id] || 0) + delta);
      if (next === 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const handleReorderFavorite = (dishName: string) => {
    const found = state.menu.find((m) => m.name === dishName && m.available);
    if (found) {
      handleQty(found.id, 1);
    }
  };

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    const match = state.coupons.find((c) => c.code.toUpperCase() === code);
    if (!match) {
      setCouponFeedback("Coupon not found.");
      setAppliedCouponCode("");
      return;
    }
    if (!match.active) {
      setCouponFeedback("This coupon is currently paused by Manager.");
      setAppliedCouponCode("");
      return;
    }
    if (subtotal < match.minOrder) {
      setCouponFeedback(
        `Minimum order ${formatINR(match.minOrder)} required for ${match.code}.`
      );
      setAppliedCouponCode("");
      return;
    }
    setAppliedCouponCode(match.code);
    setCouponFeedback(`Applied ${match.code} — ${match.description}!`);
  };

  const handlePlaceOrder = (payNow: boolean) => {
    if (cartItems.length === 0) return;
    if (!guestName.trim() || !guestMobile.trim()) {
      setProfileModalOpen(true);
      return;
    }

    const res = placeOrder({
      sourceType,
      sourceCode,
      guestName: guestName.trim(),
      guestMobile: guestMobile.trim(),
      guestEmail: guestEmail.trim() || "guest@grandbarso.in",
      items: cartItems,
      couponCode: appliedCouponCode,
      specialNotes: specialNotes.trim() || undefined,
      paymentChannel,
      payNow,
    });

    playLuxuryChime("success", soundEnabled);
    setCart({});
    setSpecialNotes("");
    setActiveOrderId(res.orderId);

    if (payNow) {
      const placedObj = {
        id: res.orderId,
        sourceType,
        sourceCode,
        sourceLabel: sourceType === "table" ? `Table ${sourceCode}` : `Room ${sourceCode}`,
        guestName: guestName.trim(),
        guestMobile: guestMobile.trim(),
        guestEmail: guestEmail.trim(),
        items: cartItems,
        subtotal,
        discountAmount,
        gstAmount,
        totalAmount: res.totalAmount,
        stage: "placed" as const,
        paymentStatus: "paid" as const,
        paymentChannel,
        createdAt: new Date().toISOString(),
      };
      setUpiModalOrder(placedObj);
    }
  };

  const currentOrdersForSource = useMemo(() => {
    return state.orders.filter(
      (o) =>
        o.id === activeOrderId ||
        (o.sourceType === sourceType &&
          o.sourceCode.toUpperCase() === sourceCode.toUpperCase())
    );
  }, [state.orders, activeOrderId, sourceType, sourceCode]);

  const trackedOrder =
    state.orders.find((o) => o.id === activeOrderId) ||
    currentOrdersForSource[0] ||
    null;

  const guestOrderHistory = useMemo(() => {
    if (!recognizedGuest) return [];
    const phoneDigits = recognizedGuest.mobile.replace(/\D/g, "").slice(-10);
    return state.orders.filter(
      (o) => o.guestMobile.replace(/\D/g, "").slice(-10) === phoneDigits
    );
  }, [recognizedGuest, state.orders]);

  const downloadReceipt = (order: TapServeOrder) => {
    const lines = [
      `${state.brand.hotelName} — TapServe Digital Tax Receipt`,
      `Order ID: ${order.id}`,
      `Location: ${order.sourceLabel}`,
      `Guest: ${order.guestName} (${order.guestMobile})`,
      `-----------------------------------------`,
      ...order.items.map(
        (i) => `${i.qty} x ${i.name} = ${formatINR(i.unitPrice * i.qty)}`
      ),
      `-----------------------------------------`,
      `Subtotal: ${formatINR(order.subtotal)}`,
      `Discount (${order.couponApplied || "None"}): -${formatINR(order.discountAmount)}`,
      `GST (5%): ${formatINR(order.gstAmount)}`,
      `Total Payable: ${formatINR(order.totalAmount)}`,
      `Payment: ${order.paymentStatus.toUpperCase()} (${order.paymentChannel.toUpperCase()})`,
    ].join("\n");

    const blob = new Blob([lines], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${order.id}-receipt.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const rateMap: Record<DirectRoomBooking["roomType"], number> = {
      "Jharokha@Rani Mahal": 22500,
      "Heritage Deluxe Suite": 12500,
      "Family Courtyard Villa": 36000,
      "Royal Darbar Banquet / Lawn": 185000,
    };
    const nights = Math.max(
      1,
      Math.round(
        (new Date(bookCheckOut).getTime() - new Date(bookCheckIn).getTime()) /
          86400000
      ) || 1
    );
    const est =
      bookRoomType === "Royal Darbar Banquet / Lawn"
        ? rateMap[bookRoomType]
        : rateMap[bookRoomType] * nights;

    const bk = createBooking({
      guestName: guestName.trim() || "Guest Inquiry",
      guestMobile: guestMobile.trim() || "9829012345",
      guestEmail: guestEmail.trim() || "guest@grandbarso.in",
      roomType: bookRoomType,
      roomCode: sourceType === "room" ? sourceCode : "R101",
      checkInDate: bookCheckIn,
      checkOutDate: bookCheckOut,
      guests: bookGuests,
      estimatedAmount: est,
      notes: bookNotes.trim() || undefined,
    });
    setBookingConfirmedId(bk.id);
    playLuxuryChime("success", soundEnabled);
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Top QR Context Banner */}
      <div className="glass-panel rounded-3xl p-5 sm:p-6 shadow-gold-glow flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-cyan-live font-semibold">
            <QrCode className="w-3.5 h-3.5" />
            TapServe QR Detected • {state.brand.hotelName}
          </div>
          <h1 className="font-serif text-2xl sm:text-4xl text-white">
            {sourceBannerText}
          </h1>
          <p className="text-xs text-slate-300">
            Zero third-party commission • Real-time kitchen sync • Instant 5% TapServe direct discount
          </p>
        </div>

        {/* Quick Table / Room Switcher + Guest Profile Button */}
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={`${sourceType}:${sourceCode}`}
            onChange={(e) => {
              const [t, c] = e.target.value.split(":");
              setSourceType(t as "table" | "room");
              setSourceCode(c);
            }}
            className="rounded-xl bg-obsidian border border-gold/40 px-3 py-2 text-xs text-champagne font-semibold"
          >
            <optgroup label="Dining Tables (T1–T15)">
              {TABLE_CODES.map((tc) => (
                <option key={tc} value={`table:${tc}`}>
                  Table {tc.slice(1)} ({tc})
                </option>
              ))}
            </optgroup>
            <optgroup label="Hotel Rooms (R101–R132)">
              {ROOM_CODES.map((rc) => (
                <option key={rc} value={`room:${rc}`}>
                  Room {rc.slice(1)} ({rc})
                </option>
              ))}
            </optgroup>
          </select>

          <button
            type="button"
            onClick={() => setProfileModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gold/15 hover:bg-gold/25 border border-gold/45 text-champagne text-xs font-semibold transition"
          >
            <UserCheck className="w-4 h-4 text-gold" />
            {recognizedGuest
              ? `${recognizedGuest.name} (${recognizedGuest.tier})`
              : guestName
              ? guestName
              : "Guest Login / Loyalty"}
          </button>
        </div>
      </div>

      {/* Returning Guest Recognition Card */}
      {recognizedGuest ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="luxury-white-card rounded-3xl p-5 sm:p-6 grid lg:grid-cols-12 gap-5 items-center"
        >
          <div className="lg:col-span-5 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0C1220] text-[#EAD9A6] text-[10px] font-bold uppercase tracking-wider">
              <Award className="w-3.5 h-3.5 text-[#C6A65A]" />
              {recognizedGuest.tier} Tier Digital Loyalty Card
            </div>
            <h2 className="font-serif text-2xl text-[#0C1220]">
              Welcome back, {recognizedGuest.name}!
            </h2>
            <p className="text-xs text-slate-600">
              {recognizedGuest.visitCount} Royal Visits •{" "}
              <strong className="text-[#9b7d39]">
                {recognizedGuest.points} Points
              </strong>{" "}
              • Lifetime Spend {formatINR(recognizedGuest.totalSpent)}
            </p>
          </div>

          <div className="lg:col-span-7 space-y-2.5">
            <div className="text-xs font-bold text-[#0C1220] flex items-center gap-1.5">
              <Heart className="w-3.5 h-3.5 text-rose-600 fill-rose-600" />
              Your Previous Favorite Dishes (1-Tap Reorder):
            </div>
            <div className="flex flex-wrap gap-2">
              {recognizedGuest.favoriteDishes.map((fav) => (
                <button
                  key={fav}
                  type="button"
                  onClick={() => handleReorderFavorite(fav)}
                  className="px-3 py-1.5 rounded-full bg-[#0C1220] text-white hover:bg-[#C6A65A] hover:text-[#0C1220] text-xs font-medium transition"
                >
                  + {fav}
                </button>
              ))}
            </div>
            {guestOrderHistory.length > 0 && (
              <div className="text-[11px] text-slate-600 flex items-center gap-1.5 pt-1">
                <History className="w-3.5 h-3.5 text-[#9b7d39]" />
                Recent Order: {guestOrderHistory[0].id} ({guestOrderHistory[0].items.map((i) => i.name).join(", ")})
              </div>
            )}
          </div>
        </motion.div>
      ) : (
        <div className="glass-hud rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-slate-200 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-gold" />
            Returning guest? Enter your mobile or tap a quick demo profile to unlock Loyalty Points &amp; Order History:
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => loadDemoGuest("9811472019")}
              className="px-3 py-1.5 rounded-lg bg-gold/20 hover:bg-gold hover:text-obsidian border border-gold/40 text-champagne font-semibold transition"
            >
              Demo: Aarav Sharma (Gold)
            </button>
            <button
              type="button"
              onClick={() => loadDemoGuest("9920188342")}
              className="px-3 py-1.5 rounded-lg bg-cyan-live/15 hover:bg-cyan-live hover:text-obsidian border border-cyan-live/40 text-cyan-live font-semibold transition"
            >
              Demo: Priya Verma (Platinum)
            </button>
          </div>
        </div>
      )}

      {/* Live Order Status Tracker */}
      {trackedOrder && (
        <div className="glass-panel rounded-3xl p-5 sm:p-6 border-gold/45 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs uppercase tracking-wider text-cyan-live font-semibold">
                Live Order Status Tracker • {trackedOrder.id} ({trackedOrder.sourceLabel})
              </div>
              <div className="font-serif text-xl text-white mt-0.5">
                {trackedOrder.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  trackedOrder.paymentStatus === "paid"
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                    : "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                }`}
              >
                {trackedOrder.paymentStatus === "paid" ? "PAID" : "PAYMENT PENDING"}
              </span>
              {trackedOrder.paymentStatus === "pending" && (
                <button
                  type="button"
                  onClick={() => {
                    payOrder(trackedOrder.id, "upi");
                    setUpiModalOrder({ ...trackedOrder, paymentStatus: "paid" });
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-gold-gradient text-obsidian font-semibold text-xs"
                >
                  Pay Now ({formatINR(trackedOrder.totalAmount)})
                </button>
              )}
              <button
                type="button"
                onClick={() => downloadReceipt(trackedOrder)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/15 text-xs text-slate-200 hover:border-gold"
              >
                <Download className="w-3.5 h-3.5" /> Receipt
              </button>
            </div>
          </div>

          {/* 5-Step Progress */}
          <div className="grid grid-cols-5 gap-2 pt-2">
            {STAGES.map((st, idx) => {
              const currentIdx = STAGES.findIndex(
                (s) => s.key === trackedOrder.stage
              );
              const done = idx <= currentIdx;
              const isCurrent = idx === currentIdx;
              return (
                <div key={st.key} className="space-y-1.5 text-center">
                  <div
                    className={`h-2 rounded-full transition-all ${
                      done
                        ? isCurrent
                          ? "bg-cyan-live shadow-cyan-glow animate-pulse"
                          : "bg-gold"
                        : "bg-white/10"
                    }`}
                  />
                  <div
                    className={`text-[10px] sm:text-xs font-semibold ${
                      done ? "text-champagne" : "text-slate-500"
                    }`}
                  >
                    {st.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Mode Tabs: Digital Menu vs Direct Room/Banquet Booking */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("dining")}
          className={`px-5 py-2.5 rounded-full text-xs font-semibold flex items-center gap-2 transition ${
            activeTab === "dining"
              ? "bg-gold-gradient text-obsidian shadow-gold-glow"
              : "glass-panel text-slate-200"
          }`}
        >
          <UtensilsCrossed className="w-4 h-4" />
          Digital Menu &amp; Ordering
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("booking")}
          className={`px-5 py-2.5 rounded-full text-xs font-semibold flex items-center gap-2 transition ${
            activeTab === "booking"
              ? "bg-gold-gradient text-obsidian shadow-gold-glow"
              : "glass-panel text-slate-200"
          }`}
        >
          <BedDouble className="w-4 h-4" />
          Direct Room &amp; Banquet Booking
        </button>
      </div>

      {activeTab === "dining" ? (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Menu Grid (8 cols) */}
          <div className="lg:col-span-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2 overflow-x-auto pb-1">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCatFilter(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${
                      catFilter === cat
                        ? "bg-gold text-obsidian font-semibold"
                        : "glass-panel text-slate-300"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="inline-flex p-1 rounded-xl bg-midnight border border-gold/25">
                {(["all", "veg", "non-veg"] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDietFilter(d)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium ${
                      dietFilter === d
                        ? "bg-gold text-obsidian font-semibold"
                        : "text-slate-300"
                    }`}
                  >
                    {d === "all" ? "All" : d === "veg" ? "● Veg" : "▲ Non-Veg"}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {filteredMenu.map((item) => {
                const qty = cart[item.id] || 0;
                const inflatedMrp = Math.round(item.price * 1.1);
                return (
                  <div
                    key={item.id}
                    className={`luxury-white-card rounded-3xl overflow-hidden flex flex-col justify-between ${
                      !item.available ? "opacity-55 grayscale" : ""
                    }`}
                  >
                    <div>
                      <div className="h-40 relative overflow-hidden">
                        <SmartImage
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                        <span
                          className={`absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/95 ${
                            item.isVeg ? "text-emerald-700" : "text-rose-700"
                          }`}
                        >
                          {item.isVeg ? "● PURE VEG" : "▲ NON-VEG"}
                        </span>
                        {item.aiTag && (
                          <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-[#0C1220]/90 text-[#EAD9A6] text-[10px] font-semibold">
                            ✦ {item.aiTag}
                          </span>
                        )}
                      </div>

                      <div className="p-4 space-y-1.5">
                        <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-[#9b7d39] font-bold">
                          <span>{item.category}</span>
                          <span className="inline-flex items-center gap-1 text-slate-500">
                            <Clock className="w-3 h-3" /> {item.prepTimeMins}m
                          </span>
                        </div>
                        <h3 className="font-serif text-lg font-semibold text-[#0C1220]">
                          {item.name}
                        </h3>
                        <p className="text-xs text-slate-600 line-clamp-2">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <div className="p-4 pt-0 flex items-center justify-between">
                      <div>
                        <div className="flex items-baseline gap-2">
                          <span className="font-serif text-lg font-bold text-[#0C1220]">
                            {formatINR(item.price)}
                          </span>
                          {state.formula105Enabled && (
                            <span className="text-xs line-through text-slate-400">
                              {formatINR(inflatedMrp)}
                            </span>
                          )}
                        </div>
                        {state.formula105Enabled && (
                          <div className="text-[10px] font-semibold text-emerald-700">
                            Direct 105/110 Saving Active
                          </div>
                        )}
                      </div>

                      {!item.available ? (
                        <span className="px-3 py-1.5 rounded-xl bg-slate-200 text-slate-600 text-xs font-semibold">
                          Sold Out
                        </span>
                      ) : qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => handleQty(item.id, 1)}
                          className="px-4 py-2 rounded-xl bg-[#0C1220] hover:bg-[#C6A65A] hover:text-[#0C1220] text-white text-xs font-semibold transition"
                        >
                          + Add
                        </button>
                      ) : (
                        <div className="inline-flex items-center gap-2 bg-[#0C1220] text-white rounded-xl px-2.5 py-1.5">
                          <button
                            type="button"
                            onClick={() => handleQty(item.id, -1)}
                            className="p-0.5 text-[#EAD9A6]"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-bold min-w-[16px] text-center">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleQty(item.id, 1)}
                            className="p-0.5 text-[#EAD9A6]"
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

          {/* Smart Billing & Checkout (4 cols) */}
          <div className="lg:col-span-4 glass-panel rounded-3xl p-5 sticky top-24 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="font-serif text-xl text-champagne flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-gold" />
                Smart Checkout
              </h2>
              <span className="text-xs text-cyan-live font-semibold">
                {sourceCode}
              </span>
            </div>

            {cartItems.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center border border-dashed border-white/15 rounded-2xl">
                Add royal dishes to unlock instant coupons &amp; live kitchen tracking.
              </p>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {cartItems.map((ci) => (
                    <div
                      key={ci.menuItemId}
                      className="flex items-center justify-between text-xs bg-obsidian/80 rounded-xl px-3 py-2"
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
                  value={specialNotes}
                  onChange={(e) => setSpecialNotes(e.target.value)}
                  placeholder="Special cooking notes (Jain, extra spicy...)"
                  className="w-full rounded-xl bg-obsidian border border-white/15 px-3 py-2 text-xs text-white"
                />

                {/* Live Coupon Input */}
                <div className="space-y-1.5">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="w-3.5 h-3.5 text-gold absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="Coupon (BARSO5 / WELCOME10)"
                        className="w-full rounded-xl bg-obsidian border border-gold/30 pl-8 pr-3 py-2 text-xs text-white uppercase"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="px-3.5 py-2 rounded-xl bg-gold/20 border border-gold/40 text-champagne text-xs font-semibold hover:bg-gold hover:text-obsidian transition"
                    >
                      Apply
                    </button>
                  </div>
                  {couponFeedback && (
                    <div className="text-[11px] text-emerald-300">
                      {couponFeedback}
                    </div>
                  )}
                </div>

                {/* Bill Breakdown */}
                <div className="rounded-2xl bg-obsidian/85 border border-gold/20 p-3.5 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span>Subtotal</span>
                    <span>{formatINR(subtotal)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Discount ({activeCoupon?.code})</span>
                      <span>-{formatINR(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-400">
                    <span>GST (5%)</span>
                    <span>{formatINR(gstAmount)}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-gold pt-2 border-t border-white/10">
                    <span>Total Payable</span>
                    <span>{formatINR(grandTotal)}</span>
                  </div>
                </div>

                {/* Payment Channel */}
                <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                  {(
                    [
                      { id: "upi", label: "UPI Pay" },
                      { id: "cash", label: "Cash / Card" },
                      { id: "room-folio", label: "Room Bill" },
                    ] as const
                  ).map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setPaymentChannel(ch.id)}
                      className={`py-2 rounded-xl border font-medium transition ${
                        paymentChannel === ch.id
                          ? "bg-gold/20 border-gold text-champagne"
                          : "bg-obsidian/70 border-white/10 text-slate-400"
                      }`}
                    >
                      {ch.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handlePlaceOrder(false)}
                    className="py-3 rounded-xl border border-gold/45 text-champagne font-semibold text-xs hover:bg-gold/15 transition"
                  >
                    Place Order
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePlaceOrder(true)}
                    className="py-3 rounded-xl bg-gold-gradient text-obsidian font-semibold text-xs shadow-gold-glow hover:brightness-110 transition flex items-center justify-center gap-1.5"
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    Pay &amp; Order
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Direct Room & Banquet Booking Tab */
        <div className="max-w-3xl mx-auto glass-panel rounded-3xl p-6 sm:p-8 shadow-gold-glow space-y-5">
          <div>
            <div className="text-xs uppercase tracking-widest text-gold font-semibold">
              Zero-Commission Direct Booking
            </div>
            <h2 className="font-serif text-3xl text-white mt-1">
              Book Suites or Banquet Lawn Directly
            </h2>
          </div>

          {bookingConfirmedId && (
            <div className="rounded-2xl bg-emerald-500/20 border border-emerald-400/40 p-4 flex items-center gap-3 text-xs text-emerald-200">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>
                Booking Request <strong>{bookingConfirmedId}</strong> sent live to Manager Console!
              </span>
            </div>
          )}

          <form onSubmit={handleBookingSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Full Name"
                className="rounded-xl bg-obsidian border border-gold/25 px-3.5 py-2.5 text-sm text-white"
              />
              <input
                type="text"
                required
                value={guestMobile}
                onChange={(e) => setGuestMobile(e.target.value)}
                placeholder="Mobile Number"
                className="rounded-xl bg-obsidian border border-gold/25 px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <select
                value={bookRoomType}
                onChange={(e) =>
                  setBookRoomType(
                    e.target.value as DirectRoomBooking["roomType"]
                  )
                }
                className="rounded-xl bg-obsidian border border-gold/25 px-3.5 py-2.5 text-xs text-white"
              >
                <option value="Jharokha@Rani Mahal">Jharokha@Rani Mahal (₹22,500/nt)</option>
                <option value="Heritage Deluxe Suite">Heritage Deluxe Suite (₹12,500/nt)</option>
                <option value="Family Courtyard Villa">Family Courtyard Villa (₹36,000/nt)</option>
                <option value="Royal Darbar Banquet / Lawn">Royal Darbar Banquet / Lawn (₹1,85,000+)</option>
              </select>
              <input
                type="number"
                min={1}
                max={350}
                value={bookGuests}
                onChange={(e) => setBookGuests(Number(e.target.value))}
                placeholder="Guests"
                className="rounded-xl bg-obsidian border border-gold/25 px-3.5 py-2.5 text-xs text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Check-In</label>
                <input
                  type="date"
                  value={bookCheckIn}
                  onChange={(e) => setBookCheckIn(e.target.value)}
                  className="w-full rounded-xl bg-obsidian border border-gold/25 px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Check-Out</label>
                <input
                  type="date"
                  value={bookCheckOut}
                  onChange={(e) => setBookCheckOut(e.target.value)}
                  className="w-full rounded-xl bg-obsidian border border-gold/25 px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <textarea
              rows={2}
              value={bookNotes}
              onChange={(e) => setBookNotes(e.target.value)}
              placeholder="Special requests (early check-in, floral welcome, airport pickup)..."
              className="w-full rounded-xl bg-obsidian border border-gold/25 px-3.5 py-2.5 text-xs text-white"
            />

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gold-gradient text-obsidian font-semibold text-xs shadow-gold-glow"
            >
              Submit Zero-Commission Booking Request
            </button>
          </form>
        </div>
      )}

      {/* Guest Recognition Modal */}
      <AnimatePresence>
        {profileModalOpen && (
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
              className="glass-panel w-full max-w-md rounded-3xl p-6 shadow-gold-glow space-y-4"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="font-serif text-2xl text-champagne">
                  Guest Details &amp; Loyalty Lookup
                </h3>
                <button
                  type="button"
                  onClick={() => setProfileModalOpen(false)}
                  className="p-2 rounded-full border border-white/10 text-slate-400"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => loadDemoGuest("9811472019")}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-gold/20 text-champagne border border-gold/40"
                >
                  Aarav (9811472019)
                </button>
                <button
                  type="button"
                  onClick={() => loadDemoGuest("9920188342")}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-cyan-live/15 text-cyan-live border border-cyan-live/40"
                >
                  Priya (9920188342)
                </button>
              </div>

              <div className="space-y-3">
                <input
                  type="text"
                  value={guestMobile}
                  onChange={(e) => setGuestMobile(e.target.value)}
                  placeholder="Mobile Number (e.g. 9811472019)"
                  className="w-full rounded-xl bg-obsidian border border-gold/30 px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  type="email"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="Email Address"
                  className="w-full rounded-xl bg-obsidian border border-gold/30 px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full rounded-xl bg-obsidian border border-gold/30 px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <button
                type="button"
                onClick={() => setProfileModalOpen(false)}
                className="w-full py-3 rounded-xl bg-gold-gradient text-obsidian font-semibold text-xs shadow-gold-glow"
              >
                Continue as {guestName || "Royal Guest"}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* UPI Pay Simulation + Google Review Booster */}
      <AnimatePresence>
        {upiModalOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/85 backdrop-blur-md p-4"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="luxury-white-card w-full max-w-md rounded-3xl p-6 space-y-4 text-center"
            >
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h3 className="font-serif text-2xl text-[#0C1220]">
                Payment Confirmed via {upiModalOrder.paymentChannel.toUpperCase()}
              </h3>
              <p className="text-xs text-slate-600">
                Receipt <strong>{upiModalOrder.id}</strong> • Amount{" "}
                <strong>{formatINR(upiModalOrder.totalAmount)}</strong> settled.
              </p>
              <div className="flex gap-2 justify-center">
                <button
                  type="button"
                  onClick={() => downloadReceipt(upiModalOrder)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-[#0C1220]"
                >
                  <Receipt className="w-3.5 h-3.5" /> Download Receipt
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUpiModalOrder(null);
                    setReviewBoosterOpen(true);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#0C1220] text-[#EAD9A6] text-xs font-semibold"
                >
                  Continue →
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {reviewBoosterOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/85 backdrop-blur-md p-4"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-panel w-full max-w-md rounded-3xl p-6 shadow-gold-glow text-center space-y-4"
            >
              <div className="flex justify-center gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className="w-6 h-6 fill-gold text-gold" />
                ))}
              </div>
              <h3 className="font-serif text-2xl text-white">
                Loved {state.brand.hotelName}?
              </h3>
              <p className="text-xs text-slate-300">
                Tap below to boost our Google 5-Star Rating &amp; unlock <strong>150 Bonus Loyalty Points</strong> on your next visit!
              </p>
              {reviewSubmitted ? (
                <div className="text-xs text-emerald-300 font-semibold py-2">
                  ★ Thank you! +150 Loyalty Points credited &amp; Google Review recorded.
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    boostGoogleReview();
                    setReviewSubmitted(true);
                  }}
                  className="w-full py-3 rounded-xl bg-gold-gradient text-obsidian font-semibold text-xs shadow-gold-glow"
                >
                  Post 5-Star Google Review &amp; Claim Points
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setReviewBoosterOpen(false);
                  setReviewSubmitted(false);
                }}
                className="text-xs text-slate-400 hover:text-white"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function CustomerPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-6 py-20 text-center text-champagne text-sm">
          Loading TapServe Customer Panel...
        </div>
      }
    >
      <CustomerPanelInner />
    </Suspense>
  );
}
