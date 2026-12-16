"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Crown, Mail, MapPin, Phone, Star } from "lucide-react";
import { useTapServe } from "@/context/TapServeContext";

const STAFF_PREFIXES = [
  "/admin",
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

  // /admin handles its full-viewport Obsidian layout natively
  if (pathname.startsWith("/admin")) {
    return null;
  }

  const isStaffRoute = STAFF_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );

  // Strictly isolated Role Footers in Aurelia Obsidian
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
        <footer className="border-t border-[#242936] bg-[#0B0D12] py-6 no-print">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <Crown className="w-4 h-4 text-[#F59E0B]" />
              <span className="font-serif text-white font-bold">
                {hotel.hotelName}
              </span>
              <span>•</span>
              <span>{roleTitle}</span>
            </div>
            <div className="text-[11px] text-[#10B981] font-medium">
              TapServe Real-Time Cloud Sync Active
            </div>
          </div>
        </footer>
      );
    }

    return (
      <footer className="border-t border-[#242936] bg-[#0B0D12] py-8 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Crown className="w-4 h-4 text-[#F59E0B]" />
            <span className="font-serif text-white font-bold">
              {hotel.hotelName}
            </span>
            <span>•</span>
            <span>Aurelia Obsidian Command Suite</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/admin" className="text-[#F59E0B] font-semibold hover:underline">
              Aurelia Admin
            </Link>
            <Link href="/staff" className="hover:text-white transition">
              Launchpad
            </Link>
            <Link href="/qr-codes" className="hover:text-white transition">
              QR Studio
            </Link>
            <Link href="/" className="hover:text-white transition">
              Public Site ↗
            </Link>
          </div>
        </div>
      </footer>
    );
  }

  // Clean White + Soft Blush Public Footer (tkwebsolutions.in Brand Theme)
  return (
    <footer className="border-t border-[#FECDD3] bg-[#FFF7F8] text-[#111827] py-12 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-6 space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#E11D48] flex items-center justify-center">
                <Crown className="w-4 h-4 text-white" />
              </div>
              <span className="font-serif text-xl sm:text-2xl font-bold text-[#111827]">
                {hotel.hotelName}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF1F2] border border-[#FECDD3] text-[11px] text-[#BE123C] font-semibold">
                <Star className="w-3 h-3 fill-[#E11D48] text-[#E11D48]" />
                {hotel.googleRating} ★ ({hotel.reviewCount}+ Reviews)
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed max-w-md">
              {hotel.tagline}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#475569] pt-1">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#E11D48]" />
                {hotel.address}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#E11D48]" />
                {hotel.phone}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#E11D48]" />
                {hotel.email}
              </span>
            </div>
          </div>

          <div className="md:col-span-6 grid grid-cols-2 gap-6 text-xs">
            <div className="space-y-2.5">
              <div className="text-[#E11D48] font-bold uppercase tracking-wider text-[11px]">
                Explore Hospitality
              </div>
              <div className="flex flex-col gap-2 text-[#475569]">
                <Link href="/#menu-thali" className="hover:text-[#E11D48] transition">
                  Menu &amp; Royal Thali Builder
                </Link>
                <Link href="/#rooms-showcase" className="hover:text-[#E11D48] transition">
                  Luxury Suites &amp; Direct Booking
                </Link>
                <Link href="/#table-view" className="hover:text-[#E11D48] transition">
                  Table &amp; Property Photo View
                </Link>
                <Link href="/customer?table=T1" className="hover:text-[#E11D48] transition">
                  My Orders &amp; Loyalty Card
                </Link>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="text-[#E11D48] font-bold uppercase tracking-wider text-[11px]">
                Property Highlights
              </div>
              <div className="text-[#475569] space-y-1.5 text-xs">
                <div>
                  Luxury Rooms:{" "}
                  <strong className="text-[#111827]">{hotel.roomsCount} Suites</strong>
                </div>
                <div>
                  Wedding Lawn:{" "}
                  <strong className="text-[#111827]">{hotel.lawnCapacity} Guests</strong>
                </div>
                <div>
                  Direct Booking:{" "}
                  <strong className="text-[#E11D48]">0% OTA Fee • 5% Off</strong>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-[#FECDD3] pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#475569]">
          <div>
            &copy; {new Date().getFullYear()} {hotel.hotelName} • Powered by{" "}
            <span className="text-[#E11D48] font-semibold">TK Web Solutions</span>
          </div>
          <Link
            href="/staff"
            className="text-[11px] text-[#475569] hover:text-[#E11D48] transition font-medium"
          >
            Staff Portal
          </Link>
        </div>
      </div>
    </footer>
  );
}
