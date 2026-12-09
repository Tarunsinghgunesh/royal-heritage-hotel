"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  CalendarCheck,
  Car,
  CheckCircle2,
  ChefHat,
  Compass,
  Landmark,
  MapPin,
  PenSquare,
  Send,
  Sparkles,
  Star,
  UtensilsCrossed,
  X,
} from "lucide-react";
import SmartImage from "@/components/SmartImage";
import { useHospitality } from "@/context/HospitalityContext";
import { ATTRACTIONS, MENU_ITEMS } from "@/data/seedData";
import { ReviewCategory } from "@/types/hospitality";
import { formatINR } from "@/utils/formatters";

const HERO_SLIDES = [
  {
    id: "suites",
    eyebrow: "Royal Heritage Suites & Courtyard Villas",
    title: "Timeless Rajputana Opulence",
    subtitle:
      "Ten private suites and plunge-pool villas crafted with hand-carved sandstone, Italian marble, and 24-hour Digital Butler care.",
    image: "/images/royal_suite_1796797406971.jpg",
    ctaPrimary: { label: "Book a Room", href: "/rooms" },
    ctaSecondary: { label: "Unlock Digital Stay", href: "/stay" },
  },
  {
    id: "dining",
    eyebrow: "Rooftop & Royal Salon Gastronomy",
    title: "Candlelit Culinary Theatre",
    subtitle:
      "Savour 24-hour slow-simmered Dal Makhani, smoky Mathania Laal Maas, and saffron elixirs across ten bespoke dining tables.",
    image: "/images/fine_dining_1796797395079.jpg",
    ctaPrimary: { label: "Reserve Table", href: "/dining" },
    ctaSecondary: { label: "Explore Menu", href: "/dining#menu" },
  },
  {
    id: "banquets",
    eyebrow: "Grand Weddings & Executive Galas",
    title: "Celebrations Beneath Crystal Vaults",
    subtitle:
      "Host up to 350 guests in The Royal Darbar Hall or twilight cocktail soirées across The Sapphire Terrace & Lawn.",
    image: "/images/banquet_darbar_1796797408874.jpg",
    ctaPrimary: { label: "Explore Banquets", href: "/banquets" },
    ctaSecondary: { label: "Enquire Now", href: "#enquiry" },
  },
];

function AnimatedStat({
  value,
  suffix,
  label,
}: {
  value: number;
  suffix: string;
  label: string;
}) {
  const [display, setDisplay] = useState(0);
  const isFloat = value % 1 !== 0;

  useEffect(() => {
    let frame = 0;
    const totalFrames = 30;
    const timer = setInterval(() => {
      frame += 1;
      const progress = Math.min(1, frame / totalFrames);
      const current = value * progress;
      setDisplay(isFloat ? Number(current.toFixed(1)) : Math.round(current));
      if (frame >= totalFrames) clearInterval(timer);
    }, 28);
    return () => clearInterval(timer);
  }, [value, isFloat]);

  return (
    <div className="glass-panel rounded-2xl p-4 text-center">
      <div className="font-serif text-2xl sm:text-3xl text-gold font-semibold">
        {display}
        {suffix}
      </div>
      <div className="text-xs text-slate-300 mt-1">{label}</div>
    </div>
  );
}

