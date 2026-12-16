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

  // Strictly isolated Role Footers (no cross-links between Manager / Kitchen / Waiter)
  if (isStaffRoute) {
    const isManager = pathname.startsWith("/manager");
    const isKitchen = pathname.startsWith("/kitchen");
    const isWaiter = pathname.startsWith("/waiter");

    if (isManager || isKitchen || isWaiter) {
      const roleTitle = isManager
        ? "Manager Operations Panel"
        : isKitchen
        ? "Kitchen Display System (KDS)"
        : "Waiter & Butler Service Panel";

      return (
        <footer className="border-t border-rose-200 bg-white/95 py-6 no-print">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6B2135]">
            <div className="flex items-center gap-2">
              <Crown className="w-4 h-4 text-rose-700" />
              <span className="font-serif text-[#3B0714] font-bold">
                {hotel.hotelName}
              </span>
              <span className="text-rose-300">•</span>
              <span>{roleTitle}</span>
            </div>
            <div className="text-[11px] text-rose-700 font-medium">
              TapServe Real-Time Cloud Sync Active
            </div>
          </div>
        </footer>
      );
    }

    // Owner / Admin Footer (/founder, /staff, /qr-codes)
    return (
      <footer className="border-t border-rose-200 bg-white/95 py-8 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B2135]">
          <div className="flex items-center gap-2">
            <Crown className="w-4 h-4 text-rose-700" />
            <span className="font-serif text-[#3B0714] font-bold">
              {hotel.hotelName}
            </span>
            <span className="text-rose-300">•</span>
            <span>Owner &amp; Admin Command Suite</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/staff" className="hover:text-rose-700 transition font-medium">
              Launchpad
            </Link>
            <Link href="/founder" className="hover:text-rose-700 transition font-medium">
              Founder Suite
            </Link>
            <Link href="/qr-codes" className="hover:text-rose-700 transition font-medium">
              QR Studio
            </Link>
            <Link href="/" className="text-rose-700 font-semibold hover:underline">
              Public Site ↗
            </Link>
          </div>
        </div>
      </footer>
    );
  }

  // Clean Public Customer Footer + discreet Staff Portal link
  return (
    <footer className="border-t border-rose-200 bg-white/95 py-12 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="grid md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-6 space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <Crown className="w-5 h-5 text-rose-700" />
              <span className="font-serif text-xl font-bold text-[#3B0714]">
                {hotel.hotelName}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-[11px] text-rose-800 font-semibold">
                <Star className="w-3 h-3 text-rose-600 fill-rose-600" />
                {hotel.googleRating} ({hotel.reviewCount}+ Reviews)
              </span>
            </div>
            <p className="text-xs text-[#6B2135] leading-relaxed max-w-md">
              {hotel.tagline}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#5E1929] pt-1">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-rose-700" />
                {hotel.address}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MessageCircle className="w-3.5 h-3.5 text-rose-600" />
                {hotel.phone}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-rose-700" />
                {hotel.email}
              </span>
            </div>
          </div>

          <div className="md:col-span-6 grid grid-cols-2 gap-6 text-xs">
            <div className="space-y-2">
              <div className="text-rose-800 font-bold uppercase tracking-wider text-[11px]">
                Guest Experience
              </div>
              <div className="flex flex-col gap-1.5 text-[#5E1929]">
                <Link href="/#property-3d" className="hover:text-rose-700 transition">
                  3D Property Walkthrough
                </Link>
                <Link
                  href="/customer?table=T1"
                  className="hover:text-rose-700 transition"
                >
                  Digital Menu &amp; Ordering
                </Link>
                <Link
                  href="/customer?tab=booking"
                  className="hover:text-rose-700 transition"
                >
                  Room &amp; Banquet Booking
                </Link>
                <Link
                  href="/customer?tab=loyalty"
                  className="hover:text-rose-700 transition"
                >
                  My Loyalty &amp; Live Order Status
                </Link>
              </div>
            </div>
            <div className="space-y-2">
              <div className="text-rose-800 font-bold uppercase tracking-wider text-[11px]">
                Venue Highlights
              </div>
              <div className="text-[#5E1929] space-y-1.5 text-[11px]">
                <div>
                  Luxury Rooms:{" "}
                  <strong className="text-rose-800">
                    {hotel.roomsCount} Suites
                  </strong>
                </div>
                <div>
                  Wedding &amp; Banquet:{" "}
                  <strong className="text-rose-800">{hotel.lawnCapacity}</strong>
                </div>
                <div>
                  Direct Booking Benefit:{" "}
                  <strong className="text-emerald-700">
                    0% OTA Fee • Best Rate
                  </strong>
                </div>
                <div>
                  Member Savings:{" "}
                  <strong className="text-rose-700">BARSO5 / WELCOME10</strong>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-5 border-t border-rose-200 flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#6B2135]">
          <div>
            &copy; {new Date().getFullYear()} {hotel.hotelName}. Powered by{" "}
            <span className="text-rose-800 font-semibold">TK Web Solutions</span>.
          </div>
          <Link
            href="/staff"
            className="text-rose-400 hover:text-rose-700 transition font-medium"
          >
            Staff Portal
          </Link>
        </div>
      </div>
    </footer>
  );
}
