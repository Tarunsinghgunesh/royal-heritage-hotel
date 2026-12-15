"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BedDouble,
  BellRing,
  ChefHat,
  Crown,
  LayoutDashboard,
  QrCode,
  Smartphone,
  Sparkles,
  TrendingUp,
  UtensilsCrossed,
  CheckCircle2,
} from "lucide-react";
import Property3DExplorer from "@/components/Property3DExplorer";
import SmartImage from "@/components/SmartImage";
import { useTapServe } from "@/context/TapServeContext";
import { AI_CONCIERGE_PROMPTS, ROOM_SHOWCASE_IMAGES } from "@/data/tapserveSeed";
import { formatINR } from "@/utils/formatters";

export default function HomePage() {
  const { state } = useTapServe();
  const [selectedPromptId, setSelectedPromptId] = useState(
    AI_CONCIERGE_PROMPTS[0].id
  );

  const activePrompt =
    AI_CONCIERGE_PROMPTS.find((p) => p.id === selectedPromptId) ||
    AI_CONCIERGE_PROMPTS[0];

  const suggestedDishes = state.menu.filter((m) =>
    activePrompt.dishIds.includes(m.id)
  );

  const demoPanels = [
    {
      title: "Customer QR Panel",
      desc: "Auto-detect Table/Room QR, Returning Guest Loyalty, 105/110 Formula & Live Tracker.",
      href: "/customer?table=T1",
      icon: Smartphone,
      badge: "Tab 1",
    },
    {
      title: "Manager Console",
      desc: "Approve orders to KDS, generate live Coupons, Revenue & Guest CRM.",
      href: "/manager",
      icon: LayoutDashboard,
      badge: "Tab 2",
    },
    {
      title: "Kitchen KDS",
      desc: "Dark-mode live prep tickets with running timer & Waiter voice alerts.",
      href: "/kitchen",
      icon: ChefHat,
      badge: "Tab 3",
    },
    {
      title: "Waiter Alert App",
      desc: "Pulsing Ready-to-Serve alerts with 1-tap Mark as Served.",
      href: "/waiter",
      icon: BellRing,
      badge: "Tab 4",
    },
    {
      title: "Founder Dashboard",
      desc: "Owner revenue, Repeat Guest Rate & Direct vs OTA Savings Calculator.",
      href: "/founder",
      icon: TrendingUp,
      badge: "Tab 5",
    },
    {
      title: "Live QR Studio",
      desc: "Scannable QR codes for Tables T1–T15 & Rooms R101–R132 + Standee Print.",
      href: "/qr-codes",
      icon: QrCode,
      badge: "QR",
    },
  ];

  return (
    <div className="space-y-20 pb-20">
      {/* 1. Luxury Hero + 3D AI Interactive Property Explorer */}
      <section className="pt-8 sm:pt-12 max-w-[1400px] mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-hud text-xs text-champagne"
            >
              <Crown className="w-3.5 h-3.5 text-gold" />
              5-Star Rajasthani Heritage Luxury • {state.brand.city}
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.06 }}
              className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-white leading-[1.08]"
            >
              Experience{" "}
              <span className="gold-shimmer-text">{state.brand.hotelName}</span>{" "}
              in 3D AI &amp; TapServe
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 }}
              className="text-sm sm:text-base text-slate-300 leading-relaxed"
            >
              {state.brand.tagline}. Explore our Heritage Exterior, Courtyard Dining, Poolside, Banquet Lawn, and Jharokha@Rani Mahal suites in interactive 3D—then test the live 5-panel TapServe chain synced across browser tabs.
            </motion.p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/customer?table=T1"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-gold-gradient text-obsidian font-semibold text-xs shadow-gold-glow hover:brightness-110 transition"
            >
              <UtensilsCrossed className="w-4 h-4" />
              Open Customer QR Demo
            </Link>
            <Link
              href="/qr-codes"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full glass-panel text-champagne hover:border-gold text-xs font-semibold transition"
            >
              <QrCode className="w-4 h-4 text-gold" />
              Scan Table / Room QRs
            </Link>
          </div>
        </div>

        {/* Interactive 3D Showcase */}
        <Property3DExplorer />
      </section>

      {/* 2. AI Smart Concierge ("Aaj kya try karein?") */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="luxury-white-card rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0C1220] text-[#EAD9A6] text-[11px] font-semibold mb-2">
                <Sparkles className="w-3.5 h-3.5 text-[#C6A65A]" />
                AI Smart Concierge
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl text-[#0C1220]">
                &ldquo;Aaj kya try karein?&rdquo; — Personalized Picks
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Tap any mood below for instant chef specials, veg/non-veg combos, romantic courtyard seating, or suite upgrades.
              </p>
            </div>

            <Link
              href={activePrompt.actionHref}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#0C1220] text-[#EAD9A6] hover:bg-[#18233C] font-semibold text-xs shrink-0 transition"
            >
              {activePrompt.actionLabel}
              <ArrowRight className="w-4 h-4 text-[#C6A65A]" />
            </Link>
          </div>

          {/* Prompt Pills */}
          <div className="flex flex-wrap gap-2">
            {AI_CONCIERGE_PROMPTS.map((prompt) => {
              const active = prompt.id === activePrompt.id;
              return (
                <button
                  key={prompt.id}
                  type="button"
                  onClick={() => setSelectedPromptId(prompt.id)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition border ${
                    active
                      ? "bg-[#C6A65A] text-[#0C1220] border-[#C6A65A] shadow-md"
                      : "bg-slate-100 text-slate-700 border-slate-200 hover:border-[#C6A65A]"
                  }`}
                >
                  {prompt.label}
                </button>
              );
            })}
          </div>

          {/* AI Answer + Curated Cards */}
          <div className="rounded-2xl bg-[#0C1220] text-white p-4 sm:p-5 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-[#C6A65A] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs uppercase tracking-wider text-[#C6A65A] font-semibold">
                {activePrompt.hindiPrompt}
              </div>
              <p className="text-sm text-slate-100 mt-1 leading-relaxed">
                {activePrompt.recommendation}
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {suggestedDishes.map((dish) => (
              <div
                key={dish.id}
                className="rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  <div className="h-36 relative overflow-hidden">
                    <SmartImage
                      src={dish.image}
                      alt={dish.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <span
                      className={`absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/95 ${
                        dish.isVeg ? "text-emerald-700" : "text-rose-700"
                      }`}
                    >
                      {dish.isVeg ? "● VEG" : "▲ NON-VEG"}
                    </span>
                    <span className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-[#0C1220] text-[#EAD9A6] font-serif text-xs font-semibold">
                      {formatINR(dish.price)}
                    </span>
                  </div>
                  <div className="p-3.5">
                    <div className="text-[10px] uppercase tracking-wider text-[#9b7d39] font-bold">
                      {dish.category}
                    </div>
                    <h3 className="font-serif text-base font-semibold text-[#0C1220] mt-0.5">
                      {dish.name}
                    </h3>
                    <p className="text-[11px] text-slate-600 line-clamp-2 mt-1">
                      {dish.description}
                    </p>
                  </div>
                </div>
                <div className="px-3.5 pb-3.5">
                  <Link
                    href="/customer?table=T1"
                    className="block w-full py-2 rounded-xl bg-[#0C1220] hover:bg-[#C6A65A] hover:text-[#0C1220] text-white text-center text-xs font-semibold transition"
                  >
                    Order via TapServe →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Live 5-Tab Demo Chain Launcher */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-gold font-semibold mb-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-live" />
              BroadcastChannel Real-Time Sync
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl text-white">
              Live 5-Panel Ecosystem (Open in Separate Tabs)
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Open Customer, Manager, Kitchen, Waiter, and Founder in side-by-side browser tabs to demonstrate instant voice &amp; status sync.
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {demoPanels.map((panel) => {
            const Icon = panel.icon;
            return (
              <Link
                key={panel.href}
                href={panel.href}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-panel rounded-3xl p-5 hover:border-gold transition group flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-gold/15 border border-gold/35 flex items-center justify-center text-gold group-hover:scale-105 transition">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-[10px] font-bold text-champagne uppercase">
                      {panel.badge} • New Tab ↗
                    </span>
                  </div>
                  <h3 className="font-serif text-xl text-white group-hover:text-champagne transition">
                    {panel.title}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {panel.desc}
                  </p>
                </div>
                <div className="text-xs font-semibold text-gold flex items-center gap-1.5">
                  Launch {panel.title} <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. Jharokha@Rani Mahal & Royal Suites Showcase */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-gold font-semibold mb-1.5">
              <BedDouble className="w-3.5 h-3.5" />
              Rooms R101 – R132
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl text-white">
              Jharokha@Rani Mahal &amp; Heritage Suites
            </h2>
          </div>
          <Link
            href="/rooms"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full glass-panel text-champagne hover:border-gold text-xs font-semibold"
          >
            View All Rooms (#101–110) <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {ROOM_SHOWCASE_IMAGES.map((r) => (
            <div
              key={r.name}
              className="luxury-white-card rounded-3xl overflow-hidden flex flex-col justify-between group"
            >
              <div>
                <div className="h-44 relative overflow-hidden">
                  <SmartImage
                    src={r.image}
                    alt={r.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#0C1220]/90 text-[#EAD9A6] text-[10px] font-semibold">
                    {r.tag}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="font-serif text-lg font-semibold text-[#0C1220]">
                    {r.name}
                  </h3>
                  <div className="text-sm font-bold text-[#9b7d39] mt-1">
                    {formatINR(r.rate)}{" "}
                    <span className="text-xs font-normal text-slate-500">
                      / night • 0% OTA fee
                    </span>
                  </div>
                </div>
              </div>
              <div className="p-4 pt-0">
                <Link
                  href="/customer?room=R101"
                  className="block w-full py-2.5 rounded-xl bg-[#0C1220] hover:bg-[#C6A65A] hover:text-[#0C1220] text-white text-center text-xs font-semibold transition"
                >
                  Direct Book / In-Room Dining
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
