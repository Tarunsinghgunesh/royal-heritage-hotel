"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import {
  Award,
  BedDouble,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  Heart,
  History,
  Mail,
  MessageCircle,
  Minus,
  PartyPopper,
  Plus,
  QrCode,
  Search,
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
import {
  buildWhatsAppBillUrl,
  downloadOrderInvoicePdf,
} from "@/utils/pdfInvoice";
import {
  playLuxuryChime,
  shouldAnnounceOnce,
  sourceLabelToHindi,
  speakCustomerPaymentGreeting,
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

const STAGES: { key: OrderStage; label: string }[] = [
  { key: "placed", label: "Placed" },
  { key: "accepted", label: "Accepted" },
  { key: "preparing", label: "Preparing" },
  { key: "ready", label: "Ready" },
  { key: "served", label: "Served" },
];

function CustomerPanelInner() {
  const searchParams = useSearchParams();
  const {
    state,
    soundEnabled,
    guestCart,
    addToGuestCart,
    setGuestCartQty,
    clearGuestCart,
    findGuestByContact,
    placeOrder,
    payOrder,
    sendInvoiceEmail,
    createBooking,
    boostGoogleReview,
  } = useTapServe();

  const qpTable = searchParams.get("table");
  const qpRoom = searchParams.get("room");
  const qpTab = searchParams.get("tab");

  const [sourceType, setSourceType] = useState<"table" | "room">(
    qpRoom ? "room" : "table"
  );
  const [sourceCode, setSourceCode] = useState<string>(
    qpRoom ? qpRoom.toUpperCase() : qpTable ? qpTable.toUpperCase() : "T1"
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

  const [activeTab, setActiveTab] = useState<"dining" | "booking">(
    qpTab === "booking" ? "booking" : "dining"
  );

  useEffect(() => {
    if (qpTab === "booking") {
      setActiveTab("booking");
    } else if (qpTab === "loyalty") {
      setActiveTab("dining");
      const el = document.getElementById("loyalty-orders");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  }, [qpTab]);

  const [catFilter, setCatFilter] = useState<string>("All");
  const [dietFilter, setDietFilter] = useState<"all" | "veg" | "non-veg">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const cart = guestCart;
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

  // Room & Wedding/Banquet Inquiry Calculator (650 Seating / 1000 Floating)
  const [bookingMode, setBookingMode] = useState<"room" | "banquet">("room");
  const [bookRoomType, setBookRoomType] =
    useState<DirectRoomBooking["roomType"]>("Jharokha@Rani Mahal");
  const [bookCheckIn, setBookCheckIn] = useState("2026-12-18");
  const [bookCheckOut, setBookCheckOut] = useState("2026-12-20");
  const [bookGuests, setBookGuests] = useState(2);
  const [lawnSeatingMode, setLawnSeatingMode] = useState<
    "650 Seating" | "1000 Floating Lawn"
  >("650 Seating");
  const [banquetPlateTier, setBanquetPlateTier] = useState(2450);
  const [bookNotes, setBookNotes] = useState("");
  const [bookingConfirmedId, setBookingConfirmedId] = useState<string | null>(
    null
  );

  // Active Order / Dynamic UPI QR Modal / Invoice Email Toast / Review Booster
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [upiModalOrder, setUpiModalOrder] = useState<TapServeOrder | null>(null);
  const [reviewBoosterOpen, setReviewBoosterOpen] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [invoiceToast, setInvoiceToast] = useState<string | null>(null);
  const [sendingEmail, setSendingEmail] = useState(false);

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
    const q = searchQuery.trim().toLowerCase();
    return state.menu.filter((item) => {
      if (catFilter !== "All" && item.category !== catFilter) return false;
      if (dietFilter === "veg" && !item.isVeg) return false;
      if (dietFilter === "non-veg" && item.isVeg) return false;
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [state.menu, catFilter, dietFilter, searchQuery]);

  const cartItems: OrderCartItem[] = useMemo(() => {
    return Object.entries(cart)
      .filter(([, q]) => q > 0)
      .map(([id, qty]) => {
        const item = state.menu.find((m) => m.id === id);
        if (!item) return null;
        const baseOrOffer =
          item.offerPercent && item.offerPercent > 0
            ? Math.round(item.price * (1 - item.offerPercent / 100))
            : item.price;
        const effectivePrice =
          item.offerPercent && item.offerPercent > 0
            ? baseOrOffer
            : state.formula105Enabled
            ? Math.round(Math.round(item.price * 1.1) * 0.95)
            : item.price;
        return {
          menuItemId: item.id,
          name: item.name,
          qty,
          unitPrice: effectivePrice,
          isVeg: item.isVeg,
        };
      })
      .filter((x): x is OrderCartItem => x !== null);
  }, [cart, state.menu, state.formula105Enabled]);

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

  const showInvoiceToast = (msg: string) => {
    setInvoiceToast(msg);
    setTimeout(() => setInvoiceToast(null), 5000);
  };

  const triggerAutoEmailInvoice = async (order: TapServeOrder) => {
    setSendingEmail(true);
    const res = await sendInvoiceEmail(order);
    setSendingEmail(false);
    if (res.ok) {
      showInvoiceToast(
        `Invoice PDF Sent to ${res.toEmail || order.guestEmail || "guest@grandbarso.in"}!`
      );
    } else {
      showInvoiceToast(
        `Invoice PDF ready to download (Email note: ${res.error || "check API key"}).`
      );
    }
  };

  const handleQty = (id: string, delta: number) => {
    addToGuestCart(id, delta);
  };

  const handleOrderAgain = (order: TapServeOrder) => {
    for (const item of order.items) {
      const liveItem = state.menu.find((m) => m.id === item.menuItemId);
      if (liveItem && liveItem.available) {
        setGuestCartQty(item.menuItemId, (cart[item.menuItemId] || 0) + item.qty);
      }
    }
    showInvoiceToast(`Added items from ${order.id} to your tray!`);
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

  const handlePlaceOrder = async (openUpiNow: boolean) => {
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
      payNow: false,
    });

    unlockBrowserAudio();
    speakTapServeAlert(
      `धन्यवाद ${res.orderObj.guestName} जी! ${sourceLabelToHindi(
        res.orderObj.sourceLabel
      )} का आपका ऑर्डर मैनेजर के पास भेज दिया गया है।`,
      soundEnabled,
      "success"
    );
    clearGuestCart();
    setSpecialNotes("");
    setActiveOrderId(res.orderId);

    if (openUpiNow) {
      setUpiModalOrder(res.orderObj);
    }
  };

  const handleSimulateUpiSuccess = async () => {
    if (!upiModalOrder) return;
    unlockBrowserAudio();
    const paidOrder: TapServeOrder = {
      ...upiModalOrder,
      paymentStatus: "paid",
      paymentChannel: "upi",
    };
    payOrder(upiModalOrder.id, "upi");
    shouldAnnounceOnce(`customer:paid:${paidOrder.id}`);
    speakCustomerPaymentGreeting({
      guestName: paidOrder.guestName,
      hotelName: state.hotelSettings.hotelName,
      amountFormatted: formatINR(paidOrder.totalAmount),
      soundEnabled,
    });
    setUpiModalOrder(null);
    setReviewBoosterOpen(true);
    await triggerAutoEmailInvoice(paidOrder);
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

  useEffect(() => {
    if (
      trackedOrder &&
      trackedOrder.paymentStatus === "paid" &&
      trackedOrder.id === activeOrderId
    ) {
      if (shouldAnnounceOnce(`customer:paid:${trackedOrder.id}`)) {
        speakCustomerPaymentGreeting({
          guestName: trackedOrder.guestName,
          hotelName: state.hotelSettings.hotelName,
          amountFormatted: formatINR(trackedOrder.totalAmount),
          soundEnabled,
        });
      }
    }
  }, [trackedOrder, activeOrderId, state.hotelSettings.hotelName, soundEnabled]);

  const guestOrderHistory = useMemo(() => {
    if (!recognizedGuest) return [];
    const phoneDigits = recognizedGuest.mobile.replace(/\D/g, "").slice(-10);
    return state.orders.filter(
      (o) => o.guestMobile.replace(/\D/g, "").slice(-10) === phoneDigits
    );
  }, [recognizedGuest, state.orders]);

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const rateMap: Record<DirectRoomBooking["roomType"], number> = {
      "Jharokha@Rani Mahal": 22500,
      "Heritage Deluxe Suite": 12500,
      "Family Courtyard Villa": 36000,
      "Royal Darbar Banquet / Lawn": 250000,
    };
    const nights = Math.max(
      1,
      Math.round(
        (new Date(bookCheckOut).getTime() - new Date(bookCheckIn).getTime()) /
          86400000
      ) || 1
    );
    const est =
      bookingMode === "banquet"
        ? 250000 + bookGuests * banquetPlateTier
        : rateMap[bookRoomType] * nights;

    const bk = createBooking({
      guestName: guestName.trim() || "Guest Inquiry",
      guestMobile: guestMobile.trim() || "9829012345",
      guestEmail: guestEmail.trim() || "guest@grandbarso.in",
      roomType:
        bookingMode === "banquet"
          ? "Royal Darbar Banquet / Lawn"
          : bookRoomType,
      roomCode:
        bookingMode === "banquet"
          ? lawnSeatingMode
          : sourceType === "room"
          ? sourceCode
          : "R101",
      checkInDate: bookCheckIn,
      checkOutDate: bookCheckOut,
      guests: bookGuests,
      estimatedAmount: est,
      notes:
        bookingMode === "banquet"
          ? `${lawnSeatingMode} • ${formatINR(banquetPlateTier)}/plate • ${bookNotes}`
          : bookNotes.trim() || undefined,
    });
    setBookingConfirmedId(bk.id);
    playLuxuryChime("success", soundEnabled);
  };

  const maxLawnCap = lawnSeatingMode === "650 Seating" ? 650 : 1000;
  const banquetEstimatedQuote = 250000 + bookGuests * banquetPlateTier;

  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        {/* Live Invoice Email Sent Toast */}
        <AnimatePresence>
          {invoiceToast && (
            <motion.div
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              className="fixed top-20 right-4 z-50 bg-white border-2 border-emerald-500 px-4 py-3 rounded-2xl shadow-lg flex items-center gap-2.5 text-xs text-emerald-800 font-semibold max-w-md"
            >
              <Mail className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{invoiceToast}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Top QR Context Banner */}
        <div className="rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[#E11D48] font-bold">
              <QrCode className="w-3.5 h-3.5" />
              {state.hotelSettings.hotelName} • Direct Smart Service
            </span>
            <h1 className="font-serif text-2xl sm:text-4xl font-bold text-[#111827]">
              {sourceBannerText}
            </h1>
            <p className="text-xs sm:text-sm text-[#475569]">
              Zero commission • Live Kitchen Status • Automated PDF Tax Invoice via Email &amp; WhatsApp
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={`${sourceType}:${sourceCode}`}
              onChange={(e) => {
                const [t, c] = e.target.value.split(":");
                setSourceType(t as "table" | "room");
                setSourceCode(c);
              }}
              className="rounded-xl bg-white border border-[#FECDD3] px-3 py-2 text-xs text-[#111827] font-semibold focus:border-[#E11D48] focus:outline-none"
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
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-[#FFE4E6] border border-[#FECDD3] text-[#BE123C] text-xs font-semibold transition"
            >
              <UserCheck className="w-4 h-4 text-[#E11D48]" />
              {recognizedGuest
                ? `${recognizedGuest.name} (${
                    recognizedGuest.tier === "Platinum" ? "Royal" : recognizedGuest.tier
                  })`
                : guestName
                ? guestName
                : "Guest Login / Loyalty"}
            </button>
          </div>
        </div>

        {/* Returning Guest Recognition Card + Order Again */}
        <div id="loyalty-orders" className="scroll-mt-24">
          {recognizedGuest ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl bg-[#FFF7F8] border border-[#FECDD3] p-5 sm:p-6 space-y-4"
            >
              <div className="grid lg:grid-cols-12 gap-5 items-center">
                <div className="lg:col-span-5 space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E11D48] text-white text-[10px] font-bold uppercase tracking-wider">
                    <Award className="w-3.5 h-3.5" />
                    {recognizedGuest.tier === "Platinum" ? "Royal" : recognizedGuest.tier} Tier Digital Loyalty Card
                  </div>
                  <h2 className="font-serif text-2xl font-bold text-[#111827]">
                    Welcome back, {recognizedGuest.name}!
                  </h2>
                  <p className="text-xs text-[#475569]">
                    {recognizedGuest.visitCount} Visits •{" "}
                    <strong className="text-[#E11D48]">
                      {recognizedGuest.points} Points
                    </strong>{" "}
                    • Lifetime Spend {formatINR(recognizedGuest.totalSpent)}
                  </p>
                </div>

                <div className="lg:col-span-7 space-y-2.5">
                  <div className="text-xs font-bold text-[#111827] flex items-center gap-1.5">
                    <Heart className="w-3.5 h-3.5 text-[#E11D48] fill-[#E11D48]" />
                    Favorite Dishes (1-Tap Add):
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recognizedGuest.favoriteDishes.map((fav) => (
                      <button
                        key={fav}
                        type="button"
                        onClick={() => handleReorderFavorite(fav)}
                        className="px-3 py-1.5 rounded-full bg-white border border-[#FECDD3] text-[#BE123C] hover:bg-[#E11D48] hover:text-white text-xs font-semibold transition"
                      >
                        + {fav}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {guestOrderHistory.length > 0 && (
                <div className="pt-3 border-t border-[#FECDD3] flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-[#475569] flex items-center gap-2">
                    <History className="w-4 h-4 text-[#E11D48] shrink-0" />
                    <span>
                      Last Order <strong className="text-[#111827]">{guestOrderHistory[0].id}</strong>:{" "}
                      {guestOrderHistory[0].items.map((i) => `${i.qty}× ${i.name}`).join(", ")}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleOrderAgain(guestOrderHistory[0])}
                    className="px-4 py-1.5 rounded-xl bg-[#E11D48] hover:bg-[#BE123C] text-white text-xs font-bold transition shadow-sm"
                  >
                    Order Again (1-Tap)
                  </button>
                </div>
              )}
            </motion.div>
          ) : (
            <div className="rounded-2xl bg-[#FFF7F8] border border-[#FECDD3] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-[#111827] font-medium flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#E11D48] shrink-0" />
                Returning guest? Enter mobile/email or test 1-click loyalty recognition:
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => loadDemoGuest("9811472019")}
                  className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#E11D48] hover:text-white border border-[#FECDD3] text-[#BE123C] font-semibold transition"
                >
                  Demo: Aarav Sharma (Gold)
                </button>
                <button
                  type="button"
                  onClick={() => loadDemoGuest("9920188342")}
                  className="px-3 py-1.5 rounded-xl bg-[#FFF1F2] hover:bg-[#E11D48] hover:text-white border border-[#FECDD3] text-[#BE123C] font-semibold transition"
                >
                  Demo: Priya Verma (Royal)
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Live Order Status Tracker + PDF Download + WhatsApp Share */}
        {trackedOrder && (
          <div className="rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs uppercase tracking-wider text-[#E11D48] font-bold">
                  Live Order Status Tracker • {trackedOrder.id} ({trackedOrder.sourceLabel})
                </div>
                <div className="font-serif text-xl font-bold text-[#111827] mt-0.5">
                  {trackedOrder.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}
                </div>
                {trackedOrder.paymentStatus === "paid" && (
                  <div className="text-xs text-emerald-700 font-semibold mt-1">
                    Thank you, <strong>{trackedOrder.guestName}</strong>! Your payment receipt is confirmed.
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold border ${
                    trackedOrder.paymentStatus === "paid"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-white text-[#BE123C] border-[#FECDD3]"
                  }`}
                >
                  {trackedOrder.paymentStatus === "paid" ? "PAID" : "PAYMENT PENDING"}
                </span>
                {trackedOrder.paymentStatus === "pending" && (
                  <button
                    type="button"
                    onClick={() => setUpiModalOrder(trackedOrder)}
                    className="px-3.5 py-1.5 rounded-xl bg-[#E11D48] hover:bg-[#BE123C] text-white font-semibold text-xs shadow-sm transition"
                  >
                    Pay UPI ({formatINR(trackedOrder.totalAmount)})
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    downloadOrderInvoicePdf(
                      trackedOrder,
                      state.hotelSettings.hotelName,
                      state.hotelSettings.address,
                      state.hotelSettings.phone,
                      state.hotelSettings.email
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#FECDD3] bg-white text-xs text-[#BE123C] font-semibold hover:bg-[#FFE4E6] transition"
                >
                  <Download className="w-3.5 h-3.5" /> Download PDF
                </button>
                <a
                  href={buildWhatsAppBillUrl(
                    trackedOrder,
                    state.hotelSettings.hotelName
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-200 bg-emerald-50 text-xs text-emerald-700 font-semibold hover:bg-emerald-100 transition"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> Share on WhatsApp
                </a>
              </div>
            </div>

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
                            ? "bg-[#E11D48] animate-pulse"
                            : "bg-[#BE123C]"
                          : "bg-white border border-[#FECDD3]"
                      }`}
                    />
                    <div
                      className={`text-[10px] sm:text-xs font-semibold ${
                        done ? "text-[#111827]" : "text-[#475569]"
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

        {/* Mode Tabs */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("dining")}
            className={`px-5 py-2.5 rounded-2xl text-xs font-semibold flex items-center gap-2 transition border ${
              activeTab === "dining"
                ? "bg-[#E11D48] border-[#E11D48] text-white shadow-sm"
                : "bg-[#FFF7F8] border-[#FECDD3] text-[#111827] hover:bg-[#FFF1F2]"
            }`}
          >
            <UtensilsCrossed className="w-4 h-4" />
            Digital Menu &amp; Ordering
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("booking")}
            className={`px-5 py-2.5 rounded-2xl text-xs font-semibold flex items-center gap-2 transition border ${
              activeTab === "booking"
                ? "bg-[#E11D48] border-[#E11D48] text-white shadow-sm"
                : "bg-[#FFF7F8] border-[#FECDD3] text-[#111827] hover:bg-[#FFF1F2]"
            }`}
          >
            <BedDouble className="w-4 h-4" />
            Room Booking &amp; Wedding / Banquet Estimator
          </button>
        </div>

        {activeTab === "dining" ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Menu Grid (8 cols) */}
            <div className="lg:col-span-8 space-y-5">
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-[#475569] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search royal dishes..."
                      className="w-full rounded-2xl bg-[#FFF7F8] border border-[#FECDD3] focus:border-[#E11D48] focus:outline-none pl-10 pr-4 py-2 text-xs text-[#111827]"
                    />
                  </div>
                  <div className="inline-flex p-1 rounded-2xl bg-[#FFF7F8] border border-[#FECDD3] self-start">
                    {(["all", "veg", "non-veg"] as const).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDietFilter(d)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                          dietFilter === d
                            ? "bg-[#E11D48] text-white"
                            : "text-[#475569] hover:text-[#111827]"
                        }`}
                      >
                        {d === "all" ? "All" : d === "veg" ? "● Veg" : "▲ Non-Veg"}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                  {CATEGORY_PILLS.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCatFilter(cat.id)}
                      className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap border transition ${
                        catFilter === cat.id
                          ? "bg-[#E11D48] border-[#E11D48] text-white shadow-sm"
                          : "bg-white border-[#FECDD3] text-[#475569] hover:bg-[#FFF1F2]"
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredMenu.map((item) => {
                  const qty = cart[item.id] || 0;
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
                    <div
                      key={item.id}
                      className={`rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] overflow-hidden flex flex-col justify-between ${
                        !item.available ? "opacity-55 grayscale" : ""
                      }`}
                    >
                      <div>
                        <div className="h-40 relative overflow-hidden bg-white">
                          <SmartImage
                            src={item.image}
                            alt={item.name}
                            fallbackSrc="/images/kesariya_paneer_tikka_1796801669468.jpg"
                            className="w-full h-full object-cover"
                          />
                          <span
                            className={`absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/95 border border-[#FECDD3] ${
                              item.isVeg ? "text-emerald-700" : "text-[#BE123C]"
                            }`}
                          >
                            {item.isVeg ? "● PURE VEG" : "▲ NON-VEG"}
                          </span>
                          {itemOffer > 0 ? (
                            <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-[#E11D48] text-white text-[10px] font-bold">
                              {itemOffer}% OFF
                            </span>
                          ) : state.formula105Enabled ? (
                            <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-white/95 border border-[#FECDD3] text-[#BE123C] text-[10px] font-bold">
                              5% OFF (105/110)
                            </span>
                          ) : null}
                        </div>

                        <div className="p-4 space-y-1.5">
                          <div className="flex items-center justify-between text-[11px] text-[#E11D48] font-bold">
                            <span>{item.category}</span>
                            <span className="inline-flex items-center gap-1 text-[#475569] font-medium">
                              <Clock className="w-3 h-3" /> {item.prepTimeMins}m
                            </span>
                          </div>
                          <h3 className="font-serif text-lg font-bold text-[#111827]">
                            {item.name}
                          </h3>
                          <p className="text-xs text-[#475569] line-clamp-2">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      <div className="p-4 pt-2 flex items-center justify-between bg-white/75 border-t border-[#FECDD3]">
                        <div>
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
                        </div>

                        {!item.available ? (
                          <span className="px-3 py-1.5 rounded-xl bg-slate-200 text-slate-600 text-xs font-semibold">
                            Sold Out
                          </span>
                        ) : qty === 0 ? (
                          <button
                            type="button"
                            onClick={() => handleQty(item.id, 1)}
                            className="px-4 py-2 rounded-xl bg-[#E11D48] hover:bg-[#BE123C] text-white text-xs font-semibold transition"
                          >
                            + Add
                          </button>
                        ) : (
                          <div className="inline-flex items-center gap-2 bg-[#E11D48] text-white rounded-xl px-2.5 py-1.5">
                            <button
                              type="button"
                              onClick={() => handleQty(item.id, -1)}
                              className="p-0.5 hover:opacity-80"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-xs font-bold min-w-[16px] text-center">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleQty(item.id, 1)}
                              className="p-0.5 hover:opacity-80"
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
            <div className="lg:col-span-4 rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] p-5 lg:sticky lg:top-24 space-y-4">
              <div className="flex items-center justify-between border-b border-[#FECDD3] pb-3">
                <h2 className="font-serif text-xl font-bold text-[#111827] flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-[#E11D48]" />
                  Smart Checkout
                </h2>
                <span className="text-xs text-[#E11D48] font-bold">
                  {sourceCode}
                </span>
              </div>

              {cartItems.length === 0 ? (
                <p className="text-xs text-[#475569] py-6 text-center border border-dashed border-[#FECDD3] bg-white rounded-2xl px-4">
                  Add royal dishes to unlock instant coupons, UPI QR checkout &amp; automated PDF invoice email.
                </p>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {cartItems.map((ci) => (
                      <div
                        key={ci.menuItemId}
                        className="flex items-center justify-between text-xs bg-white border border-[#FECDD3] rounded-xl px-3 py-2"
                      >
                        <span className="text-[#111827] font-medium">
                          {ci.qty}× {ci.name}
                        </span>
                        <span className="text-[#E11D48] font-bold">
                          {formatINR(ci.unitPrice * ci.qty)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <input
                    type="text"
                    value={specialNotes}
                    onChange={(e) => setSpecialNotes(e.target.value)}
                    placeholder="Special cooking notes (Jain, mild spice...)"
                    className="w-full rounded-xl bg-white border border-[#FECDD3] px-3 py-2 text-xs text-[#111827] focus:border-[#E11D48] focus:outline-none"
                  />

                  <div className="space-y-1.5">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Tag className="w-3.5 h-3.5 text-[#E11D48] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value)}
                          placeholder="Coupon (BARSO5 / WELCOME10)"
                          className="w-full rounded-xl bg-white border border-[#FECDD3] pl-8 pr-3 py-2 text-xs text-[#111827] uppercase focus:border-[#E11D48] focus:outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleApplyCoupon}
                        className="px-3.5 py-2 rounded-xl bg-white border border-[#FECDD3] text-[#BE123C] text-xs font-semibold hover:bg-[#FFE4E6] transition"
                      >
                        Apply
                      </button>
                    </div>
                    {couponFeedback && (
                      <div className="text-[11px] text-[#E11D48] font-semibold">
                        {couponFeedback}
                      </div>
                    )}
                  </div>

                  <div className="rounded-2xl bg-white border border-[#FECDD3] p-3.5 space-y-1.5 text-xs">
                    <div className="flex justify-between text-[#475569]">
                      <span>Subtotal</span>
                      <span className="font-semibold text-[#111827]">
                        {formatINR(subtotal)}
                      </span>
                    </div>
                    {discountAmount > 0 && (
                      <div className="flex justify-between text-emerald-700 font-medium">
                        <span>Discount ({activeCoupon?.code})</span>
                        <span>-{formatINR(discountAmount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-[#475569]">
                      <span>GST (5%)</span>
                      <span>{formatINR(gstAmount)}</span>
                    </div>
                    <div className="flex justify-between text-base font-bold text-[#E11D48] pt-2 border-t border-[#FECDD3]">
                      <span>Total Payable</span>
                      <span>{formatINR(grandTotal)}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                    {(
                      [
                        { id: "upi", label: "UPI QR" },
                        { id: "cash", label: "Cash / Card" },
                        { id: "room-folio", label: "Room Bill" },
                      ] as const
                    ).map((ch) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => setPaymentChannel(ch.id)}
                        className={`py-2 rounded-xl border font-semibold transition ${
                          paymentChannel === ch.id
                            ? "bg-[#E11D48] border-[#E11D48] text-white"
                            : "bg-white border-[#FECDD3] text-[#475569]"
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
                      className="py-3 rounded-2xl border border-[#FECDD3] bg-white text-[#BE123C] font-semibold text-xs hover:bg-[#FFE4E6] transition"
                    >
                      Place Order
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePlaceOrder(true)}
                      className="py-3 rounded-2xl bg-[#E11D48] hover:bg-[#BE123C] text-white font-semibold text-xs transition flex items-center justify-center gap-1.5"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      Pay via UPI QR
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Room Booking & Wedding / Banquet Inquiry Calculator */
          <div className="max-w-3xl mx-auto rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs uppercase tracking-widest text-[#E11D48] font-bold">
                  Zero-Commission Direct Booking
                </div>
                <h2 className="font-serif text-3xl font-bold text-[#111827] mt-1">
                  Suites &amp; Wedding Lawn Capacity Estimator
                </h2>
              </div>

              <div className="inline-flex p-1 rounded-2xl bg-white border border-[#FECDD3]">
                <button
                  type="button"
                  onClick={() => {
                    setBookingMode("room");
                    setBookGuests(2);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                    bookingMode === "room"
                      ? "bg-[#E11D48] text-white"
                      : "text-[#475569]"
                  }`}
                >
                  <BedDouble className="w-3.5 h-3.5 inline mr-1" /> Room Stay
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBookingMode("banquet");
                    setBookGuests(450);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                    bookingMode === "banquet"
                      ? "bg-[#E11D48] text-white"
                      : "text-[#475569]"
                  }`}
                >
                  <PartyPopper className="w-3.5 h-3.5 inline mr-1" /> Wedding / Banquet
                </button>
              </div>
            </div>

            {bookingConfirmedId && (
              <div className="rounded-2xl bg-white border border-emerald-300 p-4 flex items-center gap-3 text-xs text-emerald-700 font-semibold">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>
                  Booking Inquiry <strong>{bookingConfirmedId}</strong> synced live to Manager Panel!
                </span>
              </div>
            )}

            <form onSubmit={handleBookingSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Full Name"
                  className="rounded-xl bg-white border border-[#FECDD3] px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#E11D48] focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={guestMobile}
                  onChange={(e) => setGuestMobile(e.target.value)}
                  placeholder="Mobile Number"
                  className="rounded-xl bg-white border border-[#FECDD3] px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#E11D48] focus:outline-none"
                />
                <input
                  type="email"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="Email for PDF Quote"
                  className="rounded-xl bg-white border border-[#FECDD3] px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#E11D48] focus:outline-none"
                />
              </div>

              {bookingMode === "room" ? (
                <div className="grid sm:grid-cols-2 gap-3">
                  <select
                    value={bookRoomType}
                    onChange={(e) =>
                      setBookRoomType(
                        e.target.value as DirectRoomBooking["roomType"]
                      )
                    }
                    className="rounded-xl bg-white border border-[#FECDD3] px-3.5 py-2.5 text-xs text-[#111827]"
                  >
                    <option value="Jharokha@Rani Mahal">
                      Jharokha@Rani Mahal (₹22,500/nt)
                    </option>
                    <option value="Heritage Deluxe Suite">
                      King Garden View / Deluxe (₹14,500/nt)
                    </option>
                    <option value="Family Courtyard Villa">
                      Double Heritage Suite (₹16,500/nt)
                    </option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={bookGuests}
                    onChange={(e) => setBookGuests(Number(e.target.value))}
                    placeholder="Guests"
                    className="rounded-xl bg-white border border-[#FECDD3] px-3.5 py-2.5 text-xs text-[#111827]"
                  />
                </div>
              ) : (
                <div className="rounded-2xl bg-white border border-[#FECDD3] p-4 space-y-3">
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {(["650 Seating", "1000 Floating Lawn"] as const).map((cap) => (
                      <button
                        key={cap}
                        type="button"
                        onClick={() => {
                          setLawnSeatingMode(cap);
                          setBookGuests(cap === "650 Seating" ? 500 : 850);
                        }}
                        className={`p-3 rounded-xl border text-xs font-semibold text-left transition ${
                          lawnSeatingMode === cap
                            ? "bg-[#E11D48] border-[#E11D48] text-white"
                            : "bg-[#FFF7F8] border-[#FECDD3] text-[#111827]"
                        }`}
                      >
                        {cap} Capacity Format
                      </button>
                    ))}
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3 items-center">
                    <div>
                      <label className="block text-xs text-[#475569] mb-1">
                        Estimated Guests: <strong className="text-[#111827]">{bookGuests}</strong> / {maxLawnCap}
                      </label>
                      <input
                        type="range"
                        min={100}
                        max={maxLawnCap}
                        step={25}
                        value={Math.min(bookGuests, maxLawnCap)}
                        onChange={(e) => setBookGuests(Number(e.target.value))}
                        className="w-full accent-[#E11D48]"
                      />
                    </div>
                    <select
                      value={banquetPlateTier}
                      onChange={(e) => setBanquetPlateTier(Number(e.target.value))}
                      className="rounded-xl bg-[#FFF7F8] border border-[#FECDD3] px-3 py-2 text-xs text-[#111827]"
                    >
                      <option value={1850}>Silver Heritage (₹1,850/plate)</option>
                      <option value={2450}>Gold Maharaja (₹2,450/plate)</option>
                      <option value={3400}>Royal Platinum (₹3,400/plate)</option>
                    </select>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-[#FECDD3] text-xs">
                    <span className="text-[#475569]">
                      Lawn Base (₹2,50,000) + Catering
                    </span>
                    <strong className="font-serif text-xl text-[#E11D48]">
                      {formatINR(banquetEstimatedQuote)}
                    </strong>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#475569] mb-1">
                    Check-In / Event Date
                  </label>
                  <input
                    type="date"
                    value={bookCheckIn}
                    onChange={(e) => setBookCheckIn(e.target.value)}
                    className="w-full rounded-xl bg-white border border-[#FECDD3] px-3 py-2 text-xs text-[#111827]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#475569] mb-1">
                    Check-Out Date
                  </label>
                  <input
                    type="date"
                    value={bookCheckOut}
                    onChange={(e) => setBookCheckOut(e.target.value)}
                    className="w-full rounded-xl bg-white border border-[#FECDD3] px-3 py-2 text-xs text-[#111827]"
                  />
                </div>
              </div>

              <textarea
                rows={2}
                value={bookNotes}
                onChange={(e) => setBookNotes(e.target.value)}
                placeholder="Special requests (early check-in, floral mandap, airport pickup)..."
                className="w-full rounded-xl bg-white border border-[#FECDD3] px-3.5 py-2.5 text-xs text-[#111827]"
              />

              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-[#E11D48] hover:bg-[#BE123C] text-white font-semibold text-xs transition"
              >
                Submit Direct Inquiry to Manager Panel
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
              className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
            >
              <motion.div
                initial={{ scale: 0.94, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-white border border-[#FECDD3] w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-4"
              >
                <div className="flex items-center justify-between border-b border-[#FECDD3] pb-3">
                  <h3 className="font-serif text-2xl font-bold text-[#111827]">
                    Guest Details &amp; PDF Invoice Email
                  </h3>
                  <button
                    type="button"
                    onClick={() => setProfileModalOpen(false)}
                    className="p-2 rounded-full border border-[#FECDD3] bg-[#FFF1F2] text-[#E11D48]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => loadDemoGuest("9811472019")}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-[#FFF1F2] text-[#BE123C] border border-[#FECDD3] font-semibold"
                  >
                    Aarav (9811472019)
                  </button>
                  <button
                    type="button"
                    onClick={() => loadDemoGuest("9920188342")}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-[#FFE4E6] text-[#BE123C] border border-[#FECDD3] font-semibold"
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
                    className="w-full rounded-xl bg-[#FFF7F8] border border-[#FECDD3] px-3.5 py-2.5 text-sm text-[#111827]"
                  />
                  <input
                    type="email"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="Email for Automated PDF Invoice"
                    className="w-full rounded-xl bg-[#FFF7F8] border border-[#FECDD3] px-3.5 py-2.5 text-sm text-[#111827]"
                  />
                  <input
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full rounded-xl bg-[#FFF7F8] border border-[#FECDD3] px-3.5 py-2.5 text-sm text-[#111827]"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setProfileModalOpen(false)}
                  className="w-full py-3 rounded-2xl bg-[#E11D48] hover:bg-[#BE123C] text-white font-semibold text-xs"
                >
                  Save &amp; Continue
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dynamic UPI QR Payment Modal */}
        <AnimatePresence>
          {upiModalOrder && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
            >
              <motion.div
                initial={{ scale: 0.94, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-white border border-[#FECDD3] w-full max-w-md rounded-2xl p-6 space-y-4 text-center shadow-2xl"
              >
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#E11D48]">
                    Dynamic UPI QR Checkout
                  </span>
                  <button
                    type="button"
                    onClick={() => setUpiModalOrder(null)}
                    className="p-1.5 rounded-full bg-[#FFF1F2] text-[#E11D48]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="font-serif text-2xl font-bold text-[#111827]">
                  Pay {formatINR(upiModalOrder.totalAmount)}
                </div>
                <p className="text-xs text-[#475569]">
                  Scan with GPay, PhonePe, or Paytm for{" "}
                  <strong>{upiModalOrder.sourceLabel}</strong> ({upiModalOrder.id})
                </p>

                <div className="inline-block p-4 rounded-2xl bg-[#FFF7F8] border-2 border-[#FECDD3]">
                  <QRCodeSVG
                    value={`upi://pay?pa=${encodeURIComponent(
                      state.hotelSettings.upiId || "thegrandbarso@upi"
                    )}&pn=${encodeURIComponent(
                      state.hotelSettings.hotelName
                    )}&am=${upiModalOrder.totalAmount}&cu=INR&tn=${upiModalOrder.id}`}
                    size={170}
                    bgColor="#FFFFFF"
                    fgColor="#111827"
                    level="M"
                  />
                </div>

                <button
                  type="button"
                  disabled={sendingEmail}
                  onClick={handleSimulateUpiSuccess}
                  className="w-full py-3.5 rounded-2xl bg-[#E11D48] hover:bg-[#BE123C] text-white font-semibold text-xs transition"
                >
                  {sendingEmail
                    ? "Sending PDF Tax Invoice..."
                    : "Simulate Instant UPI Payment & Email PDF Invoice"}
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Google Review Booster */}
        <AnimatePresence>
          {reviewBoosterOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
            >
              <motion.div
                initial={{ scale: 0.94, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-white border border-[#FECDD3] w-full max-w-md rounded-2xl p-6 shadow-2xl text-center space-y-4"
              >
                <div className="flex justify-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className="w-6 h-6 fill-[#E11D48] text-[#E11D48]" />
                  ))}
                </div>
                <h3 className="font-serif text-2xl font-bold text-[#111827]">
                  Thank You, {guestName || trackedOrder?.guestName || "Guest"}!
                </h3>
                <p className="text-xs text-[#475569]">
                  Your payment receipt &amp; PDF Tax Invoice for{" "}
                  <strong>{state.hotelSettings.hotelName}</strong> are ready! Join{" "}
                  <strong>
                    {state.hotelSettings.reviewCount}+ guests (
                    {state.hotelSettings.googleRating}★ Google Rating)
                  </strong>{" "}
                  and earn <strong>150 Bonus Loyalty Points</strong>.
                </p>
                {reviewSubmitted ? (
                  <div className="text-xs text-emerald-700 font-bold py-2">
                    Thank you! +150 Loyalty Points credited &amp; Google Review recorded.
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      boostGoogleReview();
                      setReviewSubmitted(true);
                    }}
                    className="w-full py-3 rounded-2xl bg-[#E11D48] hover:bg-[#BE123C] text-white font-semibold text-xs"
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
                  className="text-xs text-[#475569] hover:text-[#E11D48] font-medium"
                >
                  Close
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function CustomerPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-6 py-20 text-center text-[#E11D48] text-sm">
          Loading TapServe Customer Panel...
        </div>
      }
    >
      <CustomerPanelInner />
    </Suspense>
  );
}
