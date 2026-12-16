"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Award,
  CheckCircle2,
  Clock,
  CreditCard,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Tag,
  UtensilsCrossed,
} from "lucide-react";
import SmartImage from "@/components/SmartImage";
import { useTapServe } from "@/context/TapServeContext";
import { ROOM_CODES, TABLE_CODES } from "@/data/tapserveSeed";
import { OrderCartItem, OrderStage } from "@/types/tapserve";
import { formatINR } from "@/utils/formatters";
import {
  sourceLabelToHindi,
  speakTapServeAlert,
  unlockBrowserAudio,
} from "@/utils/tapServeAudio";

const CATEGORY_PILLS = [
  { id: "All", label: "All" },
  { id: "Royal Starters", label: "Starters" },
  { id: "Main Course", label: "Royal Main Course" },
  { id: "Artisanal Breads", label: "Breads & Rice" },
  { id: "Desserts", label: "Desserts" },
  { id: "Beverages", label: "Beverages" },
] as const;

const PLATTER_BOWL_COORDS = [
  { top: "14%", left: "50%" },
  { top: "30%", left: "82%" },
  { top: "70%", left: "82%" },
  { top: "86%", left: "50%" },
  { top: "70%", left: "18%" },
  { top: "30%", left: "18%" },
];

const TRACKER_STAGES: { key: OrderStage; label: string }[] = [
  { key: "placed", label: "Placed" },
  { key: "accepted", label: "Accepted" },
  { key: "preparing", label: "Preparing" },
  { key: "ready", label: "Ready" },
  { key: "served", label: "Served" },
];

interface MenuAndThaliSectionProps {
  selectedSourceType?: "table" | "room";
  selectedSourceCode?: string;
  onSourceChange?: (type: "table" | "room", code: string) => void;
}

