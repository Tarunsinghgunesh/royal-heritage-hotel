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
  requestPushPermission,
  shouldAnnounceOnce,
  sourceLabelToHindi,
  triggerStaffAlert,
  unlockBrowserAudio,
} from "@/utils/tapServeAudio";

export default function WaiterPage() {
  const {
    state,
    soundEnabled,
    setSoundEnabled,
    subscribeEvents,
    markOrderServed,
  } = useTapServe();

  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [pushPerm, setPushPerm] = useState<string>("default");

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setPushPerm(Notification.permission);
    }
  }, []);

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
            <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-gold font-semibold">
              <BellRing className="w-4 h-4 animate-bounce" />
              Waiter &amp; Butler Service App
            </span>
            <LiveSyncBadge />
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl text-white">
            Ready to Serve ({readyOrders.length})
          </h1>
        </div>
        <button
          type="button"
          onClick={async () => {
            unlockBrowserAudio();
            setSoundEnabled(true);
            setAudioUnlocked(true);
            const perm = await requestPushPermission();
            setPushPerm(perm);
            triggerStaffAlert({
              title: `${state.hotelSettings.hotelName} Waiter Alerts Active`,
              body: "Ready-to-Serve Push Notifications, Chimes & Hindi Female Voice enabled.",
              hindiMessage:
                "वेटर पुश और वॉयस अलर्ट सक्रिय हो गए हैं।",
              chimeKind: "waiter",
              soundEnabled: true,
              tag: "waiter-test",
            });
          }}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-semibold text-xs transition ${
            audioUnlocked || pushPerm === "granted"
              ? "bg-emerald-500/20 border border-emerald-400/50 text-emerald-300"
              : "bg-gold-gradient text-obsidian"
          }`}
        >
          <Bell className="w-4 h-4" />
          {audioUnlocked || pushPerm === "granted"
            ? "🔔 Push & Sound Alerts Active"
            : "🔔 Enable Push & Sound Alerts"}
        </button>
      </div>

      {readyOrders.length === 0 ? (
        <div className="glass-panel rounded-3xl p-10 text-center space-y-2">
          <UtensilsCrossed className="w-9 h-9 text-gold mx-auto opacity-80" />
          <div className="font-serif text-xl text-white">No Pickups Waiting</div>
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
              className="rounded-3xl bg-gradient-to-br from-emerald-950/60 via-midnight to-obsidian border-2 border-emerald-400/70 p-5 shadow-[0_0_30px_-5px_rgba(52,211,153,0.45)] space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
                  <span className="px-3.5 py-1 rounded-xl bg-emerald-400 text-obsidian font-bold text-sm">
                    PICK UP: {order.sourceLabel}
                  </span>
                </div>
                <span className="text-xs text-emerald-300 font-semibold">
                  {order.id} • {formatTimeAgo(order.readyAt || order.createdAt)}
                </span>
              </div>

              <div className="text-xs text-slate-300">
                Guest: <strong className="text-white">{order.guestName}</strong>
              </div>

              <div className="space-y-1.5">
                {order.items.map((item) => (
                  <div
                    key={item.menuItemId}
                    className="flex justify-between items-center rounded-xl bg-obsidian/80 px-3.5 py-2 text-sm text-white"
                  >
                    <span>
                      <strong className="text-gold">{item.qty}×</strong>{" "}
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
                className="w-full py-3.5 rounded-2xl bg-gold-gradient text-obsidian font-bold text-sm flex items-center justify-center gap-2 shadow-gold-glow hover:brightness-110 transition"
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
          <div className="text-xs uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            In Kitchen Preparation ({cookingOrders.length})
          </div>
          <div className="space-y-2">
            {cookingOrders.map((o) => (
              <div
                key={o.id}
                className="rounded-xl bg-obsidian/75 border border-white/10 px-3.5 py-2.5 flex items-center justify-between text-xs"
              >
                <span className="text-white font-medium">
                  {o.sourceLabel} ({o.items.length} items) — {o.guestName}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold uppercase">
                  {o.stage}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
