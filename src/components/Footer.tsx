"use client";

import React from "react";
import Link from "next/link";
import { Crown, MapPin, MessageCircle } from "lucide-react";
import { useHospitality } from "@/context/HospitalityContext";

export default function Footer() {
  const { state } = useHospitality();

  return (
    <footer className="border-t border-gold/20 bg-obsidian/95 py-12 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-5 space-y-2.5">
          <div className="flex items-center gap-2.5">
            <Crown className="w-5 h-5 text-gold" />
            <span className="font-serif text-xl text-ivory">
              {state.brand.hotelName}
            </span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed max-w-md">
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
              Guest Wings
            </div>
            <div className="flex flex-col gap-1.5 text-slate-400">
              <Link href="/" className="hover:text-gold transition">Home Showcase</Link>
              <Link href="/rooms" className="hover:text-gold transition">Rooms &amp; Villas (#101–110)</Link>
              <Link href="/dining" className="hover:text-gold transition">Fine Dining (#T01–T10)</Link>
              <Link href="/banquets" className="hover:text-gold transition">Banquet Halls</Link>
            </div>
          </div>
          <div className="space-y-2">
            <div className="text-champagne font-semibold uppercase tracking-wider text-[11px]">
              Smart Portals
            </div>
            <div className="flex flex-col gap-1.5 text-slate-400">
              <Link href="/stay" className="hover:text-gold transition">Digital Stay Key (PIN)</Link>
              <Link href="/command-center" className="hover:text-gold transition">Staff Command Center</Link>
            </div>
          </div>
          <div className="space-y-2">
            <div className="text-champagne font-semibold uppercase tracking-wider text-[11px]">
              Demo Credentials
            </div>
            <div className="text-slate-400 space-y-1 text-[11px]">
              <div>Room #102 PIN: <strong className="text-champagne">1234</strong></div>
              <div>Room #105 PIN: <strong className="text-champagne">5678</strong></div>
              <div>Manager PIN: <strong className="text-cyan-live">0000</strong></div>
              <div>Chef / Staff: <strong className="text-cyan-live">1111 / 2222</strong></div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
