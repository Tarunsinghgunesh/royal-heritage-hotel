"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Crown, Mail, MapPin, MessageCircle, Star } from "lucide-react";
import { useTapServe } from "@/context/TapServeContext";

const STAFF_PREFIXES = [
  "/staff",
  "/manager",
  "/kitchen",
  "/waiter",
  "/founder",
  "/qr-codes",
  "/command-center",
];

export default function Footer() {
  const pathname = usePathname();
  const { state } = useTapServe();
  const hotel = state.hotelSettings;

  const isStaffRoute = STAFF_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );

  // Staff Operations Footer
  if (isStaffRoute) {
    return (
      <footer className="border-t border-gold/25 bg-obsidian/95 py-8 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <Crown className="w-4 h-4 text-gold" />
            <span className="font-serif text-white font-semibold">
              {hotel.hotelName}
            </span>
            <span className="text-slate-500">•</span>
            <span>TapServe Staff Operations Suite</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/staff" className="hover:text-gold transition">
              Staff Hub
            </Link>
            <Link href="/manager" className="hover:text-gold transition">
              Manager
            </Link>
            <Link href="/kitchen" className="hover:text-gold transition">
              Kitchen KDS
            </Link>
            <Link href="/waiter" className="hover:text-gold transition">
              Waiter
            </Link>
            <Link href="/founder" className="hover:text-gold transition">
              Founder
            </Link>
            <Link href="/qr-codes" className="hover:text-gold transition">
              QR Studio
            </Link>
            <Link href="/" className="text-gold hover:underline">
              Public Site ↗
            </Link>
          </div>
        </div>
      </footer>
    );
  }

  // Clean Public Customer Footer + discreet Staff Portal link
  return (
    <footer className="border-t border-gold/20 bg-obsidian/95 py-12 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="grid md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-6 space-y-3">
            <div className="flex items-center gap-2.5">
              <Crown className="w-5 h-5 text-gold" />
              <span className="font-serif text-xl text-white">
                {hotel.hotelName}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gold/15 border border-gold/30 text-[11px] text-champagne">
                <Star className="w-3 h-3 text-gold fill-gold" />
                {hotel.googleRating} ({hotel.reviewCount}+ Reviews)
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed max-w-md">
              {hotel.tagline}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-gold" />
                {hotel.address}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                {hotel.phone}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-gold" />
                {hotel.email}
              </span>
            </div>
          </div>

          <div className="md:col-span-6 grid grid-cols-2 gap-6 text-xs">
            <div className="space-y-2">
              <div className="text-champagne font-semibold uppercase tracking-wider text-[11px]">
                Guest Experience
              </div>
              <div className="flex flex-col gap-1.5 text-slate-300">
                <Link href="/#property-3d" className="hover:text-gold transition">
                  3D Property Walkthrough
                </Link>
                <Link
                  href="/customer?table=T1"
                  className="hover:text-gold transition"
                >
                  Digital Menu &amp; Ordering
                </Link>
                <Link
                  href="/customer?tab=booking"
                  className="hover:text-gold transition"
                >
                  Room &amp; Banquet Booking
                </Link>
                <Link
                  href="/customer?tab=loyalty"
                  className="hover:text-gold transition"
                >
                  My Loyalty &amp; Live Order Status
                </Link>
              </div>
            </div>
            <div className="space-y-2">
              <div className="text-champagne font-semibold uppercase tracking-wider text-[11px]">
                Venue Highlights
              </div>
              <div className="text-slate-300 space-y-1.5 text-[11px]">
                <div>
                  Luxury Rooms:{" "}
                  <strong className="text-champagne">
                    {hotel.roomsCount}+ Suites
                  </strong>
                </div>
                <div>
                  Wedding &amp; Banquet:{" "}
                  <strong className="text-champagne">{hotel.lawnCapacity}</strong>
                </div>
                <div>
                  Direct Booking Benefit:{" "}
                  <strong className="text-emerald-300">
                    0% OTA Fee • Best Rate
                  </strong>
                </div>
                <div>
                  Member Savings:{" "}
                  <strong className="text-gold">BARSO5 / WELCOME10</strong>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-400">
          <div>
            &copy; {new Date().getFullYear()} {hotel.hotelName}. Powered by{" "}
            <span className="text-champagne">TK Web Solutions</span>.
          </div>
          <Link
            href="/staff"
            className="text-slate-500 hover:text-gold transition"
          >
            Staff Portal
          </Link>
        </div>
      </div>
    </footer>
  );
}
