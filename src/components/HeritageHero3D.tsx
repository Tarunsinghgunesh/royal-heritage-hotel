"use client";

import React from "react";
import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  ArrowRight,
  BedDouble,
  Compass,
  Crown,
  MapPin,
  QrCode,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import { useTapServe } from "@/context/TapServeContext";

export default function HeritageHero3D() {
  const { state } = useTapServe();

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
      {/* Full-Bleed Real Rajasthani Heritage Palace Photo + Ken Burns Zoom + Mouse Depth Parallax */}
      <motion.div
        style={{ x: bgX, y: bgY }}
        className="absolute -inset-6 pointer-events-none"
      >
        <motion.img
          src="/images/palace-hero.jpg"
          alt="The Grand Barso — A Luxury Heritage, Bharatpur"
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
            5-Star Heritage Sanctuary •{" "}
            <span className="inline-flex items-center gap-1 text-cyan-live">
              <MapPin className="w-3 h-3" /> {state.brand.city}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06 }}
            className="font-serif text-4xl sm:text-6xl lg:text-7xl font-semibold text-white leading-[1.05] drop-shadow-xl"
          >
            <span className="gold-shimmer-text">{state.brand.hotelName}</span>
            <span className="block text-2xl sm:text-3xl lg:text-4xl text-champagne font-normal mt-2">
              A Luxury Heritage, Bharatpur
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
            className="text-sm sm:text-base text-slate-100 max-w-2xl leading-relaxed drop-shadow"
          >
            NH-21, Agra-Jaipur Road, Bharatpur (2–3 km from Keoladeo National Park). Walk our 360° Courtyard Dining, 32+ Heritage Suites including Jharokha@Rani Mahal, and 650/1000-Guest Wedding Lawn—powered by TapServe Realtime Sync.
          </motion.p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="#property-3d"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gold-gradient text-obsidian font-semibold text-xs shadow-gold-glow hover:brightness-110 transition"
            >
              <Compass className="w-4 h-4" />
              Explore 360° Tables &amp; Suites
            </a>
            <Link
              href="/customer?table=T1"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full glass-panel text-champagne hover:border-gold text-xs font-semibold transition"
            >
              <UtensilsCrossed className="w-4 h-4 text-gold" />
              TapServe Dining (Table T1)
            </Link>
            <Link
              href="/customer?room=R101"
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full border border-white/25 bg-obsidian/65 text-white hover:border-gold text-xs font-medium transition"
            >
              <BedDouble className="w-4 h-4 text-gold" />
              Jharokha@Rani Mahal
            </Link>
            <Link
              href="/qr-codes"
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full border border-cyan-live/45 bg-cyan-live/15 text-cyan-live hover:bg-cyan-live/25 text-xs font-semibold transition"
            >
              <QrCode className="w-4 h-4" />
              Scan QR Standees
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 max-w-2xl">
            {[
              { val: "32+", lbl: "Heritage Rooms" },
              { val: "650 / 1000", lbl: "Wedding Lawn Cap." },
              { val: "2–3 km", lbl: "Keoladeo Park" },
              { val: "4.4★", lbl: "955+ Google Reviews" },
            ].map((s) => (
              <div key={s.lbl} className="glass-hud rounded-2xl p-3">
                <div className="font-serif text-lg sm:text-xl text-gold font-bold flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-live shrink-0" />
                  {s.val}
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
