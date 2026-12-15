"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, X, Building2, MapPin, MessageCircle, Quote, Check } from "lucide-react";
import { useHospitality } from "@/context/HospitalityContext";
import { useTapServe } from "@/context/TapServeContext";

interface WhiteLabelModalProps {
  open: boolean;
  onClose: () => void;
}

export default function WhiteLabelModal({ open, onClose }: WhiteLabelModalProps) {
  const { updateBrand: updateLegacyBrand } = useHospitality();
  const { state, updateBrand } = useTapServe();

  const [hotelName, setHotelName] = useState(state.brand.hotelName);
  const [city, setCity] = useState(state.brand.city);
  const [tagline, setTagline] = useState(state.brand.tagline);
  const [whatsappNumber, setWhatsappNumber] = useState(state.brand.whatsappNumber);
  const [savedFlash, setSavedFlash] = useState(false);

  useEffect(() => {
    if (open) {
      setHotelName(state.brand.hotelName);
      setCity(state.brand.city);
      setTagline(state.brand.tagline);
      setWhatsappNumber(state.brand.whatsappNumber);
    }
  }, [open, state.brand]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const next = {
      hotelName: hotelName.trim() || "The Grand Barso",
      city: city.trim() || "Rajasthan Heritage Sanctuary",
      tagline: tagline.trim() || "Luxury 3D AI-View Palace & TapServe Smart Ordering Ecosystem",
      whatsappNumber: whatsappNumber.trim() || "+91 98290 45108",
    };
    updateBrand(next);
    updateLegacyBrand(next);
    setSavedFlash(true);
    setTimeout(() => {
      setSavedFlash(false);
      onClose();
    }, 500);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/80 backdrop-blur-md p-4"
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 18 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 10 }}
            className="glass-panel w-full max-w-lg rounded-2xl p-6 shadow-gold-glow"
          >
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gold/15 border border-gold/30 text-champagne text-xs font-medium mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-gold" />
                  White-Label Demo Switcher
                </div>
                <h3 className="font-serif text-2xl text-white">
                  Customize Hotel Brand Live
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-full border border-white/10 hover:border-gold/40 text-slate-400 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              <button
                type="button"
                onClick={() => {
                  setHotelName("The Grand Barso");
                  setCity("Rajasthan Heritage Sanctuary");
                  setTagline("Luxury 3D AI-View Palace & TapServe Smart Ordering Ecosystem");
                }}
                className="text-xs px-2.5 py-1 rounded-lg bg-white/5 hover:bg-gold/15 border border-white/10 text-slate-200 transition"
              >
                The Grand Barso
              </button>
              <button
                type="button"
                onClick={() => {
                  setHotelName("The Royal Heritage");
                  setCity("Udaipur, Rajasthan");
                  setTagline("5-Star Palace Hotel & TapServe Digital Ecosystem");
                }}
                className="text-xs px-2.5 py-1 rounded-lg bg-white/5 hover:bg-gold/15 border border-white/10 text-slate-200 transition"
              >
                The Royal Heritage
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-champagne mb-1.5">
                  <Building2 className="w-3.5 h-3.5 text-gold" /> Hotel Name
                </label>
                <input
                  type="text"
                  value={hotelName}
                  onChange={(e) => setHotelName(e.target.value)}
                  className="w-full rounded-xl bg-obsidian/80 border border-gold/25 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-gold"
                />
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-champagne mb-1.5">
                  <MapPin className="w-3.5 h-3.5 text-gold" /> City
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl bg-obsidian/80 border border-gold/25 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-gold"
                />
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-champagne mb-1.5">
                  <Quote className="w-3.5 h-3.5 text-gold" /> Tagline
                </label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="w-full rounded-xl bg-obsidian/80 border border-gold/25 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-gold"
                />
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-champagne mb-1.5">
                  <MessageCircle className="w-3.5 h-3.5 text-gold" /> Concierge WhatsApp
                </label>
                <input
                  type="text"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  className="w-full rounded-xl bg-obsidian/80 border border-gold/25 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-gold"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl border border-white/10 text-xs text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gold-gradient text-obsidian font-semibold text-xs shadow-gold-glow"
                >
                  {savedFlash ? <Check className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                  {savedFlash ? "Saved Live" : "Apply Brand"}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
