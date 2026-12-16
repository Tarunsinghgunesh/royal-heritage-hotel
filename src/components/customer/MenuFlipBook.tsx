"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  Minus,
  Plus,
  Search,
  Sparkles,
} from "lucide-react";
import SmartImage from "@/components/SmartImage";
import { useTapServe } from "@/context/TapServeContext";
import { AI_CONCIERGE_PROMPTS } from "@/data/tapserveSeed";
import { TapServeMenuItem } from "@/types/tapserve";
import { formatINR } from "@/utils/formatters";

const CHAPTERS: {
  id: TapServeMenuItem["category"];
  label: string;
  subtitle: string;
  tagline: string;
}[] = [
  {
    id: "Royal Starters",
    label: "Starters & Chaat",
    subtitle: "Charcoal Sigri & Heritage Appetizers",
    tagline: "Infused with smoked ghee, royal saffron, and hand-ground Bharatpur spices.",
  },
  {
    id: "Main Course",
    label: "Royal Main Course",
    subtitle: "Slow-Simmered Curries & Handis",
    tagline: "24-hour coal-simmered lentils and heirloom Rajasthani recipes.",
  },
  {
    id: "Artisanal Breads",
    label: "Breads & Pulao",
    subtitle: "Clay Tandoor & Saffron Dum",
    tagline: "Crisp chur chur naans, warqi parathas, and aged basmati subz pulao.",
  },
  {
    id: "Desserts",
    label: "Desserts",
    subtitle: "Golden Vark & Rose Petal Sweets",
    tagline: "Saffron malai ghevar, roasted pistachio kulfi, and cardamom indulgence.",
  },
  {
    id: "Beverages",
    label: "Mocktails & Drinks",
    subtitle: "Coolers, Chai & Royal Elixirs",
    tagline: "Sunset rose coolers, masala kulhad chai, and chilled saffron thandai.",
  },
];

