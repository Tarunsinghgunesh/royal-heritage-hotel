"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Crown,
  MapPin,
  Plus,
  Sparkles,
  Star,
  UtensilsCrossed,
} from "lucide-react";
import SmartImage from "@/components/SmartImage";
import { useTapServe } from "@/context/TapServeContext";
import { formatINR } from "@/utils/formatters";

export default function RotatingDishHero() {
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
  const stepAngle = 360 / Math.max(1, signatureDishes.length);
  const platterRotation = -safeIndex * stepAngle;

  const handleNext = () =>
    setActiveIndex((prev) => (prev + 1) % signatureDishes.length);
  const handlePrev = () =>
    setActiveIndex(
      (prev) => (prev - 1 + signatureDishes.length) % signatureDishes.length
    );

  const handleAdd = (dishId: string) => {
    addToGuestCart(dishId, 1);
    setAddedFlash(dishId);
    setTimeout(() => setAddedFlash(null), 1400);
  };

  if (!activeDish) return null;

  const qtyInCart = guestCart[activeDish.id] || 0;

  return (
    <section className="relative overflow-hidden bg-crimson-gradient text-white border-b-4 border-[#C6A65A]">
      {/* Subtle Heritage Palace Texture & Ambient Glows */}
      <div className="absolute inset-0 pointer-events-none opacity-18">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={hotel.heroImageUrl || "/images/palace-hero.jpg"}
          alt={hotel.hotelName}
          className="w-full h-full object-cover mix-blend-luminosity"
        />
      </div>
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 75% 45%, rgba(198,166,90,0.28) 0%, rgba(158,27,50,0.92) 56%, #6F1122 100%)",
        }}
      />

      <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-6 py-12 sm:py-20 grid lg:grid-cols-12 gap-10 items-center">
        {/* Left: Editorial Display Typography + Active Signature Dish Details */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex flex-wrap items-center gap-2 px-4 py-1.5 rounded-full bg-white/12 border border-[#EAD9A6]/45 backdrop-blur-md text-xs text-[#FAF6EE]">
            <Crown className="w-3.5 h-3.5 text-[#EAD9A6]" />
            <span className="font-semibold">{hotel.hotelName}</span>
            <span className="text-[#EAD9A6]/60">•</span>
            <span className="inline-flex items-center gap-1 text-[#EAD9A6]">
              <MapPin className="w-3 h-3" /> {hotel.address}
            </span>
          </div>

          <div className="space-y-2">
            <div className="text-xs uppercase tracking-[0.26em] text-[#EAD9A6] font-bold">
              Royal Heritage Culinary &amp; Stay Sanctuary
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.06] text-white drop-shadow">
              Savor Royalty on Every{" "}
              <span className="text-[#EAD9A6] italic">Revolving Platter</span>
            </h1>
            <p className="text-sm sm:text-base text-[#FAF6EE]/90 max-w-xl leading-relaxed">
              {hotel.tagline}. Experience 360° courtyard fine dining, {hotel.roomsCount}{" "}
              sandstone suites, and instant smart ordering straight from your table.
            </p>
          </div>

          {/* Active Rotating Platter Spotlight Card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeDish.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28 }}
              className="rounded-3xl bg-[#FAF6EE] text-[#111827] border-2 border-[#C6A65A] p-5 shadow-crimson-glow space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      activeDish.isVeg
                        ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                        : "bg-rose-50 border-rose-300 text-[#9E1B32]"
                    }`}
                  >
                    {activeDish.isVeg ? "● PURE VEG" : "▲ ROYAL NON-VEG"}
                  </span>
                  <span className="text-[11px] uppercase tracking-wider font-bold text-[#9E1B32]">
                    Chef&rsquo;s Special #{safeIndex + 1}
                  </span>
                </div>
                <span className="font-serif text-2xl font-bold text-[#9E1B32]">
                  {formatINR(activeDish.price)}
                </span>
              </div>

              <div>
                <h2 className="font-serif text-2xl font-bold text-[#111827]">
                  {activeDish.name}
                </h2>
                <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                  {activeDish.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous Signature Dish"
                    className="p-2.5 rounded-full border border-[#C6A65A] bg-white hover:bg-[#9E1B32] hover:text-white text-[#111827] transition"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next Signature Dish"
                    className="p-2.5 rounded-full border border-[#C6A65A] bg-white hover:bg-[#9E1B32] hover:text-white text-[#111827] transition"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <span className="text-[11px] font-semibold text-[#475569] ml-1">
                    Rotate 360° Platter ({safeIndex + 1}/{signatureDishes.length})
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleAdd(activeDish.id)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#9E1B32] hover:bg-[#E11D48] text-white font-semibold text-xs shadow-crimson-glow transition"
                >
                  {addedFlash === activeDish.id ? (
                    <>
                      <Check className="w-4 h-4 text-[#EAD9A6]" />
                      Added to Table ({qtyInCart})
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 text-[#EAD9A6]" />
                      Add to Table {qtyInCart > 0 ? `(${qtyInCart})` : ""}
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Hero Navigation CTAs */}
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#set-your-table"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#EAD9A6] hover:bg-white text-[#111827] font-bold text-xs shadow-gold-glow transition"
            >
              <UtensilsCrossed className="w-4 h-4 text-[#9E1B32]" />
              Set Your Own Table
            </a>
            <a
              href="#menu-flipbook"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/15 hover:bg-white/25 border border-[#EAD9A6]/50 text-white font-semibold text-xs transition"
            >
              Open 3D Menu Book <ArrowRight className="w-3.5 h-3.5" />
            </a>
            <a
              href="#property-3d"
              className="inline-flex items-center gap-2 px-4 py-3 rounded-full border border-white/30 text-[#FAF6EE] hover:bg-white/10 text-xs font-medium transition"
            >
              <Compass className="w-4 h-4 text-[#EAD9A6]" />
              360° Suites &amp; Lawn
            </a>
          </div>
        </div>

        {/* Right: 360° Rotating Circular Platter Wheel */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center">
          <div className="relative w-[320px] h-[320px] sm:w-[440px] sm:h-[440px] flex items-center justify-center">
            {/* Outer Brass Filigree Ring */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 48, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 rounded-full border-2 border-dashed border-[#EAD9A6]/45"
            />
            <div className="absolute inset-4 rounded-full border border-[#C6A65A]/40 bg-[#6F1122]/35 backdrop-blur-sm" />

            {/* Rotating Orbit of 5 Dish Nodes */}
            <motion.div
              animate={{ rotate: platterRotation }}
              transition={{ type: "spring", stiffness: 90, damping: 18 }}
              className="absolute inset-0"
            >
              {signatureDishes.map((dish, idx) => {
                const angleRad = ((idx * stepAngle - 90) * Math.PI) / 180;
                const radiusPct = 44;
                const leftPct = 50 + radiusPct * Math.cos(angleRad);
                const topPct = 50 + radiusPct * Math.sin(angleRad);
                const isSelected = idx === safeIndex;

                return (
                  <button
                    key={dish.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    style={{
                      left: `${leftPct}%`,
                      top: `${topPct}%`,
                      transform: "translate(-50%, -50%)",
                    }}
                    className={`absolute rounded-full transition-all duration-300 ${
                      isSelected
                        ? "w-20 h-20 sm:w-24 sm:h-24 ring-4 ring-[#EAD9A6] shadow-gold-glow z-20"
                        : "w-14 h-14 sm:w-16 sm:h-16 opacity-80 hover:opacity-100 ring-2 ring-[#C6A65A]/60 z-10"
                    } overflow-hidden bg-white`}
                    title={dish.name}
                  >
                    <motion.div
                      animate={{ rotate: -platterRotation }}
                      transition={{ type: "spring", stiffness: 90, damping: 18 }}
                      className="w-full h-full"
                    >
                      <SmartImage
                        src={dish.image}
                        alt={dish.name}
                        className="w-full h-full object-cover"
                      />
                    </motion.div>
                  </button>
                );
              })}
            </motion.div>

            {/* Center Grand Featured Platter Circle */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeDish.id}
                initial={{ scale: 0.86, rotate: -25, opacity: 0.4 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                exit={{ scale: 0.9, rotate: 20, opacity: 0.4 }}
                transition={{ type: "spring", stiffness: 120, damping: 16 }}
                className="relative z-10 w-48 h-48 sm:w-64 sm:h-64 rounded-full p-2 bg-gradient-to-br from-[#EAD9A6] via-[#C6A65A] to-[#8F7434] shadow-2xl"
              >
                <div className="w-full h-full rounded-full overflow-hidden border-4 border-[#FAF6EE] relative">
                  <SmartImage
                    src={activeDish.image}
                    alt={activeDish.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3 text-center">
                    <span className="text-[10px] uppercase tracking-widest text-[#EAD9A6] font-bold block">
                      {activeDish.category}
                    </span>
                    <span className="font-serif text-xs sm:text-sm font-bold text-white line-clamp-1">
                      {activeDish.name}
                    </span>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Hotel Heritage Highlight Ribbon below platter */}
          <div className="mt-6 grid grid-cols-3 gap-3 w-full max-w-md text-center">
            <div className="rounded-2xl bg-white/12 border border-[#EAD9A6]/35 px-3 py-2.5 backdrop-blur-md">
              <div className="font-serif text-base sm:text-lg font-bold text-[#EAD9A6] flex items-center justify-center gap-1">
                <Star className="w-3.5 h-3.5 fill-[#EAD9A6]" /> {hotel.googleRating}
              </div>
              <div className="text-[10px] text-[#FAF6EE]/85">
                {hotel.reviewCount}+ Reviews
              </div>
            </div>
            <div className="rounded-2xl bg-white/12 border border-[#EAD9A6]/35 px-3 py-2.5 backdrop-blur-md">
              <div className="font-serif text-base sm:text-lg font-bold text-white">
                {hotel.roomsCount}
              </div>
              <div className="text-[10px] text-[#FAF6EE]/85">Heritage Suites</div>
            </div>
            <div className="rounded-2xl bg-white/12 border border-[#EAD9A6]/35 px-3 py-2.5 backdrop-blur-md">
              <div className="font-serif text-base sm:text-lg font-bold text-[#EAD9A6] flex items-center justify-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Live
              </div>
              <div className="text-[10px] text-[#FAF6EE]/85">Instant QR Order</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
