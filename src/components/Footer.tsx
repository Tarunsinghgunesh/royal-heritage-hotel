"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Crown, Mail, MapPin, MessageCircle, Star } from "lucide-react";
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

  // "The Wok" Ivory / Heritage Crimson / Gold Public Footer
  return (
    <footer className="border-t border-[#C6A65A]/45 bg-[#9E1B32] text-white py-12 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="grid md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-6 space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <Crown className="w-5 h-5 text-[#EAD9A6]" />
              <span className="font-serif text-2xl font-bold text-white">
                {hotel.hotelName}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 border border-[#EAD9A6]/40 text-[11px] text-[#EAD9A6] font-semibold">
                <Star className="w-3 h-3 fill-[#EAD9A6] text-[#EAD9A6]" />
                {hotel.googleRating} ({hotel.reviewCount}+ Reviews)
              </span>
            </div>
            <p className="text-xs text-[#FAF6EE]/85 leading-relaxed max-w-md">
              {hotel.tagline}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#FAF6EE] pt-1">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#EAD9A6]" />
                {hotel.address}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MessageCircle className="w-3.5 h-3.5 text-[#EAD9A6]" />
                {hotel.phone}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#EAD9A6]" />
                {hotel.email}
              </span>
            </div>
          </div>

          <div className="md:col-span-6 grid grid-cols-2 gap-6 text-xs">
            <div className="space-y-2">
              <div className="text-[#EAD9A6] font-bold uppercase tracking-wider text-[11px]">
                Culinary &amp; Stay
              </div>
              <div className="flex flex-col gap-1.5 text-[#FAF6EE]/90">
                <Link href="/#set-your-table" className="hover:text-[#EAD9A6] transition">
                  Set Your Own Table
                </Link>
                <Link href="/#menu-flipbook" className="hover:text-[#EAD9A6] transition">
                  3D Interactive Menu Book
                </Link>
                <Link href="/#property-3d" className="hover:text-[#EAD9A6] transition">
                  360° Property Tour &amp; Suites
                </Link>
                <Link href="/customer?tab=loyalty" className="hover:text-[#EAD9A6] transition">
                  My Loyalty &amp; Live Orders
                </Link>
              </div>
            </div>
            <div className="space-y-2">
              <div className="text-[#EAD9A6] font-bold uppercase tracking-wider text-[11px]">
                Heritage Specifications
              </div>
              <div className="text-[#FAF6EE]/90 space-y-1.5 text-[11px]">
                <div>
                  Luxury Rooms:{" "}
                  <strong className="text-[#EAD9A6]">{hotel.roomsCount} Suites</strong>
                </div>
                <div>
                  Wedding &amp; Banquet:{" "}
                  <strong className="text-[#EAD9A6]">{hotel.lawnCapacity}</strong>
                </div>
                <div>
                  Direct Benefit:{" "}
                  <strong className="text-white">0% OTA Fee • Best Rate</strong>
                </div>
                <div>
                  Promo Codes:{" "}
                  <strong className="text-[#EAD9A6]">BARSO5 / WELCOME10</strong>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-5 border-t border-white/20 flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#FAF6EE]/75">
          <div>
            &copy; {new Date().getFullYear()} {hotel.hotelName}. Crafted by{" "}
            <span className="text-[#EAD9A6] font-semibold">TK Web Solutions</span>.
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/admin"
              className="text-[#EAD9A6]/75 hover:text-white transition font-medium"
            >
              Command Dashboard
            </Link>
            <Link
              href="/staff"
              className="text-[#EAD9A6]/75 hover:text-white transition font-medium"
            >
              Staff Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
