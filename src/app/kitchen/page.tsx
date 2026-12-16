"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Bell, ChefHat, Clock, Flame, CheckCircle2 } from "lucide-react";
import LiveSyncBadge from "@/components/LiveSyncBadge";
import { useTapServe } from "@/context/TapServeContext";
import {
  shouldAnnounceOnce,
  sourceLabelToHindi,
  triggerStaffAlert,
} from "@/utils/tapServeAudio";

function formatElapsed(iso: string, nowMs: number): string {
  const diff = Math.max(0, Math.floor((nowMs - new Date(iso).getTime()) / 1000));
  const mins = Math.floor(diff / 60);
  const secs = diff % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function KitchenPage() {
  const {
    state,
    soundEnabled,
    alertsArmed,
    armPushAndVoice,
    disarmPushAndVoice,
    subscribeEvents,
    startPreparingOrder,
    markOrderReady,
  } = useTapServe();

  const [nowMs, setNowMs] = useState(() => Date.now());
  const isAlertsActive = alertsArmed && soundEnabled;

  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    return subscribeEvents((evt) => {
      if (
        evt.type === "ORDER_STAGE_CHANGED" &&
        evt.stage === "accepted" &&
        evt.orderId
      ) {
        if (!shouldAnnounceOnce(`kitchen:${evt.orderId}:accepted`)) return;
        const locHindi = sourceLabelToHindi(evt.sourceLabel);
        triggerStaffAlert({
          title: `Kitchen Ticket — ${evt.sourceLabel || "Guest"}`,
          body: `${evt.itemCount || 1} items forwarded by Manager. Tap Start Preparing.`,
          hindiMessage: `किचन अलर्ट! ${locHindi} के लिए ${
            evt.itemCount || 1
          } आइटम बनाने का नया ऑर्डर आया है।`,
          chimeKind: "kitchen",
          soundEnabled,
          tag: `kitchen-${evt.orderId}`,
        });
      }
    });
  }, [subscribeEvents, soundEnabled]);

  const kdsOrders = state.orders.filter(
    (o) =>
      o.stage === "accepted" || o.stage === "preparing" || o.stage === "ready"
  );

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="glass-panel rounded-3xl p-5 sm:p-6 shadow-gold-glow flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-rose-700 font-bold">
              <ChefHat className="w-4 h-4" />
              Kitchen Display System (KDS)
            </span>
            <LiveSyncBadge />
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#3B0714]">
            Live Culinary Prep Queue ({kdsOrders.length})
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
              title: `${state.hotelSettings.hotelName} Kitchen Alerts ON`,
              body: "Push Notifications, Chimes & Hindi Female Voice stay ON until you turn them off.",
              hindiMessage:
                "किचन वॉयस और पुश अलर्ट शुरू हो गए हैं। जब तक आप बंद नहीं करेंगे, यह चालू रहेंगे।",
              chimeKind: "kitchen",
              soundEnabled: true,
              tag: "kitchen-test",
            });
          }}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-xs shadow-gold-glow self-start sm:self-auto transition ${
            isAlertsActive
              ? "bg-emerald-50 border border-emerald-300 text-emerald-800 hover:bg-emerald-100"
              : "bg-gold-gradient text-white"
          }`}
        >
          <Bell className="w-4 h-4" />
          {isAlertsActive
            ? "🔔 Push & Voice ON (Click to Turn Off)"
            : "🔔 Enable Push & Sound Alerts"}
        </button>
      </div>

      {kdsOrders.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center space-y-2">
          <ChefHat className="w-10 h-10 text-rose-700 mx-auto opacity-80" />
          <h2 className="font-serif text-2xl font-bold text-[#3B0714]">
            Kitchen Clear
          </h2>
          <p className="text-xs text-[#6B2135]">
            Waiting for Manager to approve incoming orders from /manager.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {kdsOrders.map((order) => {
            const isPreparing = order.stage === "preparing";
            const isReady = order.stage === "ready";
            return (
              <motion.div
                key={order.id}
                layout
                className={`rounded-3xl p-5 border-2 flex flex-col justify-between gap-4 shadow-md ${
                  isReady
                    ? "bg-emerald-50 border-emerald-400"
                    : isPreparing
                    ? "bg-amber-50 border-amber-400"
                    : "bg-white border-rose-400 shadow-gold-glow"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-xl bg-rose-700 text-white font-bold text-sm">
                      {order.sourceLabel}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 font-mono text-xs text-rose-800 font-bold">
                      <Clock className="w-3.5 h-3.5" />
                      {formatElapsed(order.acceptedAt || order.createdAt, nowMs)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-[#6B2135]">
                    <span>
                      Ticket <strong className="text-[#3B0714]">{order.id}</strong>
                    </span>
                    <span>Guest: {order.guestName}</span>
                  </div>

                  <ul className="space-y-2 pt-2 border-t border-rose-200">
                    {order.items.map((item) => (
                      <li
                        key={item.menuItemId}
                        className="flex items-center justify-between text-sm bg-rose-50/70 border border-rose-100 rounded-xl px-3 py-2"
                      >
                        <span className="flex items-center gap-2 text-[#3B0714] font-semibold">
                          <span
                            className={`w-2.5 h-2.5 rounded-full ${
                              item.isVeg ? "bg-emerald-600" : "bg-rose-600"
                            }`}
                          />
                          {item.name}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-rose-700 text-white font-bold text-xs">
                          ×{item.qty}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {order.specialNotes && (
                    <div className="rounded-xl bg-amber-100 border border-amber-300 px-3 py-2 text-xs text-amber-900 font-semibold">
                      Chef Note: {order.specialNotes}
                    </div>
                  )}
                </div>

                <div className="pt-2">
                  {order.stage === "accepted" && (
                    <button
                      type="button"
                      onClick={() => startPreparingOrder(order.id)}
                      className="w-full py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm flex items-center justify-center gap-2 transition shadow"
                    >
                      <Flame className="w-4 h-4" />
                      Start Preparing
                    </button>
                  )}

                  {order.stage === "preparing" && (
                    <button
                      type="button"
                      onClick={() => markOrderReady(order.id)}
                      className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition shadow-lg"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Mark READY (Alert Waiter)
                    </button>
                  )}

                  {order.stage === "ready" && (
                    <div className="w-full py-3 rounded-2xl bg-emerald-100 border border-emerald-400 text-emerald-800 font-bold text-xs text-center">
                      ✓ Ready for Waiter Pickup
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
