"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  CreditCard,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Tag,
  UtensilsCrossed,
} from "lucide-react";
import SmartImage from "@/components/SmartImage";
import { useTapServe } from "@/context/TapServeContext";
import { ROOM_CODES, TABLE_CODES } from "@/data/tapserveSeed";
import { OrderCartItem } from "@/types/tapserve";
import { formatINR } from "@/utils/formatters";
import {
  sourceLabelToHindi,
  speakTapServeAlert,
  unlockBrowserAudio,
} from "@/utils/tapServeAudio";

const BOWL_POSITIONS = [
  { top: "14%", left: "50%" },
  { top: "30%", left: "80%" },
  { top: "68%", left: "80%" },
  { top: "84%", left: "50%" },
  { top: "68%", left: "20%" },
  { top: "30%", left: "20%" },
];

export default function TableBuilderSection() {
  const {
    state,
    guestCart,
    addToGuestCart,
    clearGuestCart,
    placeOrder,
    soundEnabled,
    findGuestByContact,
  } = useTapServe();

  const [sourceType, setSourceType] = useState<"table" | "room">("table");
  const [sourceCode, setSourceCode] = useState("T1");
  const [guestName, setGuestName] = useState("");
  const [guestMobile, setGuestMobile] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [couponInput, setCouponInput] = useState("BARSO5");
  const [appliedCode, setAppliedCode] = useState("BARSO5");
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);

  const recognized = useMemo(
    () => findGuestByContact(guestMobile) || findGuestByContact(guestEmail),
    [findGuestByContact, guestMobile, guestEmail]
  );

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
    (c) => c.active && c.code.toUpperCase() === appliedCode.toUpperCase()
  );
  const discount =
    activeCoupon && subtotal >= activeCoupon.minOrder
      ? activeCoupon.type === "percent"
        ? Math.round((subtotal * activeCoupon.value) / 100)
        : Math.min(subtotal, activeCoupon.value)
      : 0;
  const gst = Math.round(Math.max(0, subtotal - discount) * 0.05);
  const totalPayable = Math.max(0, subtotal - discount) + gst;

  const handleApplyCoupon = () => {
    const clean = couponInput.trim().toUpperCase();
    const found = state.coupons.find(
      (c) => c.active && c.code.toUpperCase() === clean
    );
    if (!found) {
      setAppliedCode("");
      setCouponMsg("Coupon invalid or paused by Manager.");
      return;
    }
    if (subtotal < found.minOrder) {
      setCouponMsg(`Minimum order ${formatINR(found.minOrder)} required.`);
      return;
    }
    setAppliedCode(found.code);
    setCouponMsg(`Applied ${found.code}!`);
  };

  const handleConfirmOrder = () => {
    if (cartItems.length === 0) return;
    unlockBrowserAudio();
    const finalName = recognized?.name || guestName.trim() || "Walk-In Guest";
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
      couponCode: appliedCode || undefined,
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
    setPlacedOrderId(res.orderId);
    clearGuestCart();
  };

  const quickStarters = state.menu.slice(0, 4);

  return (
    <section
      id="set-your-table"
      className="max-w-[1400px] mx-auto px-4 sm:px-6 scroll-mt-24"
    >
      <div className="wok-card rounded-[2rem] p-6 sm:p-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#C6A65A]/35 pb-5">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#9E1B32]/10 border border-[#9E1B32]/25 text-[#9E1B32] text-[11px] font-bold uppercase tracking-wider mb-2">
              <UtensilsCrossed className="w-3.5 h-3.5" /> Interactive Thali &amp; Table Builder
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#111827]">
              Set Your Own Table
            </h2>
            <p className="text-xs sm:text-sm text-[#475569] mt-1">
              Watch your royal brass thali platter fill up live as you select dishes—with instant 105/110 savings and live coupon validation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={`${sourceType}:${sourceCode}`}
              onChange={(e) => {
                const [t, c] = e.target.value.split(":");
                setSourceType(t as "table" | "room");
                setSourceCode(c);
              }}
              className="rounded-xl bg-[#FAF6EE] border border-[#C6A65A] px-3.5 py-2 text-xs font-bold text-[#111827]"
            >
              <optgroup label="Courtyard Tables">
                {TABLE_CODES.map((tc) => (
                  <option key={tc} value={`table:${tc}`}>
                    Table {tc.slice(1)} ({tc})
                  </option>
                ))}
              </optgroup>
              <optgroup label="Heritage Rooms">
                {ROOM_CODES.map((rc) => (
                  <option key={rc} value={`room:${rc}`}>
                    Room {rc.slice(1)} ({rc})
                  </option>
                ))}
              </optgroup>
            </select>
            <Link
              href={`/customer?${sourceType}=${sourceCode}`}
              className="px-4 py-2 rounded-xl bg-[#FAF6EE] border border-[#C6A65A] text-xs font-semibold text-[#9E1B32] hover:bg-[#9E1B32] hover:text-white transition"
            >
              Full UPI &amp; Loyalty Portal →
            </Link>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-center">
          {/* LEFT: Top-Down Realistic Royal Brass Dining Table / Thali Platter */}
          <div className="lg:col-span-6 flex flex-col items-center">
            <div className="relative w-full max-w-[440px] aspect-square rounded-[2.25rem] bg-[#FAF6EE] border-2 border-[#C6A65A]/55 shadow-inner flex items-center justify-center p-6 overflow-hidden">
              {/* Woven Silk Runner */}
              <div className="absolute inset-y-0 w-36 bg-[#9E1B32]/[0.06] border-x border-[#C6A65A]/25" />

              {/* Center Royal Brass Platter Rim */}
              <div className="relative w-[82%] h-[82%] rounded-full bg-gradient-to-br from-[#EAD9A6] via-[#C6A65A] to-[#8F7434] p-2.5 shadow-2xl flex items-center justify-center">
                <div className="w-full h-full rounded-full bg-gradient-to-b from-white to-[#FAF6EE] border-4 border-[#9E1B32]/15 relative flex items-center justify-center">
                  {/* Center Medallion */}
                  <div className="text-center px-4">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-full border-2 border-dashed border-[#C6A65A] flex items-center justify-center bg-[#FAF6EE]">
                      <div className="font-serif text-xs sm:text-sm font-bold text-[#9E1B32]">
                        {cartItems.length > 0
                          ? `${cartItems.reduce((s, i) => s + i.qty, 0)} Dishes`
                          : "Your Thali"}
                      </div>
                    </div>
                    <div className="text-[10px] uppercase tracking-widest text-[#475569] mt-2 font-semibold">
                      {sourceType === "table"
                        ? `Table ${sourceCode.slice(1)}`
                        : `Room ${sourceCode.slice(1)}`}{" "}
                      • Royal Spread
                    </div>
                  </div>

                  {/* Animated Dish Bowls Placed Around Platter */}
                  <AnimatePresence>
                    {cartItems.slice(0, 6).map((item, idx) => {
                      const pos = BOWL_POSITIONS[idx % BOWL_POSITIONS.length];
                      return (
                        <motion.div
                          key={item.menuItemId}
                          layout
                          initial={{ scale: 0, opacity: 0, y: -25 }}
                          animate={{ scale: 1, opacity: 1, y: 0 }}
                          exit={{ scale: 0, opacity: 0 }}
                          transition={{
                            type: "spring",
                            stiffness: 240,
                            damping: 18,
                          }}
                          style={{
                            top: pos.top,
                            left: pos.left,
                            transform: "translate(-50%, -50%)",
                          }}
                          className="absolute z-20 flex flex-col items-center group"
                        >
                          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full p-1 bg-gradient-to-br from-[#C6A65A] to-[#8F7434] shadow-lg relative">
                            <div className="w-full h-full rounded-full overflow-hidden border-2 border-white">
                              <SmartImage
                                src={item.image}
                                alt={item.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-[#9E1B32] text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">
                              ×{item.qty}
                            </span>
                          </div>
                          <span className="mt-1 px-2 py-0.5 rounded-full bg-white/95 border border-[#C6A65A]/50 text-[9px] font-bold text-[#111827] max-w-[96px] truncate shadow-sm">
                            {item.name}
                          </span>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              </div>
            </div>

            {/* Quick Dish Chips below platter */}
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {quickStarters.map((dish) => (
                <button
                  key={dish.id}
                  type="button"
                  onClick={() => addToGuestCart(dish.id, 1)}
                  className="px-3 py-1.5 rounded-full bg-[#FAF6EE] hover:bg-[#9E1B32] hover:text-white border border-[#C6A65A]/60 text-[11px] font-semibold text-[#111827] transition flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" /> {dish.name.split(" ").slice(0, 2).join(" ")} ({formatINR(dish.price)})
                </button>
              ))}
            </div>
          </div>

          {/* RIGHT: Itemized Stepper, 105/110 Pricing, Coupons & Instant Place Order */}
          <div className="lg:col-span-6 space-y-4">
            {placedOrderId && (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-300 p-4 flex items-center justify-between gap-3 text-xs text-emerald-900 font-semibold">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  Order <strong className="font-mono">{placedOrderId}</strong> sent live to Manager &amp; Kitchen!
                </span>
                <Link
                  href={`/customer?${sourceType}=${sourceCode}`}
                  className="underline text-[#9E1B32] font-bold shrink-0"
                >
                  Track / Pay UPI →
                </Link>
              </div>
            )}

            <div className="rounded-3xl bg-[#FAF6EE] border border-[#C6A65A]/55 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-xl font-bold text-[#111827] flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-[#9E1B32]" />
                  Your Table Order ({cartItems.reduce((s, i) => s + i.qty, 0)} Items)
                </h3>
                {state.formula105Enabled && (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 text-[10px] font-bold">
                    ✦ 5% Direct Offer (105/110)
                  </span>
                )}
              </div>

              {cartItems.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#475569] border border-dashed border-[#C6A65A] rounded-2xl bg-white/70">
                  Tap <strong>+ Add to Table</strong> on the Rotating Platter above, use quick chips on the left, or open the <strong>3D Menu Flip-Book</strong> below.
                </div>
              ) : (
                <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                  {cartItems.map((ci) => (
                    <div
                      key={ci.menuItemId}
                      className="flex items-center justify-between gap-3 bg-white rounded-2xl border border-[#C6A65A]/35 px-3.5 py-2.5 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            ci.isVeg ? "bg-emerald-600" : "bg-[#9E1B32]"
                          }`}
                        />
                        <div className="truncate">
                          <div className="font-bold text-[#111827] truncate">
                            {ci.name}
                          </div>
                          <div className="text-[11px] text-[#475569]">
                            {formatINR(ci.unitPrice)} each
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="inline-flex items-center gap-2 bg-[#9E1B32] text-white rounded-full px-2.5 py-1">
                          <button
                            type="button"
                            onClick={() => addToGuestCart(ci.menuItemId, -1)}
                            aria-label="Decrease"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-bold min-w-[14px] text-center">
                            {ci.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => addToGuestCart(ci.menuItemId, 1)}
                            aria-label="Increase"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="font-serif font-bold text-sm text-[#9E1B32] min-w-[58px] text-right">
                          {formatINR(ci.unitPrice * ci.qty)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Guest Profile Quick Inputs */}
              <div className="grid sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={guestMobile}
                  onChange={(e) => setGuestMobile(e.target.value)}
                  placeholder="Mobile (9811472019)"
                  className="rounded-xl bg-white border border-[#C6A65A]/50 px-3 py-2 text-xs text-[#111827]"
                />
                <input
                  type="text"
                  value={recognized?.name || guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Guest Name"
                  className="rounded-xl bg-white border border-[#C6A65A]/50 px-3 py-2 text-xs text-[#111827]"
                />
                <input
                  type="email"
                  value={recognized?.email || guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="Email (PDF Invoice)"
                  className="rounded-xl bg-white border border-[#C6A65A]/50 px-3 py-2 text-xs text-[#111827]"
                />
              </div>

              {recognized && (
                <div className="rounded-xl bg-white border border-[#C6A65A] px-3 py-2 text-[11px] text-[#9E1B32] font-semibold flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-[#C6A65A]" />
                  Welcome back, {recognized.name}! ({recognized.tier} Tier • {recognized.points} pts)
                </div>
              )}

              {/* Live Coupon Input */}
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-[#9E1B32] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Coupon (BARSO5 / WELCOME10)"
                    className="w-full rounded-xl bg-white border border-[#C6A65A]/50 pl-8 pr-3 py-2 text-xs text-[#111827] uppercase font-semibold"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="px-4 py-2 rounded-xl bg-white border border-[#C6A65A] text-xs font-bold text-[#9E1B32] hover:bg-[#9E1B32] hover:text-white transition"
                >
                  Apply
                </button>
              </div>
              {couponMsg && (
                <div className="text-[11px] text-emerald-700 font-semibold">
                  {couponMsg}
                </div>
              )}

              {/* Totals Breakdown */}
              <div className="rounded-2xl bg-white border border-[#C6A65A]/45 p-4 space-y-1.5 text-xs">
                <div className="flex justify-between text-[#475569]">
                  <span>Subtotal</span>
                  <span>{formatINR(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Coupon Savings ({activeCoupon?.code})</span>
                    <span>-{formatINR(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#475569]">
                  <span>GST (5%)</span>
                  <span>{formatINR(gst)}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-[#9E1B32] pt-2 border-t border-[#C6A65A]/30">
                  <span>Total Payable</span>
                  <span>{formatINR(totalPayable)}</span>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={cartItems.length === 0}
                  onClick={handleConfirmOrder}
                  className="py-3.5 px-4 rounded-xl bg-[#9E1B32] hover:bg-[#E11D48] disabled:opacity-50 text-white font-semibold text-xs shadow-crimson-glow transition"
                >
                  Confirm &amp; Place Order
                </button>
                <Link
                  href={`/customer?${sourceType}=${sourceCode}`}
                  className="py-3.5 px-4 rounded-xl bg-[#C6A65A] hover:brightness-105 text-[#111827] font-bold text-xs flex items-center justify-center gap-1.5 transition"
                >
                  <CreditCard className="w-4 h-4" />
                  Pay UPI &amp; Get PDF Invoice
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
