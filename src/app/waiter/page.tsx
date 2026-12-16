"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Bell,
  BellRing,
  CheckCircle2,
  Clock,
  UtensilsCrossed,
} from "lucide-react";
import LiveSyncBadge from "@/components/LiveSyncBadge";
import { useTapServe } from "@/context/TapServeContext";
import { formatTimeAgo } from "@/utils/formatters";
import {
  shouldAnnounceOnce,
  sourceLabelToHindi,
  triggerStaffAlert,
} from "@/utils/tapServeAudio";

export default function WaiterPage() {
  const {
    state,
    soundEnabled,
    alertsArmed,
    armPushAndVoice,
    disarmPushAndVoice,
    subscribeEvents,
    markOrderServed,
  } = useTapServe();

  const isAlertsActive = alertsArmed && soundEnabled;

  useEffect(() => {
    return subscribeEvents((evt) => {
      if (
        evt.type === "ORDER_STAGE_CHANGED" &&
        evt.stage === "ready" &&
        evt.orderId
      ) {
        if (!shouldAnnounceOnce(`waiter:${evt.orderId}:ready`)) return;
        const locHindi = sourceLabelToHindi(evt.sourceLabel);
        triggerStaffAlert({
          title: `READY TO SERVE — ${evt.sourceLabel || "Guest"}`,
          body: `Order ${evt.orderId} is hot & ready at the kitchen pass.`,
          hindiMessage: `वेटर अलर्ट! ${locHindi} का ऑर्डर सर्व करने के लिए बिल्कुल तैयार है।`,
          chimeKind: "waiter",
          soundEnabled,
          tag: `waiter-${evt.orderId}`,
        });
      }
    });
  }, [subscribeEvents, soundEnabled]);

  const readyOrders = state.orders.filter((o) => o.stage === "ready");
  const cookingOrders = state.orders.filter(
    (o) => o.stage === "accepted" || o.stage === "preparing"
  );

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <div className="glass-panel rounded-3xl p-5 shadow-gold-glow flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-rose-700 font-bold">
              <BellRing className="w-4 h-4 animate-bounce" />
              Waiter &amp; Butler Service App
            </span>
            <LiveSyncBadge />
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#3B0714]">
            Ready to Serve ({readyOrders.length})
          </h1>
        </div>
        <button
          type="button"
          onClick={async () => {
            if (isAlertsActive) {
              disarmPushAndVoice();
              return;
            }
            await armPushAndVoice();
            triggerStaffAlert({
              title: `${state.hotelSettings.hotelName} Waiter Alerts ON`,
              body: "Ready-to-Serve Push & Hindi Voice stay ON until you turn them off.",
              hindiMessage:
                "वेटर पुश और वॉयस अलर्ट सक्रिय हो गए हैं। जब तक आप बंद नहीं करेंगे, यह चालू रहेंगे।",
              chimeKind: "waiter",
              soundEnabled: true,
              tag: "waiter-test",
            });
          }}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-semibold text-xs transition ${
            isAlertsActive
              ? "bg-emerald-50 border border-emerald-300 text-emerald-800 hover:bg-emerald-100"
              : "bg-gold-gradient text-white shadow-gold-glow"
          }`}
        >
          <Bell className="w-4 h-4" />
          {isAlertsActive
            ? "🔔 Push & Voice ON (Click to Turn Off)"
            : "🔔 Enable Push & Sound Alerts"}
        </button>
      </div>

      {readyOrders.length === 0 ? (
        <div className="glass-panel rounded-3xl p-10 text-center space-y-2">
          <UtensilsCrossed className="w-9 h-9 text-rose-700 mx-auto opacity-80" />
          <div className="font-serif text-xl font-bold text-[#3B0714]">
            No Pickups Waiting
          </div>
          <p className="text-xs text-[#6B2135]">
            When Kitchen marks an order READY, it will pulse here with a Hindi female voice announcement.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {readyOrders.map((order) => (
            <motion.div
              key={order.id}
              initial={{ scale: 0.97, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="rounded-3xl bg-white border-2 border-emerald-500 p-5 shadow-[0_12px_30px_-8px_rgba(16,185,129,0.28)] space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
                  <span className="px-3.5 py-1 rounded-xl bg-emerald-600 text-white font-bold text-sm">
                    PICK UP: {order.sourceLabel}
                  </span>
                </div>
                <span className="text-xs text-emerald-700 font-semibold">
                  {order.id} • {formatTimeAgo(order.readyAt || order.createdAt)}
                </span>
              </div>

              <div className="text-xs text-[#6B2135]">
                Guest: <strong className="text-[#3B0714]">{order.guestName}</strong>
              </div>

              <div className="space-y-1.5">
                {order.items.map((item) => (
                  <div
                    key={item.menuItemId}
                    className="flex justify-between items-center rounded-xl bg-rose-50 border border-rose-100 px-3.5 py-2 text-sm text-[#3B0714]"
                  >
                    <span>
                      <strong className="text-rose-700">{item.qty}×</strong>{" "}
                      {item.name}
                    </span>
                    <span className="text-[11px] text-[#6B2135]">
                      {item.isVeg ? "Veg" : "Non-Veg"}
                    </span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => markOrderServed(order.id)}
                className="w-full py-3.5 rounded-2xl bg-gold-gradient text-white font-bold text-sm flex items-center justify-center gap-2 shadow-gold-glow hover:brightness-110 transition"
              >
                <CheckCircle2 className="w-5 h-5" />
                Mark Served
              </button>
            </motion.div>
          ))}
        </div>
      )}

      {cookingOrders.length > 0 && (
        <div className="glass-panel rounded-3xl p-5 space-y-3">
          <div className="text-xs uppercase tracking-wider text-rose-700 font-semibold flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            In Kitchen Preparation ({cookingOrders.length})
          </div>
          <div className="space-y-2">
            {cookingOrders.map((o) => (
              <div
                key={o.id}
                className="rounded-xl bg-white border border-rose-200 px-3.5 py-2.5 flex items-center justify-between text-xs"
              >
                <span className="text-[#3B0714] font-semibold">
                  {o.sourceLabel} ({o.items.length} items) — {o.guestName}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 font-semibold text-[10px]">
                  {o.stage.toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
