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
      `Switched live across Public Site, QR Standees & PDF Invoices to "${next.hotelName}".`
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
      primaryColor: "#BE123C",
      logoUrl: "",
      heroImageUrl: "/images/palace-hero.jpg",
    };
    setForm(blank);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateHotelSettings({ ...form, id: "default" });
    setSavedNotice(
      `Saved "${form.hotelName}" — synced live to Public Showcase, /customer, /qr-codes & PDF Invoices.`
    );
    setTimeout(() => setSavedNotice(null), 4500);
  };

  return (
    <section className="glass-card rounded-3xl p-5 sm:p-6 border border-rose-200 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] uppercase tracking-[0.2em] text-rose-700 font-bold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> White-Label Multi-Hotel Customizer
          </div>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#3B0714] mt-0.5">
            Instant Client Pitch Switcher &amp; Branding Studio
          </h2>
          <p className="text-xs text-[#6B2135] mt-1">
            Switch presets or edit details below to rebrand the Public Website,
            Customer QR Menu, Standees (`/qr-codes`), and Auto-Emailed PDF Tax
            Invoices in real time.
          </p>
        </div>
        <div className="px-3.5 py-1.5 rounded-full bg-rose-100 border border-rose-300 text-xs text-rose-900 font-semibold">
          Active: {state.hotelSettings.hotelName}
        </div>
      </div>

      {/* Saved Meeting Presets */}
      <div className="space-y-2">
        <div className="text-[11px] uppercase tracking-wider text-rose-700 font-semibold">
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
                    ? "bg-gold-gradient text-white border-rose-700 shadow-gold-glow"
                    : "bg-white text-[#3B0714] border-rose-200 hover:border-rose-500 hover:bg-rose-50"
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>{preset.hotelName}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                    isCurrent
                      ? "bg-white/25 text-white"
                      : "bg-rose-100 text-rose-800"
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
            className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-rose-400 bg-rose-50 text-rose-800 hover:bg-rose-100 transition flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Custom New Hotel
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Full Edit Form */}
      <form onSubmit={handleSave} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div>
          <label className="text-[11px] text-[#5E1929] font-medium flex items-center gap-1 mb-1">
            <Building2 className="w-3 h-3 text-rose-700" /> Hotel Name
          </label>
          <input
            type="text"
            required
            value={form.hotelName}
            onChange={(e) => setForm({ ...form, hotelName: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-white border border-rose-200 text-[#3B0714] text-xs focus:border-rose-600 outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="text-[11px] text-[#5E1929] font-medium flex items-center gap-1 mb-1">
            <Sparkles className="w-3 h-3 text-rose-700" /> Tagline
          </label>
          <input
            type="text"
            required
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-white border border-rose-200 text-[#3B0714] text-xs focus:border-rose-600 outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="text-[11px] text-[#5E1929] font-medium flex items-center gap-1 mb-1">
            <MapPin className="w-3 h-3 text-rose-700" /> Full Address / Location
          </label>
          <input
            type="text"
            required
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-white border border-rose-200 text-[#3B0714] text-xs focus:border-rose-600 outline-none"
          />
        </div>

        <div>
          <label className="text-[11px] text-[#5E1929] font-medium flex items-center gap-1 mb-1">
            <Phone className="w-3 h-3 text-rose-700" /> Phone / WhatsApp
          </label>
          <input
            type="text"
            required
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-white border border-rose-200 text-[#3B0714] text-xs focus:border-rose-600 outline-none"
          />
        </div>

        <div>
          <label className="text-[11px] text-[#5E1929] font-medium flex items-center gap-1 mb-1">
            <Mail className="w-3 h-3 text-rose-700" /> Official Email (PDF Invoice)
          </label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-white border border-rose-200 text-[#3B0714] text-xs focus:border-rose-600 outline-none"
          />
        </div>

        <div>
          <label className="text-[11px] text-[#5E1929] font-medium flex items-center gap-1 mb-1">
            <QrCode className="w-3 h-3 text-rose-700" /> UPI ID (Dynamic QR)
          </label>
          <input
            type="text"
            required
            value={form.upiId}
            onChange={(e) => setForm({ ...form, upiId: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-white border border-rose-200 text-[#3B0714] text-xs focus:border-rose-600 outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[11px] text-[#5E1929] font-medium flex items-center gap-1 mb-1">
              <Star className="w-3 h-3 text-rose-700" /> Google Rating
            </label>
            <input
              type="text"
              placeholder="4.4"
              value={form.googleRating}
              onChange={(e) =>
                setForm({
                  ...form,
                  googleRating: e.target.value,
                })
              }
              className="w-full px-3 py-2 rounded-xl bg-white border border-rose-200 text-[#3B0714] text-xs focus:border-rose-600 outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] text-[#5E1929] font-medium mb-1 block">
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
              className="w-full px-3 py-2 rounded-xl bg-white border border-rose-200 text-[#3B0714] text-xs focus:border-rose-600 outline-none"
            />
          </div>
        </div>

        <div>
          <label className="text-[11px] text-[#5E1929] font-medium mb-1 block">
            Total Rooms Count
          </label>
          <input
            type="text"
            placeholder="32+"
            value={form.roomsCount}
            onChange={(e) =>
              setForm({
                ...form,
                roomsCount: e.target.value,
              })
            }
            className="w-full px-3 py-2 rounded-xl bg-white border border-rose-200 text-[#3B0714] text-xs focus:border-rose-600 outline-none"
          />
        </div>

        <div>
          <label className="text-[11px] text-[#5E1929] font-medium flex items-center gap-1 mb-1">
            <Users className="w-3 h-3 text-rose-700" /> Lawn / Banquet Capacity
          </label>
          <input
            type="text"
            value={form.lawnCapacity}
            onChange={(e) =>
              setForm({ ...form, lawnCapacity: e.target.value })
            }
            className="w-full px-3 py-2 rounded-xl bg-white border border-rose-200 text-[#3B0714] text-xs focus:border-rose-600 outline-none"
          />
        </div>

        <div>
          <label className="text-[11px] text-[#5E1929] font-medium flex items-center gap-1 mb-1">
            <Palette className="w-3 h-3 text-rose-700" /> Accent Color
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={form.primaryColor}
              onChange={(e) =>
                setForm({ ...form, primaryColor: e.target.value })
              }
              className="w-10 h-9 rounded-lg bg-white border border-rose-300 cursor-pointer"
            />
            <input
              type="text"
              value={form.primaryColor}
              onChange={(e) =>
                setForm({ ...form, primaryColor: e.target.value })
              }
              className="flex-1 px-3 py-2 rounded-xl bg-white border border-rose-200 text-[#3B0714] text-xs font-mono"
            />
          </div>
        </div>

        <div>
          <label className="text-[11px] text-[#5E1929] font-medium flex items-center gap-1 mb-1">
            <Globe className="w-3 h-3 text-rose-700" /> Logo URL (Optional)
          </label>
          <input
            type="text"
            placeholder="https://... or /images/logo.png"
            value={form.logoUrl}
            onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-white border border-rose-200 text-[#3B0714] text-xs focus:border-rose-600 outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="text-[11px] text-[#5E1929] font-medium flex items-center gap-1 mb-1">
            <ImageIcon className="w-3 h-3 text-rose-700" /> Hero Image URL
          </label>
          <input
            type="text"
            value={form.heroImageUrl}
            onChange={(e) =>
              setForm({ ...form, heroImageUrl: e.target.value })
            }
            className="w-full px-3 py-2 rounded-xl bg-white border border-rose-200 text-[#3B0714] text-xs focus:border-rose-600 outline-none"
          />
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-xl bg-gold-gradient text-white font-semibold text-xs shadow-gold-glow hover:brightness-110 transition"
          >
            Save &amp; Sync Hotel Everywhere
          </button>
        </div>
      </form>
    </section>
  );
}
