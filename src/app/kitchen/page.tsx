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
    <div className="aurelia-bg min-h-screen py-8">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 space-y-6">
        <div className="aurelia-card rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-[#38BDF8] font-bold">
                <ChefHat className="w-4 h-4" />
                Kitchen Display System (KDS)
              </span>
              <LiveSyncBadge />
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white">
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
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-xs self-start sm:self-auto transition border ${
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
        </div>

        {kdsOrders.length === 0 ? (
          <div className="aurelia-card rounded-3xl p-12 text-center space-y-2">
            <ChefHat className="w-10 h-10 text-[#F59E0B] mx-auto opacity-80" />
            <h2 className="font-serif text-2xl font-bold text-white">
              Kitchen Clear
            </h2>
            <p className="text-xs text-slate-400">
              Waiting for Manager to approve incoming orders.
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
                  className={`rounded-3xl p-5 border flex flex-col justify-between gap-4 bg-[#161922] ${
                    isReady
                      ? "border-[#10B981]"
                      : isPreparing
                      ? "border-[#F59E0B]"
                      : "border-[#38BDF8]"
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-xl bg-[#F59E0B] text-[#0B0D12] font-bold text-sm">
                        {order.sourceLabel}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0B0D12] border border-[#242936] font-mono text-xs text-[#38BDF8] font-bold">
                        <Clock className="w-3.5 h-3.5" />
                        {formatElapsed(order.acceptedAt || order.createdAt, nowMs)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>
                        Ticket <strong className="text-white">{order.id}</strong>
                      </span>
                      <span>Guest: {order.guestName}</span>
                    </div>

                    <ul className="space-y-2 pt-2 border-t border-[#242936]">
                      {order.items.map((item) => (
                        <li
                          key={item.menuItemId}
                          className="flex items-center justify-between text-sm bg-[#0B0D12] border border-[#242936] rounded-xl px-3 py-2"
                        >
                          <span className="flex items-center gap-2 text-white font-semibold">
                            <span
                              className={`w-2.5 h-2.5 rounded-full ${
                                item.isVeg ? "bg-[#10B981]" : "bg-[#F43F5E]"
                              }`}
                            />
                            {item.name}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-[#F59E0B]/20 text-[#F59E0B] font-bold text-xs">
                            ×{item.qty}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {order.specialNotes && (
                      <div className="rounded-xl bg-[#F59E0B]/15 border border-[#F59E0B]/35 px-3 py-2 text-xs text-[#F59E0B] font-semibold">
                        Chef Note: {order.specialNotes}
                      </div>
                    )}
                  </div>

                  <div className="pt-2">
                    {order.stage === "accepted" && (
                      <button
                        type="button"
                        onClick={() => startPreparingOrder(order.id)}
                        className="w-full py-3.5 rounded-2xl bg-[#F59E0B] hover:brightness-110 text-[#0B0D12] font-bold text-sm flex items-center justify-center gap-2 transition"
                      >
                        <Flame className="w-4 h-4" />
                        Start Preparing
                      </button>
                    )}

                    {order.stage === "preparing" && (
                      <button
                        type="button"
                        onClick={() => markOrderReady(order.id)}
                        className="w-full py-3.5 rounded-2xl bg-[#10B981] hover:brightness-110 text-[#0B0D12] font-bold text-sm flex items-center justify-center gap-2 transition shadow-lg"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Mark READY (Alert Waiter)
                      </button>
                    )}

                    {order.stage === "ready" && (
                      <div className="w-full py-3 rounded-2xl bg-[#10B981]/15 border border-[#10B981]/40 text-[#10B981] font-bold text-xs text-center">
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
    </div>
  );
}
