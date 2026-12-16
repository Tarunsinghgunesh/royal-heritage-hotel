"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BedDouble,
  Check,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Plus,
  Sparkles,
  Star,
  UtensilsCrossed,
} from "lucide-react";
import SmartImage from "@/components/SmartImage";
import { useTapServe } from "@/context/TapServeContext";
import { formatINR } from "@/utils/formatters";

export default function HeroShowcase() {
  const { state, guestCart, addToGuestCart } = useTapServe();
  const hotel = state.hotelSettings;

  const signatureDishes = useMemo(() => {
    const specials = state.menu.filter((m) => m.isChefSpecial && m.available);
    const list = specials.length >= 4 ? specials : state.menu.slice(0, 5);
    return list.slice(0, 5);
  }, [state.menu]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [addedFlash, setAddedFlash] = useState<string | null>(null);

  const safeIndex = activeIndex % Math.max(1, signatureDishes.length);
  const activeDish = signatureDishes[safeIndex] || state.menu[0];

  const handleNext = () =>
    setActiveIndex((prev) => (prev + 1) % Math.max(1, signatureDishes.length));
  const handlePrev = () =>
    setActiveIndex(
      (prev) =>
        (prev - 1 + Math.max(1, signatureDishes.length)) %
        Math.max(1, signatureDishes.length)
    );

  const handleAdd = (dishId: string) => {
    addToGuestCart(dishId, 1);
    setAddedFlash(dishId);
    setTimeout(() => setAddedFlash(null), 1300);
  };

  const qtyInCart = activeDish ? guestCart[activeDish.id] || 0 : 0;

  return (
    <section className="bg-white border-b border-[#FECDD3]/70">
      <div className="py-12 sm:py-16 px-4 sm:px-6 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Column: Editorial Headline, Highlights, CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="lg:col-span-6 space-y-6"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF1F2] border border-[#FECDD3] text-xs font-semibold text-[#BE123C]">
            <Sparkles className="w-3.5 h-3.5 text-[#E11D48]" />
            <span>{hotel.hotelName} • Bharatpur Heritage</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight text-[#111827] leading-[1.08]">
            Royal Rajasthani Dining &amp;{" "}
            <span className="text-[#E11D48]">Heritage Stays</span>
          </h1>

          <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-xl">
            {hotel.tagline}. Build your personalized Royal Thali right at your
            table or reserve luxury sandstone suites directly with 0% OTA
            commission.
          </p>

          {/* Clean Property Highlights */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 pt-1">
            <div className="rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] p-3 text-center">
              <div className="font-serif text-lg sm:text-xl font-bold text-[#111827]">
                {hotel.roomsCount} Rooms
              </div>
              <div className="text-[11px] text-[#475569] font-medium">
                Jharokha Suites
              </div>
            </div>
            <div className="rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] p-3 text-center">
              <div className="font-serif text-lg sm:text-xl font-bold text-[#111827] flex items-center justify-center gap-1">
                <span>{hotel.googleRating}</span>
                <Star className="w-4 h-4 fill-[#E11D48] text-[#E11D48]" />
              </div>
              <div className="text-[11px] text-[#475569] font-medium">
                {hotel.reviewCount}+ Reviews
              </div>
            </div>
            <div className="rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] p-3 text-center">
              <div className="font-serif text-lg sm:text-xl font-bold text-[#111827] flex items-center justify-center gap-1">
                <MapPin className="w-4 h-4 text-[#E11D48]" />
                <span>2–3 km</span>
              </div>
              <div className="text-[11px] text-[#475569] font-medium">
                Keoladeo Park
              </div>
            </div>
          </div>

          {/* 2 Clean Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#menu-thali"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#E11D48] hover:bg-[#BE123C] text-white font-semibold text-sm shadow-sm transition"
            >
              <UtensilsCrossed className="w-4 h-4" />
              Order on Table
            </a>
            <a
              href="#rooms-showcase"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#FFF1F2] hover:bg-[#FFE4E6] border border-[#FECDD3] text-[#E11D48] font-semibold text-sm transition"
            >
              <BedDouble className="w-4 h-4" />
              Book a Room
            </a>
          </div>
        </motion.div>

        {/* Right Column: Clean Rotating Signature Dish & Luxury Heritage Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="lg:col-span-6"
        >
          <div className="rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] p-5 sm:p-6 shadow-[0_24px_60px_-20px_rgba(225,29,72,0.18)] space-y-5">
            {/* Top Bar inside Showcase */}
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="text-[11px] uppercase tracking-wider font-bold text-[#E11D48]">
                  Chef&rsquo;s Rotating Showcase
                </span>
                <h2 className="font-serif text-lg font-bold text-[#111827]">
                  Signature Royal Specialties
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous Signature Dish"
                  className="w-9 h-9 rounded-full bg-white border border-[#FECDD3] hover:bg-[#E11D48] hover:text-white text-[#111827] flex items-center justify-center transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next Signature Dish"
                  className="w-9 h-9 rounded-full bg-white border border-[#FECDD3] hover:bg-[#E11D48] hover:text-white text-[#111827] flex items-center justify-center transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Clean Circular Rotating Platter + Palace Preview */}
            {activeDish && (
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeDish.id}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.3 }}
                  className="bg-white border border-[#FECDD3] rounded-2xl p-4 sm:p-5 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                    <div className="sm:col-span-5 flex justify-center">
                      <motion.div
                        key={`spin-${activeDish.id}`}
                        initial={{ rotate: -18, scale: 0.92 }}
                        animate={{ rotate: 0, scale: 1 }}
                        transition={{ type: "spring", stiffness: 120, damping: 16 }}
                        className="w-40 h-40 sm:w-44 sm:h-44 rounded-full p-1.5 bg-[#FFE4E6] border-2 border-[#FECDD3] shadow-sm"
                      >
                        <div className="w-full h-full rounded-full overflow-hidden border-2 border-white">
                          <SmartImage
                            src={activeDish.image}
                            alt={activeDish.name}
                            fallbackSrc="/images/kesariya_paneer_tikka_1796801669468.jpg"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </motion.div>
                    </div>

                    <div className="sm:col-span-7 space-y-2.5 text-center sm:text-left">
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            activeDish.isVeg
                              ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                              : "bg-[#FFF1F2] border-[#FECDD3] text-[#BE123C]"
                          }`}
                        >
                          {activeDish.isVeg ? "● PURE VEG" : "▲ NON-VEG"}
                        </span>
                        <span className="text-[11px] font-semibold text-[#475569]">
                          {activeDish.category}
                        </span>
                      </div>

                      <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#111827] leading-snug">
                        {activeDish.name}
                      </h3>

                      <p className="text-xs text-[#475569] leading-relaxed line-clamp-2">
                        {activeDish.description}
                      </p>

                      <div className="flex flex-wrap items-center justify-center sm:justify-between gap-3 pt-2">
                        <div>
                          <div className="font-serif text-2xl font-bold text-[#E11D48]">
                            {formatINR(activeDish.price)}
                          </div>
                          <div className="text-[10px] text-[#475569] font-medium">
                            5% Direct Order Discount
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAdd(activeDish.id)}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#E11D48] hover:bg-[#BE123C] text-white font-semibold text-xs shadow-sm transition"
                        >
                          {addedFlash === activeDish.id ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              Added ({qtyInCart})
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" />
                              Add to Thali {qtyInCart > 0 ? `(${qtyInCart})` : ""}
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            )}

            {/* Heritage Property Strip + Dish Selector Dots */}
            <div className="flex items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-12 h-9 rounded-xl overflow-hidden border border-[#FECDD3] shrink-0">
                  <SmartImage
                    src={hotel.heroImageUrl || "/images/palace-hero.jpg"}
                    alt={hotel.hotelName}
                    fallbackSrc="/images/palace-hero.jpg"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#111827] truncate">
                    {hotel.hotelName}
                  </div>
                  <div className="text-[11px] text-[#475569] truncate">
                    Zero Commission • Live Kitchen Sync
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {signatureDishes.map((d, idx) => (
                  <button
                    key={d.id}
                    type="button"
                    aria-label={`View ${d.name}`}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-2 rounded-full transition-all ${
                      idx === safeIndex
                        ? "w-6 bg-[#E11D48]"
                        : "w-2 bg-[#FECDD3] hover:bg-[#FDA4AF]"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
