"use client";

import React from "react";
import Link from "next/link";
import { Crown, MapPin, MessageCircle } from "lucide-react";
import { useTapServe } from "@/context/TapServeContext";

export default function Footer() {
  const { state } = useTapServe();

  return (
    <footer className="border-t border-gold/25 bg-obsidian/95 py-12 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-5 space-y-2.5">
          <div className="flex items-center gap-2.5">
            <Crown className="w-5 h-5 text-gold" />
            <span className="font-serif text-xl text-white">
              {state.brand.hotelName}
            </span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed max-w-md">
            {state.brand.tagline}
          </p>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 pt-1">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-gold" />
              {state.brand.city}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
              {state.brand.whatsappNumber}
            </span>
          </div>
        </div>

        <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
          <div className="space-y-2">
            <div className="text-champagne font-semibold uppercase tracking-wider text-[11px]">
              TapServe Chain
            </div>
            <div className="flex flex-col gap-1.5 text-slate-300">
              <Link href="/customer?table=T1" className="hover:text-gold transition">Customer (Table T1)</Link>
              <Link href="/customer?room=R101" className="hover:text-gold transition">Customer (Room R101)</Link>
              <Link href="/manager" className="hover:text-gold transition">Manager Console</Link>
              <Link href="/kitchen" className="hover:text-gold transition">Kitchen Display (KDS)</Link>
            </div>
          </div>
          <div className="space-y-2">
            <div className="text-champagne font-semibold uppercase tracking-wider text-[11px]">
              Operations &amp; QR
            </div>
            <div className="flex flex-col gap-1.5 text-slate-300">
              <Link href="/waiter" className="hover:text-gold transition">Waiter Alert App</Link>
              <Link href="/founder" className="hover:text-gold transition">Founder Dashboard</Link>
              <Link href="/qr-codes" className="hover:text-gold transition">Live QR Studio</Link>
              <Link href="/rooms" className="hover:text-gold transition">Rooms &amp; Banquets</Link>
            </div>
          </div>
          <div className="space-y-2">
            <div className="text-champagne font-semibold uppercase tracking-wider text-[11px]">
              TK Web Solutions
            </div>
            <div className="text-slate-300 space-y-1 text-[11px]">
              <div>Tarun: <strong className="text-gold">+91 90793 68240</strong></div>
              <div>Krishna: <strong className="text-champagne">+91 82792 93823</strong></div>
              <div>Anirudh: <strong className="text-champagne">+91 82090 71700</strong></div>
              <div>Active Coupons: <strong className="text-emerald-300">BARSO5 / WELCOME10</strong></div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