export default function MenuAndThaliSection({
  selectedSourceType,
  selectedSourceCode,
  onSourceChange,
}: MenuAndThaliSectionProps) {
  const {
    state,
    guestCart,
    addToGuestCart,
    clearGuestCart,
    placeOrder,
    soundEnabled,
    findGuestByContact,
  } = useTapServe();

  // Menu Filter States
  const [catFilter, setCatFilter] = useState<string>("All");
  const [vegOnly, setVegOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Table / Checkout States
  const [localSourceType, setLocalSourceType] = useState<"table" | "room">(
    "table"
  );
  const [localSourceCode, setLocalSourceCode] = useState("T1");

  const sourceType = selectedSourceType ?? localSourceType;
  const sourceCode = selectedSourceCode ?? localSourceCode;

  const setSource = (t: "table" | "room", c: string) => {
    setLocalSourceType(t);
    setLocalSourceCode(c);
    onSourceChange?.(t, c);
  };

  const [guestName, setGuestName] = useState("");
  const [guestMobile, setGuestMobile] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [couponInput, setCouponInput] = useState("BARSO5");
  const [appliedCode, setAppliedCode] = useState("BARSO5");
  const [couponFeedback, setCouponFeedback] = useState<string | null>(null);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);

  const recognized = useMemo(
    () => findGuestByContact(guestMobile) || findGuestByContact(guestEmail),
    [findGuestByContact, guestMobile, guestEmail]
  );

  const filteredMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.menu.filter((item) => {
      if (catFilter !== "All" && item.category !== catFilter) return false;
      if (vegOnly && !item.isVeg) return false;
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.description.toLowerCase().includes(q) &&
        !item.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [state.menu, catFilter, vegOnly, searchQuery]);

  const cartItems: (OrderCartItem & { image: string })[] = useMemo(() => {
    return Object.entries(guestCart)
      .filter(([, q]) => q > 0)
      .map(([id, qty]) => {
        const item = state.menu.find((m) => m.id === id);
        if (!item) return null;
        const unitPrice =
          item.offerPercent && item.offerPercent > 0
            ? Math.round(item.price * (1 - item.offerPercent / 100))
            : state.formula105Enabled
            ? Math.round(Math.round(item.price * 1.1) * 0.95)
            : item.price;
        return {
          menuItemId: item.id,
          name: item.name,
          qty,
          unitPrice,
          isVeg: item.isVeg,
          image: item.image,
        };
      })
      .filter(Boolean) as (OrderCartItem & { image: string })[];
  }, [guestCart, state.menu, state.formula105Enabled]);

  const subtotal = cartItems.reduce((s, i) => s + i.unitPrice * i.qty, 0);

  const activeCoupon = state.coupons.find(
    (c) =>
      c.active &&
      c.code.toUpperCase() === appliedCode.toUpperCase() &&
      subtotal >= c.minOrder
  );

  const discountAmount = activeCoupon
    ? activeCoupon.type === "percent"
      ? Math.round((subtotal * activeCoupon.value) / 100)
      : Math.min(subtotal, activeCoupon.value)
    : 0;
  const gstAmount = Math.round(Math.max(0, subtotal - discountAmount) * 0.05);
  const totalPayable = Math.max(0, subtotal - discountAmount) + gstAmount;

  const handleApplyCoupon = () => {
    const clean = couponInput.trim().toUpperCase();
    if (!clean) {
      setAppliedCode("");
      setCouponFeedback(null);
      return;
    }
    const found = state.coupons.find(
      (c) => c.active && c.code.toUpperCase() === clean
    );
    if (!found) {
      setAppliedCode("");
      setCouponFeedback("Invalid or paused coupon code.");
      return;
    }
    if (subtotal > 0 && subtotal < found.minOrder) {
      setCouponFeedback(
        `Add ${formatINR(found.minOrder - subtotal)} more for ${found.code}.`
      );
      return;
    }
    setAppliedCode(found.code);
    setCouponFeedback(`Coupon ${found.code} applied!`);
  };

  const handlePlaceOrder = () => {
    if (cartItems.length === 0) return;
    unlockBrowserAudio();
    const finalName = recognized?.name || guestName.trim() || "Heritage Guest";
    const res = placeOrder({
      sourceType,
      sourceCode,
      guestName: finalName,
      guestMobile: recognized?.mobile || guestMobile.trim() || "9811472019",
      guestEmail:
        recognized?.email || guestEmail.trim() || "guest@grandbarso.in",
      items: cartItems.map(({ menuItemId, name, qty, unitPrice, isVeg }) => ({
        menuItemId,
        name,
        qty,
        unitPrice,
        isVeg,
      })),
      couponCode: activeCoupon?.code,
      paymentChannel: "upi",
      payNow: false,
    });
    speakTapServeAlert(
      `धन्यवाद ${finalName} जी! ${sourceLabelToHindi(
        res.orderObj.sourceLabel
      )} का आपका ऑर्डर मैनेजर को भेज दिया गया है।`,
      soundEnabled,
      "success"
    );
    setActiveOrderId(res.orderId);
    clearGuestCart();
  };

  const trackedOrder = useMemo(() => {
    if (activeOrderId) {
      const exact = state.orders.find((o) => o.id === activeOrderId);
      if (exact) return exact;
    }
    return (
      state.orders.find(
        (o) =>
          o.sourceType === sourceType &&
          o.sourceCode.toUpperCase() === sourceCode.toUpperCase()
      ) || null
    );
  }, [activeOrderId, state.orders, sourceType, sourceCode]);

  const platterBowls = cartItems.slice(0, 6);

  return (
    <section
      id="menu-thali"
      className="bg-[#FFF7F8] border-b border-[#FECDD3]/70 scroll-mt-16"
    >
      <div className="py-16 px-4 sm:px-6 max-w-7xl mx-auto space-y-8">
        {/* Clean Section Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4"
        >
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFE4E6] border border-[#FECDD3] text-xs font-semibold text-[#BE123C]">
              <UtensilsCrossed className="w-3.5 h-3.5 text-[#E11D48]" />
              Zero-Commission Table Ordering
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#111827]">
              Organised Menu &amp; Interactive Royal Thali
            </h2>
            <p className="text-sm text-[#475569] max-w-2xl">
              Browse royal starters, mains, and desserts on the left—watch your
              custom Royal Thali fill up live on the right.
            </p>
          </div>
          <Link
            href={`/customer?${sourceType}=${sourceCode}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white border border-[#FECDD3] hover:bg-[#FFF1F2] text-[#E11D48] text-xs font-semibold transition self-start"
          >
            Open Fullscreen QR Portal
          </Link>
        </motion.div>

        {/* Side-by-Side Layout: Left 60% Menu (col-span-7) | Right 40% Live Thali Builder (col-span-5) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN (60%): Organised Full Menu */}
          <div className="lg:col-span-7 space-y-5">
            {/* Sticky Category Pills + Veg Toggle + Search */}
            <div className="sticky top-16 z-20 bg-[#FFF7F8]/95 backdrop-blur-md py-3 -mx-1 px-1 space-y-3 border-b border-[#FECDD3]/60">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#475569] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search Paneer, Laal Maas, Dal Makhani, Biryani..."
                    className="w-full rounded-2xl bg-white border border-[#FECDD3] focus:border-[#E11D48] focus:outline-none pl-10 pr-4 py-2.5 text-xs sm:text-sm text-[#111827]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setVegOnly((v) => !v)}
                  className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl border text-xs font-semibold transition shrink-0 ${
                    vegOnly
                      ? "bg-emerald-600 border-emerald-600 text-white"
                      : "bg-white border-[#FECDD3] text-[#111827] hover:bg-[#FFF1F2]"
                  }`}
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      vegOnly ? "bg-white" : "bg-emerald-600"
                    }`}
                  />
                  Veg Only
                </button>
              </div>

              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                {CATEGORY_PILLS.map((pill) => {
                  const active = catFilter === pill.id;
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => setCatFilter(pill.id)}
                      className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition border ${
                        active
                          ? "bg-[#E11D48] border-[#E11D48] text-white shadow-sm"
                          : "bg-white border-[#FECDD3] text-[#475569] hover:text-[#111827] hover:bg-[#FFF1F2]"
                      }`}
                    >
                      {pill.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Clean 2-Column Grid of Dish Cards */}
            {filteredMenu.length === 0 ? (
              <div className="rounded-2xl bg-white border border-[#FECDD3] p-10 text-center space-y-2">
                <p className="font-serif text-lg font-bold text-[#111827]">
                  No dishes matched your filter
                </p>
                <p className="text-xs text-[#475569]">
                  Try clearing your search or switching back to All Categories.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredMenu.map((item) => {
                  const qty = guestCart[item.id] || 0;
                  const itemOffer = item.offerPercent || 0;
                  const listedMrp = Math.round(item.price * 1.1);
                  const direct105 = Math.round(listedMrp * 0.95);
                  const displayPrice =
                    itemOffer > 0
                      ? Math.round(item.price * (1 - itemOffer / 100))
                      : state.formula105Enabled
                      ? direct105
                      : item.price;

                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.3 }}
                      className={`rounded-2xl bg-white border border-[#FECDD3] overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md transition ${
                        !item.available ? "opacity-60 grayscale" : ""
                      }`}
                    >
                      <div>
                        <div className="h-44 relative overflow-hidden bg-[#FFF1F2]">
                          <SmartImage
                            src={item.image}
                            alt={item.name}
                            fallbackSrc="/images/kesariya_paneer_tikka_1796801669468.jpg"
                            className="w-full h-full object-cover"
                          />
                          <span
                            className={`absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 border border-[#FECDD3] text-[10px] font-bold ${
                              item.isVeg ? "text-emerald-700" : "text-[#BE123C]"
                            }`}
                          >
                            <span
                              className={`w-2 h-2 rounded-full ${
                                item.isVeg ? "bg-emerald-600" : "bg-[#E11D48]"
                              }`}
                            />
                            {item.isVeg ? "VEG" : "NON-VEG"}
                          </span>

                          {(itemOffer > 0 || state.formula105Enabled) && (
                            <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#FFE4E6] border border-[#FECDD3] text-[#BE123C] text-[10px] font-bold">
                              {itemOffer > 0
                                ? `${itemOffer}% OFF`
                                : "5% OFF (105/110)"}
                            </span>
                          )}
                        </div>

                        <div className="p-4 space-y-1.5">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-[#E11D48]">
                            <span>{item.category}</span>
                            <span className="inline-flex items-center gap-1 text-[#475569]">
                              <Clock className="w-3 h-3" /> {item.prepTimeMins}m
                            </span>
                          </div>
                          <h3 className="font-serif text-lg font-bold text-[#111827] leading-snug">
                            {item.name}
                          </h3>
                          <p className="text-xs text-[#475569] line-clamp-2 leading-relaxed">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      <div className="p-4 pt-2 flex items-center justify-between gap-2 border-t border-[#FFF1F2]">
                        <div className="flex items-baseline gap-2">
                          <span className="font-serif text-lg font-bold text-[#111827]">
                            {formatINR(displayPrice)}
                          </span>
                          {(itemOffer > 0 || state.formula105Enabled) && (
                            <span className="text-xs line-through text-slate-400">
                              {formatINR(itemOffer > 0 ? item.price : listedMrp)}
                            </span>
                          )}
                        </div>

                        {!item.available ? (
                          <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-500 text-xs font-semibold">
                            Sold Out
                          </span>
                        ) : qty === 0 ? (
                          <button
                            type="button"
                            onClick={() => addToGuestCart(item.id, 1)}
                            className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#E11D48] hover:bg-[#BE123C] text-white text-xs font-semibold transition"
                          >
                            <Plus className="w-3.5 h-3.5" /> Add
                          </button>
                        ) : (
                          <div className="inline-flex items-center gap-2 rounded-xl bg-[#E11D48] text-white px-2.5 py-1.5">
                            <button
                              type="button"
                              aria-label={`Decrease ${item.name}`}
                              onClick={() => addToGuestCart(item.id, -1)}
                              className="p-0.5 hover:opacity-80"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-xs font-bold min-w-[16px] text-center">
                              {qty}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase ${item.name}`}
                              onClick={() => addToGuestCart(item.id, 1)}
                              className="p-0.5 hover:opacity-80"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>

          {/* RIGHT COLUMN (40%, sticky top-24): Live Royal Thali / Table Platter */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
            <div className="rounded-2xl bg-white border border-[#FECDD3] p-5 sm:p-6 shadow-[0_20px_50px_-20px_rgba(225,29,72,0.16)] space-y-5">
              {/* Header + Table/Room Selector */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#FECDD3]">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-[#FFF1F2] border border-[#FECDD3] flex items-center justify-center">
                    <ShoppingBag className="w-4 h-4 text-[#E11D48]" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-bold text-[#111827] leading-tight">
                      Live Royal Thali
                    </h3>
                    <p className="text-[11px] text-[#475569]">
                      Serving {sourceType === "table" ? "Table" : "Room"}{" "}
                      <strong className="text-[#E11D48]">{sourceCode}</strong>
                    </p>
                  </div>
                </div>

                <select
                  value={`${sourceType}:${sourceCode}`}
                  onChange={(e) => {
                    const [t, c] = e.target.value.split(":");
                    setSource(t as "table" | "room", c);
                  }}
                  aria-label="Select Table or Room"
                  className="rounded-xl bg-[#FFF1F2] border border-[#FECDD3] px-3 py-1.5 text-xs font-semibold text-[#111827]"
                >
                  <optgroup label="Courtyard Tables (T1–T15)">
                    {TABLE_CODES.map((tc) => (
                      <option key={tc} value={`table:${tc}`}>
                        Table {tc}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Heritage Rooms (R101–R132)">
                    {ROOM_CODES.map((rc) => (
                      <option key={rc} value={`room:${rc}`}>
                        Room {rc}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              {/* TOP VISUAL: Circular Royal Thali / Table Platter */}
              <div className="rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] p-4 flex flex-col items-center justify-center">
                <div className="relative w-60 h-60 sm:w-64 sm:h-64 rounded-full bg-white border-4 border-[#FECDD3] shadow-sm flex items-center justify-center">
                  {/* Inner Decorative Rim */}
                  <div className="w-36 h-36 rounded-full bg-[#FFF7F8] border border-dashed border-[#FECDD3] flex flex-col items-center justify-center text-center px-3">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-[#E11D48]">
                      {sourceCode} Thali
                    </span>
                    <span className="font-serif text-lg font-bold text-[#111827] mt-0.5">
                      {cartItems.reduce((s, i) => s + i.qty, 0)} Items
                    </span>
                    <span className="text-[11px] font-semibold text-[#475569]">
                      {subtotal > 0 ? formatINR(totalPayable) : "Tap + Add"}
                    </span>
                  </div>

                  {/* Animated Food Bowls around the rim */}
                  <AnimatePresence>
                    {PLATTER_BOWL_COORDS.map((coord, idx) => {
                      const dish = platterBowls[idx];
                      if (!dish) {
                        return (
                          <div
                            key={`slot-${idx}`}
                            style={{
                              top: coord.top,
                              left: coord.left,
                              transform: "translate(-50%, -50%)",
                            }}
                            className="absolute w-11 h-11 rounded-full border border-dashed border-[#FECDD3] bg-[#FFF7F8]/80"
                          />
                        );
                      }
                      const shortName = dish.name.split(" ").slice(0, 2).join(" ");
                      return (
                        <motion.div
                          key={dish.menuItemId}
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          transition={{ type: "spring", stiffness: 200, damping: 18 }}
                          style={{
                            top: coord.top,
                            left: coord.left,
                            transform: "translate(-50%, -50%)",
                          }}
                          className="absolute flex flex-col items-center z-10"
                        >
                          <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 border-[#E11D48] bg-white shadow-md overflow-hidden">
                            <SmartImage
                              src={dish.image}
                              alt={dish.name}
                              fallbackSrc="/images/kesariya_paneer_tikka_1796801669468.jpg"
                              className="w-full h-full object-cover"
                            />
                            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#E11D48] text-white text-[9px] font-bold flex items-center justify-center">
                              {dish.qty}
                            </span>
                          </div>
                          <span className="mt-0.5 px-1.5 py-0.5 rounded-full bg-white border border-[#FECDD3] text-[9px] font-bold text-[#111827] max-w-[74px] truncate shadow-sm">
                            {shortName}
                          </span>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
                {cartItems.length > 6 && (
                  <p className="text-[11px] font-semibold text-[#E11D48] mt-2">
                    + {cartItems.length - 6} more dishes in itemized bill below
                  </p>
                )}
              </div>

              {/* BOTTOM: Itemized Bill, Coupon, Guest Recognition, CTA */}
              {cartItems.length > 0 && (
                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {cartItems.map((ci) => (
                    <div
                      key={ci.menuItemId}
                      className="flex items-center justify-between gap-2 text-xs bg-[#FFF7F8] border border-[#FECDD3] rounded-xl px-3 py-2"
                    >
                      <span className="font-medium text-[#111827] truncate flex-1">
                        {ci.name}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => addToGuestCart(ci.menuItemId, -1)}
                          className="w-5 h-5 rounded-md bg-white border border-[#FECDD3] text-[#E11D48] flex items-center justify-center font-bold"
                        >
                          -
                        </button>
                        <span className="font-bold text-[#111827] w-4 text-center">
                          {ci.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => addToGuestCart(ci.menuItemId, 1)}
                          className="w-5 h-5 rounded-md bg-white border border-[#FECDD3] text-[#E11D48] flex items-center justify-center font-bold"
                        >
                          +
                        </button>
                      </div>
                      <span className="font-bold text-[#111827] w-16 text-right shrink-0">
                        {formatINR(ci.unitPrice * ci.qty)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Returning Guest Recognition Fields */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#111827]">
                    Guest Details &amp; Loyalty
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setGuestMobile("9811472019");
                        setGuestName("Aarav Sharma");
                        setGuestEmail("aarav.sharma@example.in");
                      }}
                      className="text-[10px] px-2 py-0.5 rounded-lg bg-[#FFF1F2] border border-[#FECDD3] text-[#BE123C] font-semibold hover:bg-[#FFE4E6]"
                    >
                      Demo: Aarav
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setGuestMobile("9920188342");
                        setGuestName("Priya Verma");
                        setGuestEmail("priya.verma@example.in");
                      }}
                      className="text-[10px] px-2 py-0.5 rounded-lg bg-[#FFF1F2] border border-[#FECDD3] text-[#BE123C] font-semibold hover:bg-[#FFE4E6]"
                    >
                      Demo: Priya
                    </button>
                  </div>
                </div>

                {recognized && (
                  <div className="rounded-xl bg-[#FFF1F2] border border-[#FECDD3] px-3 py-2 flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 font-semibold text-[#111827]">
                      <Award className="w-4 h-4 text-[#E11D48] shrink-0" />
                      <span>
                        Welcome back, {recognized.name} ({recognized.points} pts)
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-[#E11D48] text-white text-[10px] font-bold">
                      {recognized.tier === "Platinum" ? "Royal" : recognized.tier}
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Guest Name"
                    className="rounded-xl bg-[#FFF7F8] border border-[#FECDD3] px-3 py-2 text-xs text-[#111827] focus:border-[#E11D48] focus:outline-none"
                  />
                  <input
                    type="tel"
                    value={guestMobile}
                    onChange={(e) => setGuestMobile(e.target.value)}
                    placeholder="Mobile (auto-loads loyalty)"
                    className="rounded-xl bg-[#FFF7F8] border border-[#FECDD3] px-3 py-2 text-xs text-[#111827] focus:border-[#E11D48] focus:outline-none"
                  />
                </div>
                <input
                  type="email"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="Email for instant GST PDF Invoice"
                  className="w-full rounded-xl bg-[#FFF7F8] border border-[#FECDD3] px-3 py-2 text-xs text-[#111827] focus:border-[#E11D48] focus:outline-none"
                />
              </div>

              {/* Coupon Input */}
              <div className="space-y-1.5">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-[#E11D48] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Coupon (BARSO5 / WELCOME10)"
                      className="w-full rounded-xl bg-[#FFF7F8] border border-[#FECDD3] pl-8 pr-3 py-2 text-xs text-[#111827] uppercase focus:border-[#E11D48] focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="px-4 py-2 rounded-xl bg-[#FFF1F2] border border-[#FECDD3] hover:bg-[#FFE4E6] text-[#BE123C] text-xs font-semibold transition"
                  >
                    Apply
                  </button>
                </div>
                {couponFeedback && (
                  <div className="text-[11px] font-medium text-[#E11D48]">
                    {couponFeedback}
                  </div>
                )}
              </div>

              {/* Price Summary */}
              <div className="rounded-2xl bg-[#FFF7F8] border border-[#FECDD3] p-3.5 space-y-1.5 text-xs">
                <div className="flex justify-between text-[#475569]">
                  <span>Thali Subtotal</span>
                  <span className="font-semibold text-[#111827]">
                    {formatINR(subtotal)}
                  </span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Coupon ({activeCoupon?.code})</span>
                    <span>-{formatINR(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#475569]">
                  <span>GST (5%)</span>
                  <span>{formatINR(gstAmount)}</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-[#FECDD3] text-sm font-bold text-[#111827]">
                  <span>Net Payable</span>
                  <span className="font-serif text-xl text-[#E11D48]">
                    {formatINR(totalPayable)}
                  </span>
                </div>
              </div>

              {/* Place Order Now CTA */}
              <button
                type="button"
                disabled={cartItems.length === 0}
                onClick={handlePlaceOrder}
                className="w-full py-3.5 rounded-2xl bg-[#E11D48] hover:bg-[#BE123C] disabled:bg-rose-200 disabled:text-rose-50 text-white font-semibold text-sm shadow-sm transition flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                {cartItems.length === 0
                  ? "Select Dishes to Build Thali"
                  : `Place Order Now • ${formatINR(totalPayable)}`}
              </button>

              {/* Live Order Status Tracker */}
              {trackedOrder && (
                <div className="rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] p-3.5 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#111827] flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-[#E11D48]" />
                      Order {trackedOrder.id} ({trackedOrder.sourceCode})
                    </span>
                    <Link
                      href={`/customer?${trackedOrder.sourceType}=${trackedOrder.sourceCode}`}
                      className="text-[11px] font-semibold text-[#E11D48] hover:underline inline-flex items-center gap-1"
                    >
                      <CreditCard className="w-3 h-3" />
                      UPI &amp; Invoice
                    </Link>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {TRACKER_STAGES.map((st, idx) => {
                      const curIdx = TRACKER_STAGES.findIndex(
                        (s) => s.key === trackedOrder.stage
                      );
                      const active = idx <= curIdx;
                      return (
                        <div key={st.key} className="text-center space-y-1">
                          <div
                            className={`h-1.5 rounded-full ${
                              active ? "bg-[#E11D48]" : "bg-[#FECDD3]"
                            }`}
                          />
                          <div
                            className={`text-[10px] font-semibold ${
                              active ? "text-[#111827]" : "text-[#475569]/70"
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
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
