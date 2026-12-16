"use client";

import React, { useEffect } from "react";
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
    <div className="aurelia-bg min-h-screen py-8">
      <div className="max-w-3xl mx-auto px-4 space-y-6">
        <div className="aurelia-card rounded-3xl p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-[#10B981] font-bold">
                <BellRing className="w-4 h-4 animate-bounce" />
                Waiter &amp; Butler Service App
              </span>
              <LiveSyncBadge />
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white">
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
        </div>

        {readyOrders.length === 0 ? (
          <div className="aurelia-card rounded-3xl p-10 text-center space-y-2">
            <UtensilsCrossed className="w-9 h-9 text-[#F59E0B] mx-auto opacity-80" />
            <div className="font-serif text-xl font-bold text-white">
              No Pickups Waiting
            </div>
            <p className="text-xs text-slate-400">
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
                className="rounded-3xl bg-[#161922] border-2 border-[#10B981] p-5 shadow-[0_12px_30px_-8px_rgba(16,185,129,0.35)] space-y-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-3 h-3 rounded-full bg-[#10B981] animate-ping" />
                    <span className="px-3.5 py-1 rounded-xl bg-[#10B981] text-[#0B0D12] font-bold text-sm">
                      PICK UP: {order.sourceLabel}
                    </span>
                  </div>
                  <span className="text-xs text-[#10B981] font-semibold">
                    {order.id} • {formatTimeAgo(order.readyAt || order.createdAt)}
                  </span>
                </div>

                <div className="text-xs text-slate-400">
                  Guest: <strong className="text-white">{order.guestName}</strong>
                </div>

                <div className="space-y-1.5">
                  {order.items.map((item) => (
                    <div
                      key={item.menuItemId}
                      className="flex justify-between items-center rounded-xl bg-[#0B0D12] border border-[#242936] px-3.5 py-2 text-sm text-white"
                    >
                      <span>
                        <strong className="text-[#F59E0B]">{item.qty}×</strong>{" "}
                        {item.name}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {item.isVeg ? "Veg" : "Non-Veg"}
                      </span>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => markOrderServed(order.id)}
                  className="w-full py-3.5 rounded-2xl bg-gold-gradient text-[#0B0D12] font-bold text-sm flex items-center justify-center gap-2 shadow-amber-glow hover:brightness-110 transition"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  Mark Served
                </button>
              </motion.div>
            ))}
          </div>
        )}

        {cookingOrders.length > 0 && (
          <div className="aurelia-card rounded-3xl p-5 space-y-3">
            <div className="text-xs uppercase tracking-wider text-[#F59E0B] font-semibold flex items-center gap-2">
              <Clock className="w-3.5 h-3.5" />
              In Kitchen Preparation ({cookingOrders.length})
            </div>
            <div className="space-y-2">
              {cookingOrders.map((o) => (
                <div
                  key={o.id}
                  className="rounded-xl bg-[#0B0D12] border border-[#242936] px-3.5 py-2.5 flex items-center justify-between text-xs"
                >
                  <span className="text-white font-semibold">
                    {o.sourceLabel} ({o.items.length} items) — {o.guestName}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#38BDF8]/15 border border-[#38BDF8]/35 text-[#38BDF8] font-semibold text-[10px]">
                    {o.stage.toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
