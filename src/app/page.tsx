"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BedDouble,
  CalendarCheck,
  Compass,
  Sparkles,
  Star,
  UtensilsCrossed,
} from "lucide-react";
import HeritageHero3D from "@/components/HeritageHero3D";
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
  const hotel = state.hotelSettings;

  const activePrompt =
    AI_CONCIERGE_PROMPTS.find((p) => p.id === selectedPromptId) ||
    AI_CONCIERGE_PROMPTS[0];

  const suggestedDishes = state.menu.filter((m) =>
    activePrompt.dishIds.includes(m.id)
  );

  return (
    <div className="space-y-20 pb-20">
      {/* 1. Full-Bleed Heritage Palace Hero */}
      <HeritageHero3D />

      {/* 2. Interactive 360° Property & Table/Suite Explorer */}
      <section
        id="property-3d"
        className="max-w-[1400px] mx-auto px-4 sm:px-6 space-y-6 scroll-mt-24"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-rose-700 font-bold mb-1.5">
              <Compass className="w-3.5 h-3.5" />
              360° Interactive Spatial Tour
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#3B0714]">
              Explore {hotel.hotelName} in 360°
            </h2>
            <p className="text-xs sm:text-sm text-[#6B2135] mt-1">
              Drag to look around Courtyard Dining tables, Heritage Suites, and
              the Grand Wedding Lawn, or tap any pin to browse the menu and
              reserve instantly.
            </p>
          </div>
          <Link
            href="/customer?table=T1"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gold-gradient text-white font-semibold text-xs shadow-gold-glow self-start hover:brightness-110 transition"
          >
            <UtensilsCrossed className="w-3.5 h-3.5" />
            Order Now
          </Link>
        </div>

        <Property3DExplorer />
      </section>

      {/* 3. AI Smart Concierge ("Aaj Kya Try Karein?") */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="luxury-white-card rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-rose-100 pb-5">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-800 text-[11px] font-bold mb-2">
                <Sparkles className="w-3.5 h-3.5 text-rose-600" />
                Chef&rsquo;s AI Tasting Guide
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#3B0714]">
                &ldquo;Aaj Kya Try Karein?&rdquo; — Curated Dishes &amp; Combos
              </h2>
              <p className="text-xs sm:text-sm text-[#6B2135] mt-1">
                Freshly prepared Rajasthani royal specialties, tandoor platters,
                and signature mocktails served to your table or suite.
              </p>
            </div>

            <Link
              href={activePrompt.actionHref}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-gold-gradient text-white hover:brightness-110 font-semibold text-xs shrink-0 shadow-gold-glow transition"
            >
              {activePrompt.actionLabel}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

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
                      ? "bg-gold-gradient text-white border-rose-700 shadow-gold-glow"
                      : "bg-rose-50 text-[#3B0714] border-rose-200 hover:border-rose-500 hover:bg-rose-100"
                  }`}
                >
                  {prompt.label}
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl bg-gradient-to-r from-[#881337] to-[#BE123C] text-white p-4 sm:p-5 flex items-start gap-3 shadow-gold-glow">
            <Sparkles className="w-5 h-5 text-rose-200 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs uppercase tracking-wider text-rose-200 font-semibold">
                {activePrompt.hindiPrompt}
              </div>
              <p className="text-sm text-white mt-1 leading-relaxed">
                {activePrompt.recommendation}
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {suggestedDishes.map((dish) => (
              <div
                key={dish.id}
                className="rounded-2xl border border-rose-200 bg-rose-50/50 overflow-hidden flex flex-col justify-between group hover:shadow-gold-glow transition"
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
                    <span className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-rose-800 text-white font-serif text-xs font-semibold shadow">
                      {formatINR(dish.price)}
                    </span>
                  </div>
                  <div className="p-3.5">
                    <div className="text-[10px] uppercase tracking-wider text-rose-700 font-bold">
                      {dish.category}
                    </div>
                    <h3 className="font-serif text-base font-bold text-[#3B0714] mt-0.5">
                      {dish.name}
                    </h3>
                    <p className="text-[11px] text-[#6B2135] line-clamp-2 mt-1">
                      {dish.description}
                    </p>
                  </div>
                </div>
                <div className="px-3.5 pb-3.5">
                  <Link
                    href="/customer?table=T1"
                    className="block w-full py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-center text-xs font-semibold transition"
                  >
                    Order to Table / Room →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Heritage Rooms & Grand Celebrations */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-rose-700 font-bold mb-1.5">
              <BedDouble className="w-3.5 h-3.5" />
              {hotel.roomsCount} Luxury Heritage Rooms &amp; Suites
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#3B0714]">
              Suites, Courtyard Stays &amp; Grand Banquets
            </h2>
          </div>
          <Link
            href="/customer?tab=booking"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-rose-300 text-rose-800 hover:bg-rose-50 text-xs font-semibold shadow-sm"
          >
            Book Room / Banquet <ArrowRight className="w-3.5 h-3.5" />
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
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-rose-800/95 text-white text-[10px] font-semibold">
                    {r.tag}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="font-serif text-lg font-bold text-[#3B0714]">
                    {r.name}
                  </h3>
                  <div className="text-sm font-bold text-rose-700 mt-1">
                    {formatINR(r.rate)}{" "}
                    <span className="text-xs font-normal text-[#6B2135]">
                      / night • Direct Best Rate
                    </span>
                  </div>
                </div>
              </div>
              <div className="p-4 pt-0">
                <Link
                  href="/customer?tab=booking"
                  className="block w-full py-2.5 rounded-xl bg-gold-gradient hover:brightness-110 text-white text-center text-xs font-semibold shadow-gold-glow transition"
                >
                  Reserve Direct
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Royal Guest Privileges & Loyalty */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="glass-panel rounded-3xl p-6 sm:p-8 shadow-gold-glow grid lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-2.5">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-rose-700 font-bold">
              <Award className="w-4 h-4" />
              Direct Guest Loyalty &amp; Instant Rewards
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#3B0714]">
              Enjoy Member Savings, Instant Kitchen Tracking &amp;{" "}
              {hotel.googleRating}★ Hospitality
            </h2>
            <p className="text-xs sm:text-sm text-[#6B2135] leading-relaxed max-w-2xl">
              Order directly from your table or suite to unlock complimentary
              loyalty points, instant member privileges (code{" "}
              <strong className="text-rose-800">BARSO5</strong> or{" "}
              <strong className="text-emerald-700">WELCOME10</strong>), and
              live kitchen status updates—rated {hotel.googleRating}★ across{" "}
              {hotel.reviewCount}+ verified guest reviews.
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
            <Link
              href="/customer?tab=loyalty"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-gold-gradient text-white font-semibold text-xs shadow-gold-glow hover:brightness-110 transition"
            >
              <Star className="w-4 h-4 fill-white" />
              View My Loyalty Card
            </Link>
            <Link
              href="/customer?tab=booking"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-rose-300 bg-rose-50 text-rose-800 font-semibold text-xs hover:bg-rose-100 transition"
            >
              <CalendarCheck className="w-4 h-4 text-rose-700" />
              Plan Wedding / Event
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
