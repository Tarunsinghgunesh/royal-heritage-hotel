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
      className="relative min-h-[82vh] flex items-center overflow-hidden border-b border-gold/25 bg-obsidian"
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

      {/* Warm Deep Navy & Golden Scrims so Typography Pops Cleanly */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0C1220]/92 via-[#0C1220]/68 to-[#0C1220]/28 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0C1220] via-transparent to-[#0C1220]/45 pointer-events-none" />
      <div
        className="absolute inset-0 opacity-25 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 72% 35%, rgba(198,166,90,0.35), transparent 55%)",
        }}
      />

      <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-6 py-16 sm:py-24 w-full">
        <div className="max-w-3xl space-y-5">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-hud text-xs text-champagne"
          >
            <Crown className="w-3.5 h-3.5 text-gold" />
            <span>Royal Heritage Hospitality</span>
            <span>•</span>
            <span className="inline-flex items-center gap-1 text-cyan-live">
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
            <span className="block text-xl sm:text-3xl lg:text-4xl text-champagne font-normal mt-2">
              {hotel.tagline}
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
            className="text-sm sm:text-base text-slate-100 max-w-2xl leading-relaxed drop-shadow"
          >
            Experience serene courtyard fine-dining, {hotel.roomsCount}+ luxury
            heritage rooms &amp; suites, and grand celebrations ({hotel.lawnCapacity}
            )—seamlessly connected with instant QR ordering &amp; direct member
            privileges.
          </motion.p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="#property-3d"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gold-gradient text-obsidian font-semibold text-xs shadow-gold-glow hover:brightness-110 transition"
            >
              <Compass className="w-4 h-4" />
              3D Experience &amp; Walkthrough
            </a>
            <Link
              href="/customer?table=T1"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full glass-panel text-champagne hover:border-gold text-xs font-semibold transition"
            >
              <UtensilsCrossed className="w-4 h-4 text-gold" />
              Digital Menu &amp; Order
            </Link>
            <Link
              href="/customer?tab=booking"
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full border border-white/25 bg-obsidian/65 text-white hover:border-gold text-xs font-medium transition"
            >
              <BedDouble className="w-4 h-4 text-gold" />
              Room &amp; Banquet Booking
            </Link>
            <Link
              href="/customer?tab=loyalty"
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full border border-gold/40 bg-gold/10 text-champagne hover:bg-gold/20 text-xs font-semibold transition"
            >
              <Award className="w-4 h-4 text-gold" />
              My Loyalty / Orders
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 max-w-2xl">
            {[
              { val: `${hotel.roomsCount}+`, lbl: "Heritage Rooms" },
              { val: hotel.lawnCapacity, lbl: "Wedding Lawn Cap." },
              { val: "Instant", lbl: "Table QR Ordering" },
              {
                val: `${hotel.googleRating}★`,
                lbl: `${hotel.reviewCount}+ Google Reviews`,
                isStar: true,
              },
            ].map((s) => (
              <div key={s.lbl} className="glass-hud rounded-2xl p-3">
                <div className="font-serif text-base sm:text-lg text-gold font-bold flex items-center gap-1">
                  {s.isStar ? (
                    <Star className="w-3.5 h-3.5 text-gold fill-gold shrink-0" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5 text-cyan-live shrink-0" />
                  )}
                  <span className="truncate">{s.val}</span>
                </div>
                <div className="text-[11px] text-slate-200 mt-0.5">{s.lbl}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
