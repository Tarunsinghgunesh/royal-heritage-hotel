"use client";

import React from "react";
import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  Award,
  BedDouble,
  Compass,
  Crown,
  MapPin,
  Sparkles,
  Star,
  UtensilsCrossed,
} from "lucide-react";
import { useTapServe } from "@/context/TapServeContext";

export default function HeritageHero3D() {
  const { state } = useTapServe();
  const hotel = state.hotelSettings;

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 70, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 70, damping: 20 });

  const bgX = useTransform(smoothX, [-0.5, 0.5], [16, -16]);
  const bgY = useTransform(smoothY, [-0.5, 0.5], [12, -12]);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  return (
    <section
      onPointerMove={handlePointerMove}
      className="relative min-h-[82vh] flex items-center overflow-hidden border-b border-rose-200 bg-[#4C0519]"
    >
      {/* Full-Bleed Real Heritage Palace Photo + Ken Burns Zoom + Mouse Depth Parallax */}
      <motion.div
        style={{ x: bgX, y: bgY }}
        className="absolute -inset-6 pointer-events-none"
      >
        <motion.img
          src={hotel.heroImageUrl || "/images/palace-hero.jpg"}
          alt={hotel.hotelName}
          initial={{ scale: 1.02 }}
          animate={{ scale: 1.1 }}
          transition={{
            duration: 18,
            repeat: Infinity,
            repeatType: "reverse",
            ease: "easeInOut",
          }}
          className="w-full h-full object-cover object-center"
        />
      </motion.div>

      {/* Royal Velvet Crimson & Blush Scrims so Typography Pops Cleanly */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#4C0519]/92 via-[#6B0F26]/70 to-[#881337]/30 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#3B0714]/85 via-transparent to-[#4C0519]/45 pointer-events-none" />
      <div
        className="absolute inset-0 opacity-30 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 72% 35%, rgba(251,113,133,0.42), transparent 55%)",
        }}
      />

      <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-6 py-16 sm:py-24 w-full">
        <div className="max-w-3xl space-y-5">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/95 text-[#3B0714] border border-rose-200 shadow-lg text-xs font-medium"
          >
            <Crown className="w-3.5 h-3.5 text-rose-700" />
            <span>Royal Heritage Hospitality</span>
            <span className="text-rose-300">•</span>
            <span className="inline-flex items-center gap-1 text-rose-700 font-semibold">
              <MapPin className="w-3 h-3" /> {hotel.address}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06 }}
            className="font-serif text-4xl sm:text-6xl lg:text-7xl font-semibold text-white leading-[1.05] drop-shadow-xl"
          >
            <span className="gold-shimmer-text">{hotel.hotelName}</span>
            <span className="block text-xl sm:text-3xl lg:text-4xl text-rose-100 font-normal mt-2">
              {hotel.tagline}
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
            className="text-sm sm:text-base text-rose-50 max-w-2xl leading-relaxed drop-shadow"
          >
            Experience serene courtyard fine-dining, {hotel.roomsCount} luxury
            heritage rooms &amp; suites, and grand celebrations ({hotel.lawnCapacity}
            )—seamlessly connected with instant QR ordering &amp; direct member
            privileges.
          </motion.p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="#property-3d"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gold-gradient text-white font-semibold text-xs shadow-gold-glow hover:brightness-110 transition"
            >
              <Compass className="w-4 h-4" />
              3D Experience &amp; Walkthrough
            </a>
            <Link
              href="/customer?table=T1"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white text-rose-800 hover:bg-rose-50 border border-rose-200 text-xs font-semibold shadow-lg transition"
            >
              <UtensilsCrossed className="w-4 h-4 text-rose-700" />
              Digital Menu &amp; Order
            </Link>
            <Link
              href="/customer?tab=booking"
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full border border-rose-200/70 bg-[#4C0519]/75 text-white hover:bg-[#881337] text-xs font-medium transition"
            >
              <BedDouble className="w-4 h-4 text-rose-200" />
              Room &amp; Banquet Booking
            </Link>
            <Link
              href="/customer?tab=loyalty"
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full border border-rose-300/60 bg-rose-50/90 text-rose-900 hover:bg-white text-xs font-semibold transition"
            >
              <Award className="w-4 h-4 text-rose-700" />
              My Loyalty / Orders
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 max-w-2xl">
            {[
              { val: hotel.roomsCount, lbl: "Heritage Rooms" },
              { val: hotel.lawnCapacity, lbl: "Wedding Lawn Cap." },
              { val: "Instant", lbl: "Table QR Ordering" },
              {
                val: `${hotel.googleRating}★`,
                lbl: `${hotel.reviewCount}+ Google Reviews`,
                isStar: true,
              },
            ].map((s) => (
              <div
                key={s.lbl}
                className="rounded-2xl p-3 bg-white/95 border border-rose-200 shadow-md"
              >
                <div className="font-serif text-base sm:text-lg text-rose-800 font-bold flex items-center gap-1">
                  {s.isStar ? (
                    <Star className="w-3.5 h-3.5 text-rose-600 fill-rose-600 shrink-0" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                  )}
                  <span className="truncate">{s.val}</span>
                </div>
                <div className="text-[11px] text-[#5E1929] font-medium mt-0.5">
                  {s.lbl}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