export default function MenuFlipBook() {
  const { state, guestCart, addToGuestCart } = useTapServe();
  const hotel = state.hotelSettings;

  const [bookOpen, setBookOpen] = useState(true);
  const [chapterIdx, setChapterIdx] = useState(0);
  const [flipDirection, setFlipDirection] = useState<1 | -1>(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [vegOnly, setVegOnly] = useState(false);
  const [aiMoodId, setAiMoodId] = useState<string | null>(null);

  const activeChapter = CHAPTERS[chapterIdx] || CHAPTERS[0];

  const isFiltering = Boolean(searchQuery.trim() || vegOnly || aiMoodId);

  const activePrompt = aiMoodId
    ? AI_CONCIERGE_PROMPTS.find((p) => p.id === aiMoodId) || null
    : null;

  const filteredDishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.menu.filter((item) => {
      if (vegOnly && !item.isVeg) return false;
      if (activePrompt && !activePrompt.dishIds.includes(item.id)) return false;
      if (q) {
        return (
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
        );
      }
      if (!activePrompt && !isFiltering) {
        return item.category === activeChapter.id;
      }
      return true;
    });
  }, [
    state.menu,
    vegOnly,
    activePrompt,
    searchQuery,
    isFiltering,
    activeChapter.id,
  ]);

  const spotlightDish =
    filteredDishes[0] ||
    state.menu.find((m) => m.category === activeChapter.id) ||
    state.menu[0];

  const turnChapter = (nextIdx: number) => {
    setFlipDirection(nextIdx >= chapterIdx ? 1 : -1);
    setAiMoodId(null);
    setSearchQuery("");
    setChapterIdx(nextIdx);
    setBookOpen(true);
  };

  return (
    <section
      id="menu-flipbook"
      className="max-w-[1400px] mx-auto px-4 sm:px-6 space-y-6 scroll-mt-24"
    >
      {/* Header + Mobile Filter Bar + AI "Aaj Kya Try Karein?" */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#9E1B32] font-bold mb-1.5">
            <BookOpen className="w-3.5 h-3.5" />
            3D Interactive Royal Grimoire
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#111827]">
            Organised Full Menu — Flip-Book Edition
          </h2>
          <p className="text-xs sm:text-sm text-[#475569] mt-1">
            Turn chapters like a leather-bound heritage menu or filter instantly on mobile to add dishes straight to your table.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setBookOpen((v) => !v)}
          className="self-start lg:self-auto px-5 py-2.5 rounded-full bg-[#9E1B32] hover:bg-[#E11D48] text-white text-xs font-semibold shadow-crimson-glow transition inline-flex items-center gap-2"
        >
          <BookOpen className="w-4 h-4 text-[#EAD9A6]" />
          {bookOpen ? "Close Book Cover" : "Open The Book"}
        </button>
      </div>

      {/* Fast Mobile Filter Bar + AI Concierge Pills */}
      <div className="wok-card rounded-2xl p-3.5 sm:p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-[#9E1B32] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (!bookOpen) setBookOpen(true);
              }}
              placeholder="Search Dal Barso, Laal Maas, Paneer, Chai..."
              className="w-full rounded-xl bg-[#FAF6EE] border border-[#C6A65A]/50 pl-9 pr-3 py-2 text-xs text-[#111827] focus:border-[#9E1B32] outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setVegOnly((v) => !v);
              if (!bookOpen) setBookOpen(true);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
              vegOnly
                ? "bg-emerald-700 border-emerald-700 text-white"
                : "bg-[#FAF6EE] border-[#C6A65A]/50 text-[#111827]"
            }`}
          >
            ● Pure Veg Only
          </button>
        </div>

        {/* AI "Aaj Kya Try Karein?" Quick Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <span className="text-[11px] font-bold text-[#9E1B32] whitespace-nowrap inline-flex items-center gap-1 mr-1">
            <Sparkles className="w-3.5 h-3.5" /> Aaj Kya Try Karein?
          </span>
          {AI_CONCIERGE_PROMPTS.map((p) => {
            const active = aiMoodId === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setAiMoodId(active ? null : p.id);
                  if (!bookOpen) setBookOpen(true);
                }}
                className={`px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap border transition ${
                  active
                    ? "bg-[#9E1B32] border-[#9E1B32] text-white"
                    : "bg-[#FAF6EE] border-[#C6A65A]/45 text-[#111827] hover:border-[#9E1B32]"
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chapter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {CHAPTERS.map((ch, idx) => {
          const active = idx === chapterIdx && !isFiltering;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => turnChapter(idx)}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap border transition ${
                active
                  ? "bg-[#9E1B32] border-[#9E1B32] text-white shadow-crimson-glow"
                  : "bg-white border-[#C6A65A]/55 text-[#111827] hover:border-[#9E1B32]"
              }`}
            >
              Ch {idx + 1}. {ch.label}
            </button>
          );
        })}
      </div>

      {/* 3D Flip-Book Stage */}
      <div className="flipbook-stage">
        {!bookOpen ? (
          /* Closed Royal Crimson Leather Book Cover */
          <motion.div
            initial={{ rotateY: -12, opacity: 0.9 }}
            animate={{ rotateY: 0, opacity: 1 }}
            onClick={() => setBookOpen(true)}
            className="max-w-xl mx-auto cursor-pointer rounded-r-3xl rounded-l-lg bg-crimson-gradient border-4 border-[#C6A65A] p-10 sm:p-14 text-center text-white shadow-2xl relative overflow-hidden group"
          >
            <div className="absolute left-0 inset-y-0 w-5 bg-gradient-to-r from-black/45 to-transparent" />
            <div className="border-2 border-[#EAD9A6]/60 rounded-2xl p-8 space-y-4">
              <div className="text-xs uppercase tracking-[0.28em] text-[#EAD9A6] font-bold">
                {hotel.hotelName}
              </div>
              <h3 className="font-serif text-4xl sm:text-5xl font-bold text-white">
                The Royal Menu
              </h3>
              <p className="text-xs text-[#FAF6EE]/85 max-w-xs mx-auto">
                5 Curated Chapters • Chef Specials • Instant 105/110 Member Pricing
              </p>
              <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#EAD9A6] text-[#111827] font-bold text-xs shadow-gold-glow group-hover:scale-105 transition">
                <BookOpen className="w-4 h-4 text-[#9E1B32]" />
                OPEN THE BOOK
              </div>
            </div>
          </motion.div>
        ) : (
          /* Open 2-Page Book Spread with 3D Page-Turn Transitions */
          <AnimatePresence mode="wait">
            <motion.div
              key={
                isFiltering
                  ? `filter-${searchQuery}-${vegOnly}-${aiMoodId}`
                  : `chapter-${chapterIdx}`
              }
              initial={{
                rotateY: flipDirection * 18,
                opacity: 0.4,
                scale: 0.98,
              }}
              animate={{ rotateY: 0, opacity: 1, scale: 1 }}
              exit={{
                rotateY: flipDirection * -14,
                opacity: 0.4,
                scale: 0.98,
              }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              style={{ transformStyle: "preserve-3d" }}
              className="grid lg:grid-cols-12 rounded-3xl overflow-hidden border-2 border-[#C6A65A] bg-white shadow-2xl"
            >
              {/* LEFT PAGE: High-Res Editorial Food Photo & Tasting Story */}
              <div className="lg:col-span-5 bg-[#9E1B32] text-white p-6 sm:p-8 flex flex-col justify-between gap-6 relative">
                <div className="hidden lg:block absolute right-0 inset-y-0 w-4 bg-gradient-to-l from-black/25 to-transparent pointer-events-none" />

                <div className="space-y-2">
                  <div className="text-[11px] uppercase tracking-[0.22em] text-[#EAD9A6] font-bold">
                    {activePrompt
                      ? "AI Concierge Picks"
                      : isFiltering
                      ? "Filtered Selections"
                      : `Chapter ${chapterIdx + 1} • ${activeChapter.subtitle}`}
                  </div>
                  <h3 className="font-serif text-3xl font-bold text-white">
                    {activePrompt ? activePrompt.label : activeChapter.label}
                  </h3>
                  <p className="text-xs text-[#FAF6EE]/85 leading-relaxed">
                    {activePrompt
                      ? activePrompt.recommendation
                      : activeChapter.tagline}
                  </p>
                </div>

                {spotlightDish && (
                  <div className="rounded-2xl overflow-hidden border-2 border-[#EAD9A6]/70 bg-white text-[#111827] shadow-xl">
                    <div className="h-56 sm:h-64 relative overflow-hidden">
                      <SmartImage
                        src={spotlightDish.image}
                        alt={spotlightDish.name}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#9E1B32] text-white text-[10px] font-bold">
                        Chef&rsquo;s Highlight
                      </span>
                      <span className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-[#FAF6EE] border border-[#C6A65A] font-serif text-sm font-bold text-[#9E1B32]">
                        {formatINR(spotlightDish.price)}
                      </span>
                    </div>
                    <div className="p-4 flex items-center justify-between gap-3">
                      <div>
                        <div className="font-serif text-lg font-bold text-[#111827]">
                          {spotlightDish.name}
                        </div>
                        <div className="text-[11px] text-[#475569] inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#9E1B32]" /> Prepared fresh in{" "}
                          {spotlightDish.prepTimeMins} mins
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => addToGuestCart(spotlightDish.id, 1)}
                        className="px-4 py-2 rounded-full bg-[#9E1B32] hover:bg-[#E11D48] text-white text-xs font-semibold shrink-0 transition"
                      >
                        + Add
                      </button>
                    </div>
                  </div>
                )}

                {/* Book Page Navigation Controls */}
                <div className="flex items-center justify-between pt-2 border-t border-white/20 text-xs">
                  <button
                    type="button"
                    onClick={() =>
                      turnChapter(
                        (chapterIdx - 1 + CHAPTERS.length) % CHAPTERS.length
                      )
                    }
                    className="inline-flex items-center gap-1 text-[#EAD9A6] hover:text-white font-semibold"
                  >
                    <ChevronLeft className="w-4 h-4" /> Prev Chapter
                  </button>
                  <span className="text-[11px] text-[#FAF6EE]/75">
                    Page {chapterIdx + 1} of {CHAPTERS.length}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      turnChapter((chapterIdx + 1) % CHAPTERS.length)
                    }
                    className="inline-flex items-center gap-1 text-[#EAD9A6] hover:text-white font-semibold"
                  >
                    Next Chapter <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* RIGHT PAGE: Warm Ivory Paper Categorized Dish Menu */}
              <div className="lg:col-span-7 bg-[#FAF6EE] p-6 sm:p-8 flex flex-col justify-between gap-4">
                <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
                  {filteredDishes.length === 0 ? (
                    <div className="py-12 text-center text-xs text-[#475569]">
                      No dishes match your filter. Clear search or switch chapter.
                    </div>
                  ) : (
                    filteredDishes.map((dish) => {
                      const qty = guestCart[dish.id] || 0;
                      const itemOffer = dish.offerPercent || 0;
                      const effectivePrice =
                        itemOffer > 0
                          ? Math.round(dish.price * (1 - itemOffer / 100))
                          : state.formula105Enabled
                          ? Math.round(Math.round(dish.price * 1.1) * 0.95)
                          : dish.price;

                      return (
                        <div
                          key={dish.id}
                          className={`rounded-2xl bg-white border border-[#C6A65A]/45 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition hover:border-[#9E1B32] ${
                            !dish.available ? "opacity-55 grayscale" : ""
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-16 h-16 rounded-xl overflow-hidden border border-[#C6A65A]/40 shrink-0">
                              <SmartImage
                                src={dish.image}
                                alt={dish.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`w-2.5 h-2.5 rounded-full ${
                                    dish.isVeg ? "bg-emerald-600" : "bg-[#9E1B32]"
                                  }`}
                                />
                                <h4 className="font-serif text-base sm:text-lg font-bold text-[#111827]">
                                  {dish.name}
                                </h4>
                                {itemOffer > 0 && (
                                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 text-[10px] font-bold">
                                    {itemOffer}% OFF
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-[#475569] leading-snug">
                                {dish.description}
                              </p>
                            </div>
                          </div>

                          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                            <div className="text-right">
                              <div className="font-serif text-lg font-bold text-[#9E1B32]">
                                {formatINR(effectivePrice)}
                              </div>
                              {(itemOffer > 0 || state.formula105Enabled) && (
                                <div className="text-[10px] line-through text-slate-400">
                                  {formatINR(
                                    itemOffer > 0
                                      ? dish.price
                                      : Math.round(dish.price * 1.1)
                                  )}
                                </div>
                              )}
                            </div>

                            {!dish.available ? (
                              <span className="px-3 py-1 rounded-full bg-slate-200 text-slate-600 text-[11px] font-semibold">
                                Sold Out
                              </span>
                            ) : qty === 0 ? (
                              <button
                                type="button"
                                onClick={() => addToGuestCart(dish.id, 1)}
                                className="px-4 py-1.5 rounded-full bg-[#9E1B32] hover:bg-[#E11D48] text-white text-xs font-semibold transition"
                              >
                                + Add
                              </button>
                            ) : (
                              <div className="inline-flex items-center gap-2 bg-[#9E1B32] text-white rounded-full px-3 py-1">
                                <button
                                  type="button"
                                  onClick={() => addToGuestCart(dish.id, -1)}
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="text-xs font-bold">{qty}</span>
                                <button
                                  type="button"
                                  onClick={() => addToGuestCart(dish.id, 1)}
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="pt-3 border-t border-[#C6A65A]/35 flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569]">
                  <span>
                    All prices eligible for <strong>BARSO5</strong> &amp; Loyalty Points
                  </span>
                  <a
                    href="#set-your-table"
                    className="font-bold text-[#9E1B32] hover:underline"
                  >
                    View Set Table Platter →
                  </a>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </section>
  );
}
