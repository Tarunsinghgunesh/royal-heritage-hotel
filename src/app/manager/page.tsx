"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  BedDouble,
  Bell,
  Download,
  LayoutDashboard,
  Mail,
  MessageCircle,
  RotateCcw,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import HotelCustomizerStudio from "@/components/HotelCustomizerStudio";
import LiveSyncBadge from "@/components/LiveSyncBadge";
import MenuAndOfferStudio from "@/components/MenuAndOfferStudio";
import { useTapServe } from "@/context/TapServeContext";
import { TapServeOrder } from "@/types/tapserve";
import { formatINR, formatTimeAgo } from "@/utils/formatters";
import {
  buildWhatsAppBillUrl,
  downloadOrderInvoicePdf,
} from "@/utils/pdfInvoice";
import {
  shouldAnnounceOnce,
  sourceLabelToHindi,
  stopVoiceAlert,
  triggerStaffAlert,
} from "@/utils/tapServeAudio";

export default function ManagerPage() {
  const {
    state,
    soundEnabled,
    alertsArmed,
    armPushAndVoice,
    disarmPushAndVoice,
    subscribeEvents,
    approveOrderToKitchen,
    payOrder,
    sendInvoiceEmail,
    approveBooking,
    resetDemo,
  } = useTapServe();

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const isAlertsActive = alertsArmed && soundEnabled;

  useEffect(() => {
    return subscribeEvents((evt) => {
      if (evt.type === "NEW_ORDER" && evt.orderId) {
        if (!shouldAnnounceOnce(`manager:${evt.orderId}:placed`)) return;
        const locHindi = sourceLabelToHindi(evt.sourceLabel);
        triggerStaffAlert({
          title: `New TapServe Order — ${evt.sourceLabel || "Guest"}`,
          body: `${evt.itemCount || 1} items received (${evt.orderId}). Open Manager to approve to Kitchen.`,
          hindiMessage: `नया ऑर्डर आया है! ${locHindi} से ${
            evt.itemCount || 1
          } आइटम का नया ऑर्डर मिला है।`,
          chimeKind: "manager",
          soundEnabled,
          tag: `manager-${evt.orderId}`,
        });
      } else if (evt.type === "ORDER_STAGE_CHANGED" && evt.stage === "accepted") {
        stopVoiceAlert();
      } else if (evt.type === "NEW_BOOKING") {
        if (!shouldAnnounceOnce(`manager:booking:${evt.timestamp}`)) return;
        triggerStaffAlert({
          title: `New Room / Banquet Booking Request`,
          body: `${evt.sourceLabel || "Direct Suite"} inquiry received.`,
          hindiMessage:
            "रिसेप्शन अलर्ट! नई रूम या बैंक्वेट बुकिंग की रिक्वेस्ट आई है।",
          chimeKind: "manager",
          soundEnabled,
          tag: `booking-${evt.timestamp}`,
        });
      }
    });
  }, [subscribeEvents, soundEnabled]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4500);
  };

  const handleMarkPaidAndEmail = async (order: TapServeOrder) => {
    payOrder(order.id, "upi");
    const paidObj: TapServeOrder = {
      ...order,
      paymentStatus: "paid",
      paymentChannel: "upi",
    };
    const res = await sendInvoiceEmail(paidObj);
    if (res.ok) {
      showToast(`✅ Invoice PDF Sent to ${res.toEmail || order.guestEmail}!`);
    }
  };

  const handleResendInvoice = async (order: TapServeOrder) => {
    const res = await sendInvoiceEmail(order);
    if (res.ok) {
      showToast(`✅ Invoice PDF Sent to ${res.toEmail || order.guestEmail}!`);
    } else {
      showToast(`Error: ${res.error || "Could not send email"}`);
    }
  };

  const incomingOrders = state.orders.filter((o) => o.stage === "placed");
  const activeOrders = state.orders.filter((o) => o.stage !== "placed");

  const paidRevenue = state.orders
    .filter((o) => o.paymentStatus === "paid")
    .reduce((s, o) => s + o.totalAmount, 0);
  const pendingRevenue = state.orders
    .filter((o) => o.paymentStatus === "pending")
    .reduce((s, o) => s + o.totalAmount, 0);
  const upiRevenue = state.orders
    .filter((o) => o.paymentChannel === "upi")
    .reduce((s, o) => s + o.totalAmount, 0);
  const cashOrFolioRevenue = state.orders
    .filter((o) => o.paymentChannel !== "upi")
    .reduce((s, o) => s + o.totalAmount, 0);
  const tableRevenue = state.orders
    .filter((o) => o.sourceType === "table")
    .reduce((s, o) => s + o.totalAmount, 0);
  const roomRevenue = state.orders
    .filter((o) => o.sourceType === "room")
    .reduce((s, o) => s + o.totalAmount, 0);

  return (
    <div className="aurelia-bg min-h-screen py-8">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 space-y-8">
        <AnimatePresence>
          {toastMsg && (
            <motion.div
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              className="fixed top-20 right-4 z-50 bg-[#161922] border border-[#10B981]/50 px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2 text-xs text-[#10B981] font-semibold max-w-md"
            >
              <Mail className="w-4 h-4 shrink-0" />
              <span>{toastMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="aurelia-card rounded-3xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-[#F59E0B] font-bold">
                <LayoutDashboard className="w-3.5 h-3.5" />
                Manager Operations Console
              </span>
              <LiveSyncBadge />
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white">
              {state.hotelSettings.hotelName} — Live Manager Panel
            </h1>
            <p className="text-xs text-slate-400">
              Exact Table/Room Hindi voice alerts (stops automatically once approved), OS Push notifications, Menu/Offer/Coupon CRUD &amp; White-Label Settings.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={async () => {
                if (isAlertsActive) {
                  disarmPushAndVoice();
                  return;
                }
                await armPushAndVoice();
                triggerStaffAlert({
                  title: `${state.hotelSettings.hotelName} Manager Alerts ON`,
                  body: "Push Notifications, Chimes & Hindi Female Voice stay ON until turned off.",
                  hindiMessage:
                    "मैनेजर वॉयस और पुश अलर्ट शुरू हो गए हैं! जब तक आप बंद नहीं करेंगे, यह चालू रहेंगे।",
                  chimeKind: "manager",
                  soundEnabled: true,
                  tag: "manager-test",
                });
              }}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-semibold text-xs transition border ${
                isAlertsActive
                  ? "bg-[#10B981]/15 border-[#10B981]/40 text-[#10B981]"
                  : "bg-gold-gradient border-[#F59E0B] text-[#0B0D12] shadow-amber-glow"
              }`}
            >
              <Bell className="w-4 h-4" />
              {isAlertsActive
                ? "🔔 Push & Voice ON (Turn Off)"
                : "🔔 Enable Push & Sound"}
            </button>

            <button
              type="button"
              onClick={() => resetDemo()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F43F5E]/15 border border-[#F43F5E]/40 text-[#F43F5E] text-xs font-semibold"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Demo Data
            </button>
          </div>
        </div>

        {/* Revenue KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="aurelia-card rounded-2xl p-4">
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              Paid Revenue
            </div>
            <div className="font-serif text-2xl font-bold text-[#10B981] mt-1">
              {formatINR(paidRevenue)}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Pending: {formatINR(pendingRevenue)}
            </div>
          </div>
          <div className="aurelia-card rounded-2xl p-4">
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              UPI vs Cash / Folio
            </div>
            <div className="font-serif text-2xl font-bold text-white mt-1">
              {formatINR(upiRevenue)}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Cash/Folio: {formatINR(cashOrFolioRevenue)}
            </div>
          </div>
          <div className="aurelia-card rounded-2xl p-4">
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              Table vs Room Dining
            </div>
            <div className="font-serif text-2xl font-bold text-[#F59E0B] mt-1">
              {formatINR(tableRevenue)}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              In-Room: {formatINR(roomRevenue)}
            </div>
          </div>
          <div className="aurelia-card rounded-2xl p-4">
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              Captured Guest CRM
            </div>
            <div className="font-serif text-2xl font-bold text-white mt-1">
              {state.guests.length} Profiles
            </div>
            <div className="text-[11px] text-[#38BDF8] font-semibold mt-0.5">
              {state.bookings.length} Direct Booking(s)
            </div>
          </div>
        </div>

        {/* Incoming Orders + Room Bookings + Guest CRM */}
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 aurelia-card rounded-3xl p-5 space-y-4">
            <h2 className="font-serif text-xl font-bold text-white flex items-center gap-2">
              <UtensilsCrossed className="w-5 h-5 text-[#F59E0B]" />
              Incoming Orders Queue ({incomingOrders.length} Waiting Approval)
            </h2>

            {incomingOrders.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#242936] bg-[#0B0D12] p-6 text-center text-xs text-slate-400">
                All incoming orders approved! New QR orders will appear &amp; announce here once until approved.
              </div>
            ) : (
              <div className="space-y-3">
                {incomingOrders.map((o) => (
                  <motion.div
                    key={o.id}
                    layout
                    className="rounded-2xl bg-[#0B0D12] border border-[#F59E0B]/50 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-[#F59E0B] text-[#0B0D12] font-bold text-xs">
                          {o.sourceLabel}
                        </span>
                        <span className="font-mono text-xs font-bold text-white">
                          {o.id}
                        </span>
                        <span className="text-xs text-slate-400">• {o.guestName}</span>
                      </div>
                      <span className="text-xs text-[#38BDF8] font-semibold">
                        {formatTimeAgo(o.createdAt)}
                      </span>
                    </div>

                    <div className="text-xs text-slate-200 font-medium">
                      {o.items.map((i) => `${i.qty}× ${i.name}`).join(" • ")}
                    </div>
                    {o.specialNotes && (
                      <div className="text-[11px] text-[#F59E0B] bg-[#F59E0B]/10 px-2.5 py-1 rounded-lg border border-[#F59E0B]/30">
                        Note: {o.specialNotes}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#242936]">
                      <div className="text-xs">
                        <strong className="text-[#F59E0B]">{formatINR(o.totalAmount)}</strong>{" "}
                        <span className="text-slate-400">
                          ({o.paymentStatus.toUpperCase()} • {o.paymentChannel.toUpperCase()})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => approveOrderToKitchen(o.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gold-gradient text-[#0B0D12] font-bold text-xs shadow-amber-glow hover:brightness-110"
                      >
                        Approve &amp; Send to Kitchen
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            <div className="pt-3 border-t border-[#242936] space-y-2">
              <div className="text-xs uppercase tracking-wider text-slate-400 font-bold">
                Approved &amp; Paid Orders ({activeOrders.length})
              </div>
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {activeOrders.map((o) => (
                  <div
                    key={o.id}
                    className="rounded-xl bg-[#0B0D12] border border-[#242936] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-white">
                        {o.sourceLabel} • {o.guestName} ({o.stage.toUpperCase()})
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {o.id} • {formatINR(o.totalAmount)} •{" "}
                        <span
                          className={
                            o.paymentStatus === "paid"
                              ? "text-[#10B981] font-bold"
                              : "text-[#F59E0B] font-bold"
                          }
                        >
                          {o.paymentStatus.toUpperCase()}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {o.paymentStatus === "pending" && (
                        <button
                          type="button"
                          onClick={() => handleMarkPaidAndEmail(o)}
                          className="px-2.5 py-1 rounded-lg bg-[#10B981]/15 border border-[#10B981]/40 text-[#10B981] text-[11px] font-semibold"
                        >
                          Mark Paid + Email PDF
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleResendInvoice(o)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#161922] border border-[#242936] text-slate-200 text-[11px] font-semibold hover:border-[#F59E0B]"
                      >
                        <Mail className="w-3 h-3" /> Resend PDF
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          downloadOrderInvoicePdf(
                            o,
                            state.hotelSettings.hotelName,
                            state.hotelSettings.address,
                            state.hotelSettings.phone,
                            state.hotelSettings.email
                          )
                        }
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#161922] border border-[#242936] text-slate-300 text-[11px]"
                        title="Download PDF"
                      >
                        <Download className="w-3 h-3" />
                      </button>
                      <a
                        href={buildWhatsAppBillUrl(
                          o,
                          state.hotelSettings.hotelName
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#10B981]/15 border border-[#10B981]/35 text-[#10B981] text-[11px]"
                        title="Share on WhatsApp"
                      >
                        <MessageCircle className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="aurelia-card rounded-3xl p-5 space-y-3">
              <h2 className="font-serif text-xl font-bold text-white flex items-center gap-2">
                <BedDouble className="w-5 h-5 text-[#F59E0B]" />
                Room &amp; Banquet Inquiries ({state.bookings.length})
              </h2>
              <div className="space-y-2.5 max-h-56 overflow-y-auto">
                {state.bookings.map((bk) => (
                  <div
                    key={bk.id}
                    className="rounded-2xl bg-[#0B0D12] border border-[#242936] p-3.5 text-xs space-y-2"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-bold text-white">
                          {bk.guestName} • {bk.roomType}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {bk.checkInDate} → {bk.checkOutDate} ({bk.guests}P) •{" "}
                          {formatINR(bk.estimatedAmount)}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                          bk.status === "approved"
                            ? "bg-[#10B981]/15 border-[#10B981]/35 text-[#10B981]"
                            : "bg-[#F59E0B]/15 border-[#F59E0B]/35 text-[#F59E0B]"
                        }`}
                      >
                        {bk.status}
                      </span>
                    </div>
                    {bk.status === "pending" && (
                      <button
                        type="button"
                        onClick={() => approveBooking(bk.id)}
                        className="w-full py-1.5 rounded-xl bg-[#10B981]/15 border border-[#10B981]/40 text-[#10B981] font-semibold text-[11px]"
                      >
                        Approve Direct Booking
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="aurelia-card rounded-3xl p-5 space-y-3">
              <h2 className="font-serif text-xl font-bold text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-[#F59E0B]" />
                Guest CRM Directory ({state.guests.length})
              </h2>
              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                {state.guests.map((g) => (
                  <div
                    key={g.id}
                    className="rounded-2xl bg-[#0B0D12] border border-[#242936] p-3 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <div className="font-bold text-white flex items-center gap-2">
                        <span>{g.name}</span>
                        <span className="px-2 py-0.5 rounded-full bg-[#F59E0B]/15 text-[#F59E0B] text-[10px] font-semibold">
                          {g.tier === "Platinum" ? "Royal" : g.tier}
                        </span>
                      </div>
                      <span className="text-[#F59E0B] font-bold">{g.points} pts</span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {g.mobile} • {g.visitCount} Visits • {formatINR(g.totalSpent)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <MenuAndOfferStudio />
        <HotelCustomizerStudio />
      </div>
    </div>
  );
}
