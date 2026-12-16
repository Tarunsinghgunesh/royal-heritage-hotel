"use client";

import React, { useEffect, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Globe,
  ImageIcon,
  Mail,
  MapPin,
  Palette,
  Phone,
  Plus,
  QrCode,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { HOTEL_PRESETS } from "@/data/tapserveSeed";
import { useTapServe } from "@/context/TapServeContext";
import { HotelSettings } from "@/types/tapserve";

export default function HotelCustomizerStudio() {
  const { state, updateHotelSettings } = useTapServe();
  const [form, setForm] = useState<HotelSettings>(state.hotelSettings);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    setForm(state.hotelSettings);
  }, [state.hotelSettings]);

  const applyPreset = (preset: HotelSettings) => {
    const next: HotelSettings = { ...preset, id: "default" };
    setForm(next);
    updateHotelSettings(next);
    setSavedNotice(
      `Switched live across Customer Site, Flip-Book Menu, QR Standees & PDF Invoices to "${next.hotelName}".`
    );
    setTimeout(() => setSavedNotice(null), 4000);
  };

  const startCustomBlank = () => {
    const blank: HotelSettings = {
      id: "default",
      hotelName: "New Client Heritage Hotel",
      tagline: "Luxury Hospitality & TapServe Digital Dining",
      address: "Station Road, Jaipur, Rajasthan",
      phone: "+91 98765 43210",
      email: "reservations@clienthotel.com",
      googleRating: "4.7",
      reviewCount: 420,
      roomsCount: "28+",
      lawnCapacity: "500 Seating / 800 Floating",
      upiId: "clienthotel@upi",
      primaryColor: "#9E1B32",
      logoUrl: "",
      heroImageUrl: "/images/palace-hero.jpg",
    };
    setForm(blank);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateHotelSettings({ ...form, id: "default" });
    setSavedNotice(
      `Saved "${form.hotelName}" — synced live everywhere (Public Site, 3D Flip-Book, QR Standees & PDF Invoices).`
    );
    setTimeout(() => setSavedNotice(null), 4500);
  };

  return (
    <section className="rounded-3xl bg-[#161922] border border-[#242936] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] uppercase tracking-[0.2em] text-[#F59E0B] font-bold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> White-Label Multi-Hotel Customizer
          </div>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-white mt-0.5">
            Instant Client Pitch Switcher &amp; Branding Studio
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Change Hotel Name, Address, Rating, Rooms Count, UPI ID, or switch Presets—synced in real time across Supabase &amp; all screens.
          </p>
        </div>
        <div className="px-3.5 py-1.5 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/40 text-xs text-[#F59E0B] font-semibold">
          Active: {state.hotelSettings.hotelName}
        </div>
      </div>

      {/* Saved Meeting Presets */}
      <div className="space-y-2">
        <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
          Saved Meeting Presets (1-Click Live Switch)
        </div>
        <div className="flex flex-wrap gap-2">
          {HOTEL_PRESETS.map((preset) => {
            const isCurrent =
              state.hotelSettings.hotelName.toLowerCase() ===
              preset.hotelName.toLowerCase();
            return (
              <button
                key={preset.hotelName}
                type="button"
                onClick={() => applyPreset(preset)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition flex items-center gap-2 ${
                  isCurrent
                    ? "bg-gold-gradient text-[#0B0D12] border-[#F59E0B] shadow-amber-glow"
                    : "bg-[#0B0D12] text-slate-200 border-[#242936] hover:border-[#F59E0B]"
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>{preset.hotelName}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                    isCurrent
                      ? "bg-[#0B0D12]/20 text-[#0B0D12]"
                      : "bg-[#161922] text-[#F59E0B]"
                  }`}
                >
                  {preset.googleRating}★
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={startCustomBlank}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-[#38BDF8]/40 bg-[#38BDF8]/10 text-[#38BDF8] hover:bg-[#38BDF8]/20 transition flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Custom New Hotel
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="p-3 rounded-xl bg-[#10B981]/15 border border-[#10B981]/40 text-[#10B981] text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Full Edit Form */}
      <form onSubmit={handleSave} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div>
          <label className="text-[11px] text-slate-400 flex items-center gap-1 mb-1">
            <Building2 className="w-3 h-3 text-[#F59E0B]" /> Hotel Name
          </label>
          <input
            type="text"
            required
            value={form.hotelName}
            onChange={(e) => setForm({ ...form, hotelName: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#0B0D12] border border-[#242936] text-white text-xs focus:border-[#F59E0B] outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="text-[11px] text-slate-400 flex items-center gap-1 mb-1">
            <Sparkles className="w-3 h-3 text-[#F59E0B]" /> Tagline
          </label>
          <input
            type="text"
            required
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#0B0D12] border border-[#242936] text-white text-xs focus:border-[#F59E0B] outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="text-[11px] text-slate-400 flex items-center gap-1 mb-1">
            <MapPin className="w-3 h-3 text-[#F59E0B]" /> Full Address / Location
          </label>
          <input
            type="text"
            required
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#0B0D12] border border-[#242936] text-white text-xs focus:border-[#F59E0B] outline-none"
          />
        </div>

        <div>
          <label className="text-[11px] text-slate-400 flex items-center gap-1 mb-1">
            <Phone className="w-3 h-3 text-[#F59E0B]" /> Phone / WhatsApp
          </label>
          <input
            type="text"
            required
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#0B0D12] border border-[#242936] text-white text-xs focus:border-[#F59E0B] outline-none"
          />
        </div>

        <div>
          <label className="text-[11px] text-slate-400 flex items-center gap-1 mb-1">
            <Mail className="w-3 h-3 text-[#F59E0B]" /> Official Email (PDF Invoice)
          </label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#0B0D12] border border-[#242936] text-white text-xs focus:border-[#F59E0B] outline-none"
          />
        </div>

        <div>
          <label className="text-[11px] text-slate-400 flex items-center gap-1 mb-1">
            <QrCode className="w-3 h-3 text-[#F59E0B]" /> UPI ID (Dynamic QR)
          </label>
          <input
            type="text"
            required
            value={form.upiId}
            onChange={(e) => setForm({ ...form, upiId: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#0B0D12] border border-[#242936] text-white text-xs focus:border-[#F59E0B] outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[11px] text-slate-400 flex items-center gap-1 mb-1">
              <Star className="w-3 h-3 text-[#F59E0B]" /> Google Rating
            </label>
            <input
              type="text"
              value={form.googleRating}
              onChange={(e) =>
                setForm({ ...form, googleRating: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl bg-[#0B0D12] border border-[#242936] text-white text-xs focus:border-[#F59E0B] outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] text-slate-400 mb-1 block">
              Review Count
            </label>
            <input
              type="number"
              min="0"
              value={form.reviewCount}
              onChange={(e) =>
                setForm({
                  ...form,
                  reviewCount: Number(e.target.value) || 0,
                })
              }
              className="w-full px-3 py-2 rounded-xl bg-[#0B0D12] border border-[#242936] text-white text-xs focus:border-[#F59E0B] outline-none"
            />
          </div>
        </div>

        <div>
          <label className="text-[11px] text-slate-400 mb-1 block">
            Total Rooms Count
          </label>
          <input
            type="text"
            value={form.roomsCount}
            onChange={(e) => setForm({ ...form, roomsCount: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#0B0D12] border border-[#242936] text-white text-xs focus:border-[#F59E0B] outline-none"
          />
        </div>

        <div>
          <label className="text-[11px] text-slate-400 flex items-center gap-1 mb-1">
            <Users className="w-3 h-3 text-[#F59E0B]" /> Lawn / Banquet Capacity
          </label>
          <input
            type="text"
            value={form.lawnCapacity}
            onChange={(e) =>
              setForm({ ...form, lawnCapacity: e.target.value })
            }
            className="w-full px-3 py-2 rounded-xl bg-[#0B0D12] border border-[#242936] text-white text-xs focus:border-[#F59E0B] outline-none"
          />
        </div>

        <div>
          <label className="text-[11px] text-slate-400 flex items-center gap-1 mb-1">
            <Palette className="w-3 h-3 text-[#F59E0B]" /> Accent Color
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={form.primaryColor}
              onChange={(e) =>
                setForm({ ...form, primaryColor: e.target.value })
              }
              className="w-10 h-9 rounded-lg bg-[#0B0D12] border border-[#242936] cursor-pointer"
            />
            <input
              type="text"
              value={form.primaryColor}
              onChange={(e) =>
                setForm({ ...form, primaryColor: e.target.value })
              }
              className="flex-1 px-3 py-2 rounded-xl bg-[#0B0D12] border border-[#242936] text-white text-xs font-mono"
            />
          </div>
        </div>

        <div>
          <label className="text-[11px] text-slate-400 flex items-center gap-1 mb-1">
            <Globe className="w-3 h-3 text-[#F59E0B]" /> Logo URL (Optional)
          </label>
          <input
            type="text"
            placeholder="https://... or /images/logo.png"
            value={form.logoUrl}
            onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#0B0D12] border border-[#242936] text-white text-xs focus:border-[#F59E0B] outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="text-[11px] text-slate-400 flex items-center gap-1 mb-1">
            <ImageIcon className="w-3 h-3 text-[#F59E0B]" /> Hero Image URL
          </label>
          <input
            type="text"
            value={form.heroImageUrl}
            onChange={(e) =>
              setForm({ ...form, heroImageUrl: e.target.value })
            }
            className="w-full px-3 py-2 rounded-xl bg-[#0B0D12] border border-[#242936] text-white text-xs focus:border-[#F59E0B] outline-none"
          />
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-xl bg-gold-gradient text-[#0B0D12] font-bold text-xs shadow-amber-glow hover:brightness-110 transition"
          >
            Save &amp; Sync Hotel Everywhere
          </button>
        </div>
      </form>
    </section>
  );
}
