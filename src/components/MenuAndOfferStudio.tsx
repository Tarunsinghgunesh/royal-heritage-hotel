"use client";

import React, { useState } from "react";
import {
  IndianRupee,
  Percent,
  Plus,
  Tag,
  Trash2,
  UtensilsCrossed,
} from "lucide-react";
import { useTapServe } from "@/context/TapServeContext";
import { TapServeMenuItem } from "@/types/tapserve";
import { formatINR } from "@/utils/formatters";

const PHOTO_PRESETS = [
  { label: "Paneer Tikka Platter", url: "/images/kesariya_paneer_tikka_1796801669468.jpg" },
  { label: "Royal Dal Makhani", url: "/images/royal_dal_makhani_1796801679953.jpg" },
  { label: "Courtyard Fine Dining", url: "/images/dining-360.jpg" },
  { label: "Poolside Mocktail", url: "/images/palace_infinity_pool_twilight_1796801668268.jpg" },
  { label: "Heritage Courtyard", url: "/images/sandstone_heritage_courtyard_golden_hour_1796801691644.jpg" },
];

export default function MenuAndOfferStudio() {
  const {
    state,
    addCoupon,
    toggleCoupon,
    deleteCoupon,
    toggleMenuAvailability,
    updateMenuPrice,
    updateMenuOffer,
    addMenuItem,
    deleteMenuItem,
    toggleFormula105,
  } = useTapServe();

  // New Menu Item form
  const [dishName, setDishName] = useState("");
  const [dishCat, setDishCat] =
    useState<TapServeMenuItem["category"]>("Royal Starters");
  const [dishPrice, setDishPrice] = useState(550);
  const [dishOffer, setDishOffer] = useState(0);
  const [dishVeg, setDishVeg] = useState(true);
  const [dishPhoto, setDishPhoto] = useState(PHOTO_PRESETS[0].url);
  const [dishDesc, setDishDesc] = useState("");

  // Price & Offer inline drafts
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});

  // Coupon form
  const [newCode, setNewCode] = useState("");
  const [newType, setNewType] = useState<"percent" | "flat">("percent");
  const [newVal, setNewVal] = useState(15);
  const [newMin, setNewMin] = useState(500);
  const [newDesc, setNewDesc] = useState("");

  const handleAddDish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dishName.trim()) return;
    addMenuItem({
      name: dishName.trim(),
      category: dishCat,
      description:
        dishDesc.trim() ||
        "Freshly prepared by The Grand Barso royal culinary team.",
      price: Math.max(50, Number(dishPrice) || 450),
      offerPercent: Math.max(0, Math.min(80, Number(dishOffer) || 0)),
      isVeg: dishVeg,
      isChefSpecial: true,
      available: true,
      prepTimeMins: 15,
      image: dishPhoto,
      aiTag: dishOffer > 0 ? `${dishOffer}% Special Offer` : "New Arrival",
    });
    setDishName("");
    setDishDesc("");
    setDishOffer(0);
  };

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim()) return;
    addCoupon({
      code: newCode.trim().toUpperCase(),
      type: newType,
      value: Number(newVal) || 10,
      minOrder: Number(newMin) || 0,
      active: true,
      description:
        newDesc.trim() ||
        (newType === "percent"
          ? `${newVal}% Off on TapServe`
          : `Flat ₹${newVal} Off`),
    });
    setNewCode("");
    setNewDesc("");
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      {/* Left 7 Cols: Full Menu CRUD (Add, Delete, Price Edit, Per-Item Offer) */}
      <div className="lg:col-span-7 glass-panel rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-xl sm:text-2xl text-champagne flex items-center gap-2">
            <UtensilsCrossed className="w-5 h-5 text-gold" />
            Menu, Price &amp; Offer Studio ({state.menu.length} Dishes)
          </h2>
          <button
            type="button"
            onClick={toggleFormula105}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition ${
              state.formula105Enabled
                ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-300"
                : "bg-white/5 border-white/15 text-slate-400"
            }`}
          >
            105/110 Direct 5% Offer: {state.formula105Enabled ? "ON" : "OFF"}
          </button>
        </div>

        {/* Add New Dish Form */}
        <form
          onSubmit={handleAddDish}
          className="rounded-2xl bg-obsidian/85 border border-gold/30 p-4 space-y-3"
        >
          <div className="text-xs font-bold uppercase tracking-wider text-gold flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" /> Add New Dish to Live Menu
          </div>
          <div className="grid sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              required
              value={dishName}
              onChange={(e) => setDishName(e.target.value)}
              placeholder="Dish Name (e.g. Royal Thali)"
              className="sm:col-span-2 rounded-xl bg-midnight border border-gold/25 px-3 py-2 text-xs text-white"
            />
            <select
              value={dishCat}
              onChange={(e) =>
                setDishCat(e.target.value as TapServeMenuItem["category"])
              }
              className="rounded-xl bg-midnight border border-gold/25 px-3 py-2 text-xs text-white"
            >
              <option value="Royal Starters">Royal Starters</option>
              <option value="Main Course">Main Course</option>
              <option value="Artisanal Breads">Artisanal Breads</option>
              <option value="Desserts">Desserts</option>
              <option value="Beverages">Beverages</option>
            </select>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div>
              <label className="block text-[10px] text-slate-400 mb-1">
                Price (₹)
              </label>
              <input
                type="number"
                min={50}
                value={dishPrice}
                onChange={(e) => setDishPrice(Number(e.target.value))}
                className="w-full rounded-xl bg-midnight border border-gold/25 px-2.5 py-2 text-xs text-gold font-bold"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-400 mb-1">
                Offer (% Off)
              </label>
              <input
                type="number"
                min={0}
                max={75}
                value={dishOffer}
                onChange={(e) => setDishOffer(Number(e.target.value))}
                className="w-full rounded-xl bg-midnight border border-gold/25 px-2.5 py-2 text-xs text-emerald-300 font-bold"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-400 mb-1">
                Diet Type
              </label>
              <select
                value={dishVeg ? "veg" : "non-veg"}
                onChange={(e) => setDishVeg(e.target.value === "veg")}
                className="w-full rounded-xl bg-midnight border border-gold/25 px-2.5 py-2 text-xs text-white"
              >
                <option value="veg">● Pure Veg</option>
                <option value="non-veg">▲ Non-Veg</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] text-slate-400 mb-1">
                Photo Style
              </label>
              <select
                value={dishPhoto}
                onChange={(e) => setDishPhoto(e.target.value)}
                className="w-full rounded-xl bg-midnight border border-gold/25 px-2.5 py-2 text-xs text-white"
              >
                {PHOTO_PRESETS.map((p) => (
                  <option key={p.url} value={p.url}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={dishDesc}
              onChange={(e) => setDishDesc(e.target.value)}
              placeholder="Short description..."
              className="flex-1 rounded-xl bg-midnight border border-gold/25 px-3 py-2 text-xs text-white"
            />
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-gold-gradient text-obsidian font-semibold text-xs shadow-gold-glow shrink-0"
            >
              + Add Dish Live
            </button>
          </div>
        </form>

        {/* Live Menu Items List (Edit Price / Offer / Stock / Delete) */}
        <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
          {state.menu.map((item) => {
            const draftVal = priceDrafts[item.id] ?? String(item.price);
            const itemOffer = item.offerPercent || 0;
            return (
              <div
                key={item.id}
                className="rounded-2xl bg-obsidian/80 border border-white/10 p-3 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-[160px] flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        item.isVeg ? "bg-emerald-400" : "bg-rose-500"
                      }`}
                    />
                    <span className="font-semibold text-white truncate">
                      {item.name}
                    </span>
                    {itemOffer > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                        {itemOffer}% OFF
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {item.category} • Current: {formatINR(item.price)}
                  </div>
                </div>

                {/* Price Controls */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const next = Math.max(50, item.price - 50);
                      updateMenuPrice(item.id, next);
                      setPriceDrafts((p) => ({ ...p, [item.id]: String(next) }));
                    }}
                    className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/15 text-slate-200 text-[10px] font-bold"
                    title="Decrease ₹50"
                  >
                    -₹50
                  </button>
                  <div className="relative">
                    <IndianRupee className="w-3 h-3 text-gold absolute left-1.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="number"
                      value={draftVal}
                      onChange={(e) =>
                        setPriceDrafts((p) => ({
                          ...p,
                          [item.id]: e.target.value,
                        }))
                      }
                      onBlur={() => {
                        const val = Number(priceDrafts[item.id]);
                        if (val > 0) updateMenuPrice(item.id, val);
                      }}
                      className="w-20 rounded-lg bg-midnight border border-gold/30 pl-5 pr-1.5 py-1 text-xs text-gold font-bold"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = item.price + 50;
                      updateMenuPrice(item.id, next);
                      setPriceDrafts((p) => ({ ...p, [item.id]: String(next) }));
                    }}
                    className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/15 text-slate-200 text-[10px] font-bold"
                    title="Increase ₹50"
                  >
                    +₹50
                  </button>

                  {/* Per-Dish Offer % */}
                  <div className="inline-flex items-center gap-1 bg-midnight border border-emerald-500/30 rounded-lg px-1.5 py-0.5">
                    <Percent className="w-3 h-3 text-emerald-400" />
                    <select
                      value={itemOffer}
                      onChange={(e) =>
                        updateMenuOffer(item.id, Number(e.target.value))
                      }
                      className="bg-transparent text-[10px] text-emerald-300 font-bold focus:outline-none"
                    >
                      <option value={0} className="bg-obsidian">No Offer</option>
                      <option value={5} className="bg-obsidian">5% Off</option>
                      <option value={10} className="bg-obsidian">10% Off</option>
                      <option value={15} className="bg-obsidian">15% Off</option>
                      <option value={20} className="bg-obsidian">20% Off</option>
                      <option value={25} className="bg-obsidian">25% Off</option>
                    </select>
                  </div>

                  {/* Stock Toggle */}
                  <button
                    type="button"
                    onClick={() => toggleMenuAvailability(item.id)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${
                      item.available
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-rose-500/20 text-rose-300"
                    }`}
                  >
                    {item.available ? "In Stock" : "Sold Out"}
                  </button>

                  {/* Delete Dish */}
                  <button
                    type="button"
                    onClick={() => deleteMenuItem(item.id)}
                    className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 transition"
                    title="Delete Dish"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right 5 Cols: Live Coupon Code Generator */}
      <div className="lg:col-span-5 glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
        <h2 className="font-serif text-xl sm:text-2xl text-champagne flex items-center gap-2">
          <Tag className="w-5 h-5 text-gold" />
          Live Coupon &amp; Discount Creator
        </h2>
        <p className="text-xs text-slate-400">
          Create or pause any promo code here—guests can apply it immediately on <strong>/customer</strong>.
        </p>

        <form onSubmit={handleCreateCoupon} className="space-y-2.5">
          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              required
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
              placeholder="CODE (ROYAL20)"
              className="rounded-xl bg-obsidian border border-gold/30 px-2.5 py-2 text-xs text-white uppercase"
            />
            <select
              value={newType}
              onChange={(e) =>
                setNewType(e.target.value as "percent" | "flat")
              }
              className="rounded-xl bg-obsidian border border-gold/30 px-2 py-2 text-xs text-white"
            >
              <option value="percent">% Off</option>
              <option value="flat">Flat ₹ Off</option>
            </select>
            <input
              type="number"
              min={1}
              value={newVal}
              onChange={(e) => setNewVal(Number(e.target.value))}
              placeholder="Value"
              className="rounded-xl bg-obsidian border border-gold/30 px-2.5 py-2 text-xs text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min={0}
              value={newMin}
              onChange={(e) => setNewMin(Number(e.target.value))}
              placeholder="Min Order ₹"
              className="rounded-xl bg-obsidian border border-gold/30 px-2.5 py-2 text-xs text-white"
            />
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Offer label"
              className="rounded-xl bg-obsidian border border-gold/30 px-2.5 py-2 text-xs text-white"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-gold-gradient text-obsidian font-semibold text-xs flex items-center justify-center gap-1.5 shadow-gold-glow"
          >
            <Plus className="w-4 h-4" /> Launch Live Coupon
          </button>
        </form>

        <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
          {state.coupons.map((cp) => (
            <div
              key={cp.id}
              className="rounded-xl bg-obsidian/80 border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
            >
              <div>
                <div className="font-mono font-bold text-champagne">
                  {cp.code} •{" "}
                  <span className="text-gold">
                    {cp.type === "percent"
                      ? `${cp.value}% OFF`
                      : `₹${cp.value} OFF`}
                  </span>
                </div>
                <div className="text-[10px] text-slate-400">
                  Min {formatINR(cp.minOrder)} • {cp.description}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleCoupon(cp.id)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${
                    cp.active
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "bg-slate-700 text-slate-300"
                  }`}
                >
                  {cp.active ? "ACTIVE" : "PAUSED"}
                </button>
                <button
                  type="button"
                  onClick={() => deleteCoupon(cp.id)}
                  className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300"
                  aria-label="Delete coupon"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