export default function HomePage() {
  const { state, addReview, addEnquiry, createServiceRequest } =
    useHospitality();

  const [heroIdx, setHeroIdx] = useState(0);
  const [reviewIdx, setReviewIdx] = useState(0);
  const [writeOpen, setWriteOpen] = useState(false);

  // Toast feedback
  const [toast, setToast] = useState<string | null>(null);

  // Review form
  const [revAuthor, setRevAuthor] = useState("");
  const [revCity, setRevCity] = useState("");
  const [revCat, setRevCat] = useState<ReviewCategory>("Couple Getaways");
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState("");
  const [revComment, setRevComment] = useState("");

  // Quick Enquiry form
  const [enqName, setEnqName] = useState("");
  const [enqPhone, setEnqPhone] = useState("");
  const [enqType, setEnqType] = useState<
    "Wedding" | "Group Stay" | "Corporate Event" | "General"
  >("Wedding");
  const [enqDate, setEnqDate] = useState("2027-02-18");
  const [enqGuests, setEnqGuests] = useState(120);
  const [enqNotes, setEnqNotes] = useState("");
  const [enqSent, setEnqSent] = useState(false);

  const dishesScrollRef = useRef<HTMLDivElement | null>(null);
  const attractionsScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIdx((i) => (i + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const signatureDishes = MENU_ITEMS.filter((m) => m.isSignature).slice(0, 8);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const scrollTrack = (
    ref: React.RefObject<HTMLDivElement | null>,
    dir: "left" | "right"
  ) => {
    if (!ref.current) return;
    ref.current.scrollBy({
      left: dir === "left" ? -340 : 340,
      behavior: "smooth",
    });
  };

  const handleRequestCab = (attractionName: string) => {
    createServiceRequest({
      roomId: "102",
      serviceType: "Local Sightseeing Cab",
      fee: 1200,
      guestNameOverride: `Concierge Cab (${attractionName})`,
    });
    showToast(
      `Sightseeing cab requested for ${attractionName}! Dispatched to Reception & Command Center.`
    );
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revAuthor.trim() || !revComment.trim()) return;
    addReview({
      author: revAuthor.trim(),
      city: revCity.trim() || "Jaipur",
      category: revCat,
      rating: revRating,
      title: revTitle.trim() || "Royal Hospitality Beyond Compare",
      comment: revComment.trim(),
      stayDetail: `${revCat} • Verified Guest`,
    });
    setRevAuthor("");
    setRevCity("");
    setRevTitle("");
    setRevComment("");
    setWriteOpen(false);
    showToast("Thank you! Your verified review has been published.");
  };

  const handleEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!enqName.trim() || !enqPhone.trim()) return;
    addEnquiry({
      name: enqName.trim(),
      phone: enqPhone.trim(),
      enquiryType: enqType,
      date: enqDate,
      guests: enqGuests,
      notes: enqNotes.trim() || "Callback requested from Home Showcase.",
    });
    setEnqName("");
    setEnqPhone("");
    setEnqNotes("");
    setEnqSent(true);
    setTimeout(() => setEnqSent(false), 4500);
  };

  const activeSlide = HERO_SLIDES[heroIdx];

  return (
    <div className="space-y-24 pb-20">
      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            className="fixed top-20 right-4 z-50 glass-panel border-gold/50 px-4 py-3 rounded-2xl shadow-gold-glow flex items-center gap-2.5 text-xs text-ivory max-w-sm"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. Full-Screen Cinematic Hero Carousel */}
      <section className="relative min-h-[84vh] flex items-end pb-14 sm:pb-20 overflow-hidden border-b border-gold/20">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSlide.id}
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: "easeOut" }}
            className="absolute inset-0"
          >
            <SmartImage
              src={activeSlide.image}
              alt={activeSlide.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/55 to-obsidian/30" />
            <div className="absolute inset-0 bg-gradient-to-r from-obsidian/85 via-obsidian/35 to-transparent" />
          </motion.div>
        </AnimatePresence>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 w-full">
          <div className="max-w-3xl space-y-5">
            <motion.div
              key={`eyebrow-${activeSlide.id}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-hud text-xs text-champagne tracking-wider uppercase"
            >
              <Sparkles className="w-3.5 h-3.5 text-gold" />
              {state.brand.hotelName} • {activeSlide.eyebrow}
            </motion.div>

            <motion.h1
              key={`title-${activeSlide.id}`}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08 }}
              className="font-serif text-4xl sm:text-6xl lg:text-7xl font-semibold text-ivory leading-[1.06]"
            >
              {activeSlide.title}
            </motion.h1>

            <motion.p
              key={`sub-${activeSlide.id}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16 }}
              className="text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed"
            >
              {activeSlide.subtitle}
            </motion.p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href={activeSlide.ctaPrimary.href}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gold-gradient text-obsidian font-semibold text-sm shadow-gold-glow hover:brightness-110 transition"
              >
                <CalendarCheck className="w-4 h-4" />
                {activeSlide.ctaPrimary.label}
              </Link>
              <Link
                href="/dining"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full glass-panel text-champagne hover:border-gold/60 font-medium text-sm transition"
              >
                <UtensilsCrossed className="w-4 h-4 text-gold" />
                Reserve Table
              </Link>
              <a
                href="#about-heritage"
                className="inline-flex items-center gap-1.5 px-5 py-3.5 rounded-full border border-white/20 bg-obsidian/50 text-ivory hover:border-gold/50 text-sm transition"
              >
                Explore Property
                <ArrowRight className="w-4 h-4 text-gold" />
              </a>
            </div>
          </div>

          {/* Carousel Controls */}
          <div className="mt-10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {HERO_SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setHeroIdx(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === heroIdx
                      ? "w-10 bg-gold"
                      : "w-2.5 bg-white/30 hover:bg-white/60"
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setHeroIdx(
                    (i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length
                  )
                }
                className="p-2.5 rounded-full glass-hud text-champagne hover:border-gold transition"
                aria-label="Previous Hero Slide"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setHeroIdx((i) => (i + 1) % HERO_SLIDES.length)}
                className="p-2.5 rounded-full glass-hud text-champagne hover:border-gold transition"
                aria-label="Next Hero Slide"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. About & Heritage Story (Asymmetric Luxury Layout) */}
      <section
        id="about-heritage"
        className="max-w-7xl mx-auto px-4 sm:px-6 scroll-mt-24"
      >
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          {/* Overlapping Architectural Photos */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-6 relative pb-12 sm:pb-16"
          >
            <div className="rounded-3xl overflow-hidden border border-gold/30 shadow-gold-glow aspect-[4/3]">
              <SmartImage
                src="/images/sandstone_heritage_courtyard_golden_hour_1796801691644.jpg"
                alt="Heritage Sandstone Courtyard"
                className="w-full h-full object-cover hover:scale-105 transition duration-700"
              />
            </div>
            <div className="w-3/5 sm:w-1/2 rounded-2xl overflow-hidden border-2 border-gold/50 shadow-2xl aspect-[4/3] absolute bottom-0 right-2 sm:right-6 bg-obsidian">
              <SmartImage
                src="/images/palace_infinity_pool_twilight_1796801668268.jpg"
                alt="Twilight Palace Infinity Pool"
                className="w-full h-full object-cover hover:scale-105 transition duration-700"
              />
            </div>
          </motion.div>

          {/* Editorial Copy + Stat Counters */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-gold font-semibold">
              <Landmark className="w-3.5 h-3.5" />
              Heritage &amp; Culinary Philosophy
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl text-ivory leading-tight">
              Palatial Grace.{" "}
              <span className="gold-shimmer-text">Effortless Intelligence.</span>
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Set amid tranquil lotus courtyards in {state.brand.city},{" "}
              <strong className="text-champagne">{state.brand.hotelName}</strong>{" "}
              unites carved Bansi Paharpur sandstone architecture with a frictionless Digital Stay ecosystem. Every suite unlocks via personal 4-digit PIN, while our royal kitchen crafts heirloom recipes served directly to your balcony or sky-deck table.
            </p>

            <div className="rounded-2xl bg-midnight/80 border border-gold/25 p-4 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-gold/15 border border-gold/30 flex items-center justify-center shrink-0 text-gold">
                <ChefHat className="w-5 h-5" />
              </div>
              <div>
                <div className="font-serif text-base text-champagne">
                  Chef&rsquo;s Philosophy — Slow Fire &amp; Heirloom Spices
                </div>
                <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                  &ldquo;True royal cuisine refuses shortcuts—our black lentils simmer 24 hours over charcoal embers and every spice blend is stone-ground each morning.&rdquo;
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <AnimatedStat value={10} suffix="" label="Luxury Suites" />
              <AnimatedStat value={10} suffix="" label="Fine-Dine Tables" />
              <AnimatedStat value={2} suffix="" label="Grand Banquets" />
              <AnimatedStat value={4.9} suffix="★" label="Verified Rating" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* 3. Signature Dishes Carousel */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-gold font-semibold mb-1.5">
              <UtensilsCrossed className="w-3.5 h-3.5" />
              Royal Gastronomy
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl text-ivory">
              Signature Dishes Carousel
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollTrack(dishesScrollRef, "left")}
              className="p-2.5 rounded-full glass-panel hover:border-gold text-champagne transition"
              aria-label="Scroll dishes left"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack(dishesScrollRef, "right")}
              className="p-2.5 rounded-full glass-panel hover:border-gold text-champagne transition"
              aria-label="Scroll dishes right"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
            <Link
              href="/dining"
              className="ml-2 px-4 py-2.5 rounded-full border border-gold/35 text-xs font-medium text-champagne hover:bg-gold/10 transition"
            >
              Full Menu →
            </Link>
          </div>
        </div>

        <div
          ref={dishesScrollRef}
          className="flex gap-5 overflow-x-auto no-scrollbar pb-2 snap-x snap-mandatory"
        >
          {signatureDishes.map((dish) => (
            <motion.div
              key={dish.id}
              whileHover={{ y: -4 }}
              className="min-w-[280px] sm:min-w-[310px] snap-start glass-panel rounded-3xl overflow-hidden flex flex-col justify-between group"
            >
              <div>
                <div className="h-48 relative overflow-hidden">
                  <SmartImage
                    src={dish.image}
                    alt={dish.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    fallbackGradient={`linear-gradient(135deg, ${dish.palette[0]}, ${dish.palette[1]}44)`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-transparent" />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold backdrop-blur-md border ${
                        dish.isVeg
                          ? "bg-emerald-950/80 border-emerald-400/50 text-emerald-300"
                          : "bg-rose-950/80 border-rose-400/50 text-rose-300"
                      }`}
                    >
                      {dish.isVeg ? "● PURE VEG" : "▲ NON-VEG"}
                    </span>
                  </div>
                  <div className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-obsidian/85 border border-gold/40 font-serif text-sm text-gold font-semibold">
                    {formatINR(dish.price)}
                  </div>
                </div>
                <div className="p-4 space-y-1.5">
                  <div className="text-[10px] uppercase tracking-wider text-gold font-semibold">
                    {dish.category}
                  </div>
                  <h3 className="font-serif text-lg text-ivory">{dish.name}</h3>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {dish.description}
                  </p>
                </div>
              </div>

              <div className="p-4 pt-0 flex gap-2">
                <Link
                  href="/stay"
                  className="flex-1 py-2.5 rounded-xl bg-gold/15 hover:bg-gold hover:text-obsidian border border-gold/35 text-champagne text-xs font-semibold text-center transition"
                >
                  Order in Room
                </Link>
                <Link
                  href="/dining"
                  className="flex-1 py-2.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-ivory text-xs font-medium text-center transition"
                >
                  Order at Table
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 4. Nearby Attractions & Sightseeing Carousel */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-gold font-semibold mb-1.5">
              <Compass className="w-3.5 h-3.5" />
              Curated Excursions
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl text-ivory">
              Nearby Attractions &amp; Sightseeing
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollTrack(attractionsScrollRef, "left")}
              className="p-2.5 rounded-full glass-panel hover:border-gold text-champagne"
              aria-label="Scroll attractions left"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack(attractionsScrollRef, "right")}
              className="p-2.5 rounded-full glass-panel hover:border-gold text-champagne"
              aria-label="Scroll attractions right"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          ref={attractionsScrollRef}
          className="flex gap-5 overflow-x-auto no-scrollbar pb-2 snap-x snap-mandatory"
        >
          {ATTRACTIONS.map((att) => (
            <div
              key={att.id}
              className="min-w-[290px] sm:min-w-[330px] snap-start glass-panel rounded-3xl overflow-hidden flex flex-col justify-between group"
            >
              <div>
                <div className="h-48 relative overflow-hidden">
                  <SmartImage
                    src={att.image}
                    alt={att.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-transparent" />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full glass-hud text-[10px] font-semibold text-champagne">
                    {att.category}
                  </span>
                  <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-obsidian/85 border border-gold/30 text-[11px] text-gold font-medium">
                    <MapPin className="w-3 h-3" /> {att.distanceKm} km • {att.travelTime}
                  </span>
                </div>
                <div className="p-4 space-y-1.5">
                  <h3 className="font-serif text-xl text-ivory">{att.name}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {att.description}
                  </p>
                </div>
              </div>
              <div className="p-4 pt-0">
                <button
                  type="button"
                  onClick={() => handleRequestCab(att.name)}
                  className="w-full py-2.5 rounded-xl bg-gold/15 hover:bg-gold hover:text-obsidian border border-gold/40 text-champagne text-xs font-semibold flex items-center justify-center gap-2 transition"
                >
                  <Car className="w-3.5 h-3.5" />
                  Request Hotel Cab (₹1,200)
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Verified Guest Reviews Carousel */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-gold font-semibold mb-1.5">
              <Star className="w-3.5 h-3.5 fill-gold" />
              4.9★ Rated Sanctuary
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl text-ivory">
              Verified Guest Chronicles
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                setReviewIdx(
                  (i) => (i - 1 + state.reviews.length) % state.reviews.length
                )
              }
              className="p-2.5 rounded-full glass-panel hover:border-gold text-champagne"
              aria-label="Previous Review"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                setReviewIdx((i) => (i + 1) % state.reviews.length)
              }
              className="p-2.5 rounded-full glass-panel hover:border-gold text-champagne"
              aria-label="Next Review"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setWriteOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-gold-gradient text-obsidian font-semibold text-xs shadow-gold-glow"
            >
              <PenSquare className="w-3.5 h-3.5" />
              Write a Review
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {[0, 1, 2].map((offset) => {
            const rev =
              state.reviews[(reviewIdx + offset) % state.reviews.length];
            if (!rev) return null;
            return (
              <motion.article
                key={`${rev.id}-${offset}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-panel rounded-3xl p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full bg-gold/15 border border-gold/30 text-[10px] font-semibold text-champagne">
                      {rev.category}
                    </span>
                    <span className="flex items-center gap-1 text-gold text-xs font-bold">
                      <Star className="w-3.5 h-3.5 fill-gold" />
                      {rev.rating.toFixed(1)}
                    </span>
                  </div>
                  <h3 className="font-serif text-lg text-ivory">
                    &ldquo;{rev.title}&rdquo;
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {rev.comment}
                  </p>
                </div>
                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px]">
                  <div>
                    <div className="font-semibold text-champagne">
                      {rev.author}
                    </div>
                    <div className="text-slate-400">
                      {rev.city} • {rev.stayDetail}
                    </div>
                  </div>
                  <span className="text-slate-500">{rev.date}</span>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* 6. Quick Enquiry & Callback Form */}
      <section id="enquiry" className="max-w-5xl mx-auto px-4 sm:px-6 scroll-mt-24">
        <div className="glass-panel rounded-3xl p-6 sm:p-10 shadow-gold-glow relative overflow-hidden">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-gold font-semibold">
                <BedDouble className="w-3.5 h-3.5" />
                Private Concierge Desk
              </div>
              <h2 className="font-serif text-3xl text-ivory">
                Plan a Royal Wedding, Group Buyout, or Retreat
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Submit your dates and guest count—your enquiry syncs immediately to our Manager Command Center with an instant Hindi voice alert.
              </p>
            </div>

            <form
              onSubmit={handleEnquirySubmit}
              className="lg:col-span-7 space-y-3.5"
            >
              {enqSent && (
                <div className="rounded-xl bg-emerald-500/20 border border-emerald-400/40 px-4 py-3 text-xs text-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  Enquiry synced to Reception Command Center! Our concierge will call you shortly.
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={enqName}
                  onChange={(e) => setEnqName(e.target.value)}
                  placeholder="Your Full Name"
                  className="rounded-xl bg-obsidian/80 border border-gold/25 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-gold"
                />
                <input
                  type="text"
                  required
                  value={enqPhone}
                  onChange={(e) => setEnqPhone(e.target.value)}
                  placeholder="Phone / WhatsApp Number"
                  className="rounded-xl bg-obsidian/80 border border-gold/25 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-gold"
                />
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <select
                  value={enqType}
                  onChange={(e) =>
                    setEnqType(
                      e.target.value as
                        | "Wedding"
                        | "Group Stay"
                        | "Corporate Event"
                        | "General"
                    )
                  }
                  className="rounded-xl bg-obsidian/80 border border-gold/25 px-3 py-2.5 text-xs text-white focus:outline-none focus:border-gold"
                >
                  <option value="Wedding">Royal Wedding</option>
                  <option value="Group Stay">Group Family Stay</option>
                  <option value="Corporate Event">Corporate Offsite</option>
                  <option value="General">General Callback</option>
                </select>
                <input
                  type="date"
                  value={enqDate}
                  onChange={(e) => setEnqDate(e.target.value)}
                  className="rounded-xl bg-obsidian/80 border border-gold/25 px-3 py-2.5 text-xs text-white focus:outline-none focus:border-gold"
                />
                <input
                  type="number"
                  min={2}
                  max={500}
                  value={enqGuests}
                  onChange={(e) => setEnqGuests(Number(e.target.value))}
                  placeholder="Guests"
                  className="rounded-xl bg-obsidian/80 border border-gold/25 px-3 py-2.5 text-xs text-white focus:outline-none focus:border-gold"
                />
              </div>

              <textarea
                rows={2}
                value={enqNotes}
                onChange={(e) => setEnqNotes(e.target.value)}
                placeholder="Tell us about your event, preferred suites, or catering wishes..."
                className="w-full rounded-xl bg-obsidian/80 border border-gold/25 px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-gold"
              />

              <button
                type="submit"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gold-gradient text-obsidian font-semibold text-xs shadow-gold-glow hover:brightness-110 transition"
              >
                <Send className="w-3.5 h-3.5" />
                Request Instant Callback
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Write Review Modal */}
      <AnimatePresence>
        {writeOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/80 backdrop-blur-md p-4"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-panel w-full max-w-lg rounded-3xl p-6 shadow-gold-glow"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
                <h3 className="font-serif text-2xl text-champagne">
                  Write a Verified Review
                </h3>
                <button
                  type="button"
                  onClick={() => setWriteOpen(false)}
                  className="p-2 rounded-full border border-white/10 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleSubmitReview} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={revAuthor}
                    onChange={(e) => setRevAuthor(e.target.value)}
                    placeholder="Guest Name"
                    className="rounded-xl bg-obsidian/80 border border-gold/25 px-3 py-2 text-xs text-white"
                  />
                  <input
                    type="text"
                    value={revCity}
                    onChange={(e) => setRevCity(e.target.value)}
                    placeholder="City"
                    className="rounded-xl bg-obsidian/80 border border-gold/25 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={revCat}
                    onChange={(e) => setRevCat(e.target.value as ReviewCategory)}
                    className="rounded-xl bg-obsidian/80 border border-gold/25 px-3 py-2 text-xs text-white"
                  >
                    <option value="Couple Getaways">Couple Getaways</option>
                    <option value="Family Stays">Family Stays</option>
                    <option value="Fine Dining">Fine Dining</option>
                    <option value="Banquet Events">Banquet Events</option>
                  </select>
                  <select
                    value={revRating}
                    onChange={(e) => setRevRating(Number(e.target.value))}
                    className="rounded-xl bg-obsidian/80 border border-gold/25 px-3 py-2 text-xs text-white"
                  >
                    <option value={5}>5.0 ★★★★★</option>
                    <option value={4.9}>4.9 ★★★★★</option>
                    <option value={4.8}>4.8 ★★★★★</option>
                  </select>
                </div>
                <input
                  type="text"
                  value={revTitle}
                  onChange={(e) => setRevTitle(e.target.value)}
                  placeholder="Headline"
                  className="w-full rounded-xl bg-obsidian/80 border border-gold/25 px-3 py-2 text-xs text-white"
                />
                <textarea
                  rows={3}
                  required
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  placeholder="Share your experience..."
                  className="w-full rounded-xl bg-obsidian/80 border border-gold/25 px-3 py-2 text-xs text-white"
                />
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setWriteOpen(false)}
                    className="px-4 py-2 rounded-xl border border-white/10 text-xs text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-gold-gradient text-obsidian font-semibold text-xs shadow-gold-glow"
                  >
                    Publish Review
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
