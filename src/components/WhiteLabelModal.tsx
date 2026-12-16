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
          className="fixed inset-0 z-50 flex items-center justify-center bg-rose-950/60 backdrop-blur-md p-4"
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 18 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 10 }}
            className="glass-panel w-full max-w-lg rounded-2xl p-6 shadow-gold-glow"
          >
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-rose-700" />
                  White-Label Demo Switcher
                </div>
                <h3 className="font-serif text-2xl font-bold text-[#3B0714]">
                  Customize Hotel Brand Live
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-full border border-rose-200 hover:border-rose-400 text-rose-700 transition"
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
                className="text-xs px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-[#3B0714] transition"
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
                className="text-xs px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-[#3B0714] transition"
              >
                The Royal Heritage
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-[#5E1929] mb-1.5">
                  <Building2 className="w-3.5 h-3.5 text-rose-700" /> Hotel Name
                </label>
                <input
                  type="text"
                  value={hotelName}
                  onChange={(e) => setHotelName(e.target.value)}
                  className="w-full rounded-xl bg-white border border-rose-200 px-3.5 py-2.5 text-sm text-[#3B0714] focus:outline-none focus:border-rose-600"
                />
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-[#5E1929] mb-1.5">
                  <MapPin className="w-3.5 h-3.5 text-rose-700" /> City
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl bg-white border border-rose-200 px-3.5 py-2.5 text-sm text-[#3B0714] focus:outline-none focus:border-rose-600"
                />
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-[#5E1929] mb-1.5">
                  <Quote className="w-3.5 h-3.5 text-rose-700" /> Tagline
                </label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="w-full rounded-xl bg-white border border-rose-200 px-3.5 py-2.5 text-sm text-[#3B0714] focus:outline-none focus:border-rose-600"
                />
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-[#5E1929] mb-1.5">
                  <MessageCircle className="w-3.5 h-3.5 text-rose-700" /> Concierge WhatsApp
                </label>
                <input
                  type="text"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  className="w-full rounded-xl bg-white border border-rose-200 px-3.5 py-2.5 text-sm text-[#3B0714] focus:outline-none focus:border-rose-600"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl border border-rose-200 text-xs text-[#6B2135]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gold-gradient text-white font-semibold text-xs shadow-gold-glow"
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
