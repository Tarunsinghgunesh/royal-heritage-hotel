"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Bell, ChefHat, Clock, Flame, CheckCircle2 } from "lucide-react";
import LiveSyncBadge from "@/components/LiveSyncBadge";
import { useTapServe } from "@/context/TapServeContext";
import {
  requestPushPermission,
  shouldAnnounceOnce,
  sourceLabelToHindi,
  triggerStaffAlert,
  unlockBrowserAudio,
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
    setSoundEnabled,
    subscribeEvents,
    startPreparingOrder,
    markOrderReady,
  } = useTapServe();

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [pushPerm, setPushPerm] = useState<string>("default");

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setPushPerm(Notification.permission);
    }
  }, []);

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
            <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-cyan-live font-semibold">
              <ChefHat className="w-4 h-4" />
              Kitchen Display System (KDS)
            </span>
            <LiveSyncBadge />
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl text-white">
            Live Culinary Prep Queue ({kdsOrders.length})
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
              title: `${state.hotelSettings.hotelName} Kitchen Alerts Active`,
              body: "OS Push Notifications, Chimes & Hindi Female Voice enabled for KDS.",
              hindiMessage:
                "किचन वॉयस अलर्ट और पुश नोटिफिकेशन शुरू हो गए हैं।",
              chimeKind: "kitchen",
              soundEnabled: true,
              tag: "kitchen-test",
            });
          }}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-xs shadow-gold-glow self-start sm:self-auto transition ${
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

      {kdsOrders.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center space-y-2">
          <ChefHat className="w-10 h-10 text-gold mx-auto opacity-80" />
          <h2 className="font-serif text-2xl text-white">Kitchen Clear</h2>
          <p className="text-xs text-slate-400">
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
                className={`rounded-3xl p-5 border flex flex-col justify-between gap-4 ${
                  isReady
                    ? "bg-emerald-950/35 border-emerald-400/50"
                    : isPreparing
                    ? "bg-amber-950/30 border-amber-400/50"
                    : "bg-midnight/90 border-cyan-live/45 shadow-cyan-glow"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-xl bg-gold text-obsidian font-bold text-sm">
                      {order.sourceLabel}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-obsidian border border-white/15 font-mono text-xs text-cyan-live font-bold">
                      <Clock className="w-3.5 h-3.5" />
                      {formatElapsed(order.acceptedAt || order.createdAt, nowMs)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span>
                      Ticket <strong className="text-white">{order.id}</strong>
                    </span>
                    <span>Guest: {order.guestName}</span>
                  </div>

                  <ul className="space-y-2 pt-2 border-t border-white/10">
                    {order.items.map((item) => (
                      <li
                        key={item.menuItemId}
                        className="flex items-center justify-between text-sm bg-obsidian/70 rounded-xl px-3 py-2"
                      >
                        <span className="flex items-center gap-2 text-white font-medium">
                          <span
                            className={`w-2.5 h-2.5 rounded-full ${
                              item.isVeg ? "bg-emerald-400" : "bg-rose-500"
                            }`}
                          />
                          {item.name}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-gold/20 text-champagne font-bold text-xs">
                          ×{item.qty}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {order.specialNotes && (
                    <div className="rounded-xl bg-amber-500/15 border border-amber-400/40 px-3 py-2 text-xs text-amber-200 font-medium">
                      Chef Note: {order.specialNotes}
                    </div>
                  )}
                </div>

                <div className="pt-2">
                  {order.stage === "accepted" && (
                    <button
                      type="button"
                      onClick={() => startPreparingOrder(order.id)}
                      className="w-full py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-obsidian font-bold text-sm flex items-center justify-center gap-2 transition"
                    >
                      <Flame className="w-4 h-4" />
                      Start Preparing
                    </button>
                  )}

                  {order.stage === "preparing" && (
                    <button
                      type="button"
                      onClick={() => markOrderReady(order.id)}
                      className="w-full py-3.5 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-obsidian font-bold text-sm flex items-center justify-center gap-2 transition shadow-lg"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Mark READY (Alert Waiter)
                    </button>
                  )}

                  {order.stage === "ready" && (
                    <div className="w-full py-3 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-semibold text-xs text-center">
                      ✓ Ready at Pass — Waiter Notified!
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
