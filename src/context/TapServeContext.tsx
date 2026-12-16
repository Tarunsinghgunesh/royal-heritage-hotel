"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { createTapServeSeedState } from "@/data/tapserveSeed";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabaseClient";
import { stopVoiceAlert, unlockBrowserAudio } from "@/utils/tapServeAudio";
import {
  CouponCode,
  DirectRoomBooking,
  GuestProfile,
  HotelSettings,
  OrderCartItem,
  PaymentChannel,
  TapServeBrand,
  TapServeEvent,
  TapServeMenuItem,
  TapServeOrder,
  TapServeState,
} from "@/types/tapserve";

const STORAGE_KEY = "grand_barso_tapserve_v1";
const CHANNEL_NAME = "grand_barso_tapserve_sync";

type EventListener = (event: TapServeEvent) => void;

interface InvoiceEmailResult {
  ok: boolean;
  mode?: string;
  toEmail?: string;
  message?: string;
  error?: string;
}

interface TapServeContextValue {
  state: TapServeState;
  hydrated: boolean;
  syncMode: "supabase-realtime" | "local-sync";
  lastSyncedAt: number;
  soundEnabled: boolean;
  setSoundEnabled: (v: boolean) => void;
  alertsArmed: boolean;
  pushPermission: string;
  armPushAndVoice: () => Promise<string>;
  disarmPushAndVoice: () => void;
  subscribeEvents: (fn: EventListener) => () => void;
  updateBrand: (brand: TapServeBrand) => void;
  updateHotelSettings: (settings: HotelSettings) => void;
  resetDemo: () => Promise<void>;
  findGuestByContact: (mobileOrEmail: string) => GuestProfile | null;
  placeOrder: (payload: {
    sourceType: "table" | "room";
    sourceCode: string;
    guestName: string;
    guestMobile: string;
    guestEmail: string;
    items: OrderCartItem[];
    couponCode?: string;
    specialNotes?: string;
    paymentChannel: PaymentChannel;
    payNow?: boolean;
  }) => { orderId: string; totalAmount: number; orderObj: TapServeOrder };
  approveOrderToKitchen: (orderId: string) => void;
  startPreparingOrder: (orderId: string) => void;
  markOrderReady: (orderId: string) => void;
  markOrderServed: (orderId: string) => void;
  payOrder: (orderId: string, channel: PaymentChannel) => void;
  sendInvoiceEmail: (order: TapServeOrder) => Promise<InvoiceEmailResult>;
  createBooking: (
    payload: Omit<DirectRoomBooking, "id" | "status" | "createdAt">
  ) => DirectRoomBooking;
  approveBooking: (bookingId: string) => void;
  addCoupon: (coupon: Omit<CouponCode, "id">) => void;
  toggleCoupon: (couponId: string) => void;
  deleteCoupon: (couponId: string) => void;
  toggleMenuAvailability: (menuId: string) => void;
  updateMenuPrice: (menuId: string, newPrice: number) => void;
  updateMenuOffer: (menuId: string, offerPercent: number) => void;
  addMenuItem: (item: Omit<TapServeMenuItem, "id">) => void;
  deleteMenuItem: (menuId: string) => void;
  toggleFormula105: () => void;
  boostGoogleReview: () => void;
  guestCart: Record<string, number>;
  addToGuestCart: (menuItemId: string, delta?: number) => void;
  setGuestCartQty: (menuItemId: string, qty: number) => void;
  clearGuestCart: () => void;
}

const TapServeContext = createContext<TapServeContextValue | null>(null);

function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  return digits.slice(-10);
}

// Snake_case <-> camelCase mappers for Supabase Postgres rows
function mapMenuFromDb(row: Record<string, unknown>): TapServeMenuItem {
  return {
    id: String(row.id),
    name: String(row.name),
    category: row.category as TapServeMenuItem["category"],
    description: String(row.description || ""),
    price: Number(row.price || 0),
    offerPercent: Number(row.offer_percent || 0),
    isVeg: Boolean(row.is_veg),
    isChefSpecial: Boolean(row.is_chef_special),
    available: row.available !== false,
    prepTimeMins: Number(row.prep_time_mins || 15),
    image: String(row.image || ""),
    aiTag: row.ai_tag ? String(row.ai_tag) : undefined,
  };
}

function mapGuestFromDb(row: Record<string, unknown>): GuestProfile {
  return {
    id: String(row.id),
    name: String(row.name),
    mobile: String(row.mobile),
    email: String(row.email),
    tier: (row.tier as GuestProfile["tier"]) || "Silver",
    points: Number(row.points || 0),
    visitCount: Number(row.visit_count || 1),
    favoriteDishes: Array.isArray(row.favorite_dishes)
      ? (row.favorite_dishes as string[])
      : [],
    lastVisit: String(row.last_visit || "Recent"),
    totalSpent: Number(row.total_spent || 0),
  };
}

function mapCouponFromDb(row: Record<string, unknown>): CouponCode {
  return {
    id: String(row.id),
    code: String(row.code),
    type: (row.type as CouponCode["type"]) || "percent",
    value: Number(row.value || 0),
    minOrder: Number(row.min_order || 0),
    active: Boolean(row.active),
    description: String(row.description || ""),
  };
}

function mapOrderFromDb(row: Record<string, unknown>): TapServeOrder {
  return {
    id: String(row.id),
    sourceType: row.source_type as TapServeOrder["sourceType"],
    sourceCode: String(row.source_code),
    sourceLabel: String(row.source_label),
    guestName: String(row.guest_name),
    guestMobile: String(row.guest_mobile),
    guestEmail: String(row.guest_email || ""),
    items: Array.isArray(row.items) ? (row.items as OrderCartItem[]) : [],
    subtotal: Number(row.subtotal || 0),
    discountAmount: Number(row.discount_amount || 0),
    couponApplied: row.coupon_applied ? String(row.coupon_applied) : undefined,
    gstAmount: Number(row.gst_amount || 0),
    totalAmount: Number(row.total_amount || 0),
    specialNotes: row.special_notes ? String(row.special_notes) : undefined,
    stage: (row.stage as TapServeOrder["stage"]) || "placed",
    paymentStatus: (row.payment_status as TapServeOrder["paymentStatus"]) || "pending",
    paymentChannel: (row.payment_channel as TapServeOrder["paymentChannel"]) || "upi",
    createdAt: String(row.created_at || new Date().toISOString()),
    acceptedAt: row.accepted_at ? String(row.accepted_at) : undefined,
    preparingAt: row.preparing_at ? String(row.preparing_at) : undefined,
    readyAt: row.ready_at ? String(row.ready_at) : undefined,
    servedAt: row.served_at ? String(row.served_at) : undefined,
  };
}

function mapBookingFromDb(row: Record<string, unknown>): DirectRoomBooking {
  return {
    id: String(row.id),
    guestName: String(row.guest_name),
    guestMobile: String(row.guest_mobile),
    guestEmail: String(row.guest_email || ""),
    roomType: row.room_type as DirectRoomBooking["roomType"],
    roomCode: String(row.room_code),
    checkInDate: String(row.check_in_date),
    checkOutDate: String(row.check_out_date),
    guests: Number(row.guests || 2),
    estimatedAmount: Number(row.estimated_amount || 0),
    notes: row.notes ? String(row.notes) : undefined,
    status: (row.status as DirectRoomBooking["status"]) || "pending",
    createdAt: String(row.created_at || new Date().toISOString()),
  };
}

function mapHotelSettingsFromDb(row: Record<string, unknown>): HotelSettings {
  return {
    id: String(row.id || "default"),
    hotelName: String(row.hotel_name || "The Grand Barso"),
    tagline: String(
      row.tagline || "A Luxury Heritage Sanctuary & TapServe Smart Dining"
    ),
    address: String(
      row.address || "NH-21, Agra-Jaipur Road, Bharatpur, Rajasthan"
    ),
    phone: String(row.phone || "+91 90793 68240"),
    email: String(row.email || "concierge@thegrandbarso.com"),
    googleRating: String(row.google_rating ?? "4.4"),
    reviewCount: Number(row.review_count ?? 955),
    roomsCount: String(row.rooms_count ?? "32+"),
    lawnCapacity: String(row.lawn_capacity || "650 Seating / 1000 Floating"),
    upiId: String(row.upi_id || "thegrandbarso@upi"),
    primaryColor: String(row.primary_color || "#C6A65A"),
    logoUrl: row.logo_url ? String(row.logo_url) : "",
    heroImageUrl: String(row.hero_image_url || "/images/palace-hero.jpg"),
  };
}

function toDbHotelSettings(s: HotelSettings) {
  return {
    id: s.id || "default",
    hotel_name: s.hotelName,
    tagline: s.tagline,
    address: s.address,
    phone: s.phone,
    email: s.email,
    google_rating: s.googleRating,
    review_count: s.reviewCount,
    rooms_count: s.roomsCount,
    lawn_capacity: s.lawnCapacity,
    upi_id: s.upiId,
    primary_color: s.primaryColor,
    logo_url: s.logoUrl || null,
    hero_image_url: s.heroImageUrl,
    updated_at: new Date().toISOString(),
  };
}

export function TapServeProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<TapServeState>(() =>
    createTapServeSeedState()
  );
  const [hydrated, setHydrated] = useState(false);
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(true);
  const [alertsArmed, setAlertsArmed] = useState<boolean>(false);
  const [pushPermission, setPushPermission] = useState<string>("default");
  const [lastSyncedAt, setLastSyncedAt] = useState<number>(() => Date.now());
  const [guestCart, setGuestCart] = useState<Record<string, number>>({});

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("tapserve_guest_cart");
      if (savedCart) {
        const parsed = JSON.parse(savedCart) as Record<string, number>;
        if (parsed && typeof parsed === "object") {
          setGuestCart(parsed);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const persistGuestCart = useCallback((next: Record<string, number>) => {
    try {
      localStorage.setItem("tapserve_guest_cart", JSON.stringify(next));
    } catch {
      // ignore
    }
  }, []);

  const addToGuestCart = useCallback(
    (menuItemId: string, delta = 1) => {
      setGuestCart((prev) => {
        const nextQty = Math.max(0, (prev[menuItemId] || 0) + delta);
        const next = { ...prev };
        if (nextQty === 0) delete next[menuItemId];
        else next[menuItemId] = nextQty;
        persistGuestCart(next);
        return next;
      });
    },
    [persistGuestCart]
  );

  const setGuestCartQty = useCallback(
    (menuItemId: string, qty: number) => {
      setGuestCart((prev) => {
        const next = { ...prev };
        if (qty <= 0) delete next[menuItemId];
        else next[menuItemId] = Math.round(qty);
        persistGuestCart(next);
        return next;
      });
    },
    [persistGuestCart]
  );

  const clearGuestCart = useCallback(() => {
    setGuestCart({});
    persistGuestCart({});
  }, [persistGuestCart]);

  // Restore persistent sound & push alert state from localStorage so it NEVER turns off on its own
  useEffect(() => {
    try {
      const savedSound = localStorage.getItem("tapserve_sound_enabled");
      if (savedSound === "false") {
        setSoundEnabledState(false);
      } else {
        setSoundEnabledState(true);
      }
      const savedArmed = localStorage.getItem("tapserve_alerts_armed");
      if (savedArmed === "true") {
        setAlertsArmed(true);
      }
      if (typeof window !== "undefined" && "Notification" in window) {
        setPushPermission(Notification.permission);
      }
    } catch {
      // ignore storage errors
    }

    // Re-resume Web Audio silently on first user interaction whenever armed
    const resumeAudioOnGesture = () => {
      if (localStorage.getItem("tapserve_alerts_armed") === "true") {
        import("@/utils/tapServeAudio").then(({ unlockBrowserAudio }) =>
          unlockBrowserAudio()
        );
      }
    };
    window.addEventListener("pointerdown", resumeAudioOnGesture, { once: true });
    return () => {
      window.removeEventListener("pointerdown", resumeAudioOnGesture);
    };
  }, []);

  const setSoundEnabled = useCallback((v: boolean) => {
    setSoundEnabledState(v);
    try {
      localStorage.setItem("tapserve_sound_enabled", String(v));
      if (!v) {
        setAlertsArmed(false);
        localStorage.setItem("tapserve_alerts_armed", "false");
      }
    } catch {
      // ignore
    }
  }, []);

  const armPushAndVoice = useCallback(async () => {
    const { unlockBrowserAudio, requestPushPermission } = await import(
      "@/utils/tapServeAudio"
    );
    unlockBrowserAudio();
    const perm = await requestPushPermission();
    setPushPermission(perm);
    setSoundEnabledState(true);
    setAlertsArmed(true);
    try {
      localStorage.setItem("tapserve_sound_enabled", "true");
      localStorage.setItem("tapserve_alerts_armed", "true");
    } catch {
      // ignore
    }
    return perm;
  }, []);

  const disarmPushAndVoice = useCallback(() => {
    setSoundEnabledState(false);
    setAlertsArmed(false);
    try {
      localStorage.setItem("tapserve_sound_enabled", "false");
      localStorage.setItem("tapserve_alerts_armed", "false");
    } catch {
      // ignore
    }
  }, []);

  const syncMode: "supabase-realtime" | "local-sync" = isSupabaseConfigured
    ? "supabase-realtime"
    : "local-sync";

  const channelRef = useRef<BroadcastChannel | null>(null);
  const listenersRef = useRef<Set<EventListener>>(new Set());
  const prevOrdersRef = useRef<Map<string, TapServeOrder["stage"]>>(new Map());
  const prevBookingIdsRef = useRef<Set<string>>(new Set());

  const emitEvent = useCallback((evt: TapServeEvent) => {
    listenersRef.current.forEach((fn) => {
      try {
        fn(evt);
      } catch {
        // ignore listener errors
      }
    });
    try {
      channelRef.current?.postMessage(evt);
    } catch {
      // ignore channel errors
    }
  }, []);

  const subscribeEvents = useCallback((fn: EventListener) => {
    listenersRef.current.add(fn);
    return () => {
      listenersRef.current.delete(fn);
    };
  }, []);

  const persistState = useCallback((next: TapServeState) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }, []);

  // Push seed rows into Supabase if empty
  const seedSupabaseTables = useCallback(async (seed: TapServeState) => {
    const sb = getSupabaseClient();
    if (!sb) return;
    try {
      await sb.from("menu_items").upsert(
        seed.menu.map((m) => ({
          id: m.id,
          name: m.name,
          category: m.category,
          description: m.description,
          price: m.price,
          is_veg: m.isVeg,
          is_chef_special: Boolean(m.isChefSpecial),
          available: m.available,
          prep_time_mins: m.prepTimeMins,
          image: m.image,
          ai_tag: m.aiTag || null,
        }))
      );
      await sb.from("guests").upsert(
        seed.guests.map((g) => ({
          id: g.id,
          name: g.name,
          mobile: g.mobile,
          email: g.email,
          tier: g.tier,
          points: g.points,
          visit_count: g.visitCount,
          favorite_dishes: g.favoriteDishes,
          last_visit: g.lastVisit,
          total_spent: g.totalSpent,
        }))
      );
      await sb.from("coupons").upsert(
        seed.coupons.map((c) => ({
          id: c.id,
          code: c.code,
          type: c.type,
          value: c.value,
          min_order: c.minOrder,
          active: c.active,
          description: c.description,
        }))
      );
      await sb.from("orders").upsert(
        seed.orders.map((o) => ({
          id: o.id,
          source_type: o.sourceType,
          source_code: o.sourceCode,
          source_label: o.sourceLabel,
          guest_name: o.guestName,
          guest_mobile: o.guestMobile,
          guest_email: o.guestEmail,
          items: o.items,
          subtotal: o.subtotal,
          discount_amount: o.discountAmount,
          coupon_applied: o.couponApplied || null,
          gst_amount: o.gstAmount,
          total_amount: o.totalAmount,
          special_notes: o.specialNotes || null,
          stage: o.stage,
          payment_status: o.paymentStatus,
          payment_channel: o.paymentChannel,
          created_at: o.createdAt,
          accepted_at: o.acceptedAt || null,
          preparing_at: o.preparingAt || null,
          ready_at: o.readyAt || null,
          served_at: o.servedAt || null,
        }))
      );
      await sb.from("room_bookings").upsert(
        seed.bookings.map((b) => ({
          id: b.id,
          guest_name: b.guestName,
          guest_mobile: b.guestMobile,
          guest_email: b.guestEmail,
          room_type: b.roomType,
          room_code: b.roomCode,
          check_in_date: b.checkInDate,
          check_out_date: b.checkOutDate,
          guests: b.guests,
          estimated_amount: b.estimatedAmount,
          notes: b.notes || null,
          status: b.status,
          created_at: b.createdAt,
        }))
      );
      if (seed.hotelSettings) {
        await sb.from("hotel_settings").upsert(toDbHotelSettings(seed.hotelSettings));
      }
    } catch {
      // ignore Supabase seeding errors if tables not yet created
    }
  }, []);

  // Fetch all 5 Supabase tables & emit cross-device events for new changes
  const fetchFromSupabase = useCallback(async () => {
    const sb = getSupabaseClient();
    if (!sb) return;
    try {
      const [mRes, gRes, cRes, oRes, bRes, hRes] = await Promise.all([
        sb.from("menu_items").select("*"),
        sb.from("guests").select("*"),
        sb.from("coupons").select("*"),
        sb.from("orders").select("*").order("created_at", { ascending: false }),
        sb
          .from("room_bookings")
          .select("*")
          .order("created_at", { ascending: false }),
        sb.from("hotel_settings").select("*").eq("id", "default").maybeSingle(),
      ]);

      if (oRes.error || mRes.error) return;

      // Seed once if Supabase tables are completely empty
      if (
        (mRes.data?.length || 0) === 0 &&
        (oRes.data?.length || 0) === 0
      ) {
        const seed = createTapServeSeedState();
        await seedSupabaseTables(seed);
        return;
      }

      const nextOrders = (oRes.data || []).map(mapOrderFromDb);
      const nextBookings = (bRes.data || []).map(mapBookingFromDb);

      // Detect newly arrived orders or stage changes from other devices
      if (prevOrdersRef.current.size > 0) {
        for (const o of nextOrders) {
          const prevStage = prevOrdersRef.current.get(o.id);
          if (!prevStage && o.stage === "placed") {
            const count = o.items.reduce((s, i) => s + i.qty, 0);
            emitEvent({
              type: "NEW_ORDER",
              orderId: o.id,
              sourceLabel: o.sourceLabel,
              itemCount: count,
              message: `New order received from ${o.sourceLabel}`,
              timestamp: Date.now(),
            });
          } else if (prevStage && prevStage !== o.stage) {
            const count = o.items.reduce((s, i) => s + i.qty, 0);
            emitEvent({
              type: "ORDER_STAGE_CHANGED",
              orderId: o.id,
              stage: o.stage,
              sourceLabel: o.sourceLabel,
              itemCount: count,
              message:
                o.stage === "accepted"
                  ? `Order forwarded for ${o.sourceLabel}: ${count} items`
                  : o.stage === "ready"
                  ? `Order for ${o.sourceLabel} is ready to serve!`
                  : undefined,
              timestamp: Date.now(),
            });
          }
        }
        for (const b of nextBookings) {
          if (!prevBookingIdsRef.current.has(b.id) && b.status === "pending") {
            emitEvent({
              type: "NEW_BOOKING",
              sourceLabel: b.roomType,
              message: "New room booking request",
              timestamp: Date.now(),
            });
          }
        }
      }

      prevOrdersRef.current = new Map(nextOrders.map((o) => [o.id, o.stage]));
      prevBookingIdsRef.current = new Set(nextBookings.map((b) => b.id));

      setState((prev) => {
        const nextHotelSettings = hRes?.data
          ? mapHotelSettingsFromDb(hRes.data as Record<string, unknown>)
          : prev.hotelSettings;
        const merged: TapServeState = {
          ...prev,
          hotelSettings: nextHotelSettings,
          brand: nextHotelSettings
            ? {
                hotelName: nextHotelSettings.hotelName,
                city: nextHotelSettings.address,
                tagline: nextHotelSettings.tagline,
                whatsappNumber: nextHotelSettings.phone,
              }
            : prev.brand,
          menu: mRes.data?.length
            ? mRes.data.map(mapMenuFromDb)
            : prev.menu,
          guests: gRes.data?.length
            ? gRes.data.map(mapGuestFromDb)
            : prev.guests,
          coupons: cRes.data?.length
            ? cRes.data.map(mapCouponFromDb)
            : prev.coupons,
          orders: nextOrders,
          bookings: nextBookings,
        };
        persistState(merged);
        return merged;
      });
      setLastSyncedAt(Date.now());
    } catch {
      // ignore transient network errors
    }
  }, [emitEvent, persistState, seedSupabaseTables]);

  // Initial load + BroadcastChannel + Supabase Realtime + 3s polling fallback
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as TapServeState;
        if (parsed && parsed.menu && parsed.orders && parsed.coupons) {
          const fallbackSeed = createTapServeSeedState();
          const hydratedState: TapServeState = {
            ...fallbackSeed,
            ...parsed,
            hotelSettings: parsed.hotelSettings || fallbackSeed.hotelSettings,
          };
          setState(hydratedState);
          prevOrdersRef.current = new Map(
            hydratedState.orders.map((o) => [o.id, o.stage])
          );
          prevBookingIdsRef.current = new Set(
            hydratedState.bookings.map((b) => b.id)
          );
        }
      } else {
        const seed = createTapServeSeedState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
        prevOrdersRef.current = new Map(
          seed.orders.map((o) => [o.id, o.stage])
        );
        prevBookingIdsRef.current = new Set(seed.bookings.map((b) => b.id));
      }
    } catch {
      // ignore
    }
    setHydrated(true);

    if (typeof BroadcastChannel !== "undefined") {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      channelRef.current = ch;
      ch.onmessage = (e: MessageEvent<TapServeEvent>) => {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw) as TapServeState;
            if (parsed && parsed.menu && parsed.orders) {
              setState(parsed);
              setLastSyncedAt(Date.now());
            }
          }
        } catch {
          // ignore
        }
        if (e.data) {
          listenersRef.current.forEach((fn) => {
            try {
              fn(e.data);
            } catch {
              // ignore
            }
          });
        }
      };
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as TapServeState;
          if (parsed && parsed.menu && parsed.orders) {
            setState(parsed);
            setLastSyncedAt(Date.now());
          }
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener("storage", onStorage);

    // Supabase Realtime + 3-second polling fallback
    let pollTimer: ReturnType<typeof setInterval> | null = null;
    const sb = getSupabaseClient();
    const sbChannel = sb
      ? sb
          .channel("tapserve_cloud_realtime")
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "orders" },
            () => fetchFromSupabase()
          )
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "coupons" },
            () => fetchFromSupabase()
          )
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "guests" },
            () => fetchFromSupabase()
          )
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "menu_items" },
            () => fetchFromSupabase()
          )
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "room_bookings" },
            () => fetchFromSupabase()
          )
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "hotel_settings" },
            () => fetchFromSupabase()
          )
          .subscribe()
      : null;

    if (sb) {
      fetchFromSupabase();
      pollTimer = setInterval(() => {
        fetchFromSupabase();
      }, 3000);
    }

    const onUnlock = () => unlockBrowserAudio();
    window.addEventListener("pointerdown", onUnlock, { once: true });
    window.addEventListener("keydown", onUnlock, { once: true });

    return () => {
      window.removeEventListener("pointerdown", onUnlock);
      window.removeEventListener("keydown", onUnlock);
      window.removeEventListener("storage", onStorage);
      channelRef.current?.close();
      channelRef.current = null;
      if (pollTimer) clearInterval(pollTimer);
      if (sb && sbChannel) {
        sb.removeChannel(sbChannel);
      }
    };
  }, [fetchFromSupabase]);

  const commitAndBroadcast = useCallback(
    (updater: (prev: TapServeState) => TapServeState, evt?: TapServeEvent) => {
      setState((prev) => {
        const next = updater(prev);
        persistState(next);
        prevOrdersRef.current = new Map(
          next.orders.map((o) => [o.id, o.stage])
        );
        prevBookingIdsRef.current = new Set(next.bookings.map((b) => b.id));
        return next;
      });
      setLastSyncedAt(Date.now());
      if (evt) {
        setTimeout(() => emitEvent(evt), 30);
      } else {
        setTimeout(
          () => emitEvent({ type: "STATE_SYNC", timestamp: Date.now() }),
          30
        );
      }
    },
    [persistState, emitEvent]
  );

  const updateHotelSettings = useCallback(
    (settings: HotelSettings) => {
      const normalized: HotelSettings = {
        ...settings,
        id: settings.id || "default",
      };
      commitAndBroadcast((prev) => ({
        ...prev,
        hotelSettings: normalized,
        brand: {
          hotelName: normalized.hotelName,
          city: normalized.address,
          tagline: normalized.tagline,
          whatsappNumber: normalized.phone,
        },
      }));
      const sb = getSupabaseClient();
      if (sb) {
        sb.from("hotel_settings")
          .upsert(toDbHotelSettings(normalized))
          .then(() => {});
      }
    },
    [commitAndBroadcast]
  );

  const updateBrand = (brand: TapServeBrand) => {
    updateHotelSettings({
      ...state.hotelSettings,
      hotelName: brand.hotelName,
      address: brand.city,
      tagline: brand.tagline,
      phone: brand.whatsappNumber,
    });
  };

  const resetDemo = async () => {
    const fresh = createTapServeSeedState();
    persistState(fresh);
    setState(fresh);
    setLastSyncedAt(Date.now());
    const sb = getSupabaseClient();
    if (sb) {
      try {
        await sb.from("orders").delete().neq("id", "__none__");
        await sb.from("room_bookings").delete().neq("id", "__none__");
        await sb.from("coupons").delete().neq("id", "__none__");
        await seedSupabaseTables(fresh);
      } catch {
        // ignore
      }
    }
    emitEvent({ type: "STATE_SYNC", timestamp: Date.now() });
  };

  const findGuestByContact = useCallback(
    (mobileOrEmail: string): GuestProfile | null => {
      const trimmed = mobileOrEmail.trim();
      if (!trimmed) return null;
      const phoneDigits = normalizePhone(trimmed);
      const emailLower = trimmed.toLowerCase();

      return (
        state.guests.find((g) => {
          const gPhone = normalizePhone(g.mobile);
          if (phoneDigits.length >= 8 && gPhone && gPhone === phoneDigits) {
            return true;
          }
          if (trimmed.includes("@") && g.email.toLowerCase() === emailLower) {
            return true;
          }
          return false;
        }) || null
      );
    },
    [state.guests]
  );

  const sendInvoiceEmail = useCallback(
    async (order: TapServeOrder): Promise<InvoiceEmailResult> => {
      try {
        const res = await fetch("/api/send-invoice", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            order,
            hotelName: state.hotelSettings.hotelName,
            city: state.hotelSettings.address,
            phone: state.hotelSettings.phone,
            email: state.hotelSettings.email,
          }),
        });
        return (await res.json()) as InvoiceEmailResult;
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : "Network error",
        };
      }
    },
    [
      state.hotelSettings.hotelName,
      state.hotelSettings.address,
      state.hotelSettings.phone,
      state.hotelSettings.email,
    ]
  );

  const placeOrder: TapServeContextValue["placeOrder"] = (payload) => {
    const orderId = `TS-${Math.floor(910 + Math.random() * 8900)}`;
    const sourceLabel =
      payload.sourceType === "table"
        ? `Table ${payload.sourceCode.replace(/^T/i, "")}`
        : `Room ${payload.sourceCode.replace(/^R/i, "")}`;

    const subtotal = payload.items.reduce(
      (s, i) => s + i.unitPrice * i.qty,
      0
    );

    const matchedCoupon = payload.couponCode
      ? state.coupons.find(
          (c) =>
            c.active &&
            c.code.toUpperCase() === payload.couponCode!.trim().toUpperCase() &&
            subtotal >= c.minOrder
        )
      : undefined;

    let discountAmount = 0;
    if (matchedCoupon) {
      discountAmount =
        matchedCoupon.type === "percent"
          ? Math.round((subtotal * matchedCoupon.value) / 100)
          : Math.min(subtotal, matchedCoupon.value);
    }

    const netBeforeTax = Math.max(0, subtotal - discountAmount);
    const gstAmount = Math.round(netBeforeTax * 0.05);
    const totalAmount = netBeforeTax + gstAmount;
    const itemCount = payload.items.reduce((s, i) => s + i.qty, 0);

    const newOrder: TapServeOrder = {
      id: orderId,
      sourceType: payload.sourceType,
      sourceCode: payload.sourceCode,
      sourceLabel,
      guestName: payload.guestName,
      guestMobile: payload.guestMobile,
      guestEmail: payload.guestEmail,
      items: payload.items,
      subtotal,
      discountAmount,
      couponApplied: matchedCoupon?.code,
      gstAmount,
      totalAmount,
      specialNotes: payload.specialNotes,
      stage: "placed",
      paymentStatus: payload.payNow ? "paid" : "pending",
      paymentChannel: payload.paymentChannel,
      createdAt: new Date().toISOString(),
    };

    const phoneNorm = normalizePhone(payload.guestMobile);
    const emailNorm = payload.guestEmail.trim().toLowerCase();
    const existingGuest = state.guests.find(
      (g) =>
        (phoneNorm.length >= 8 && normalizePhone(g.mobile) === phoneNorm) ||
        (emailNorm && g.email.toLowerCase() === emailNorm)
    );
    const dishNames = payload.items.map((i) => i.name);
    const earnedPoints = Math.max(25, Math.round(totalAmount / 20));

    let upsertedGuest: GuestProfile;
    if (existingGuest) {
      const newPoints = existingGuest.points + earnedPoints;
      const newTier: GuestProfile["tier"] =
        newPoints >= 2500
          ? "Platinum"
          : newPoints >= 1000
          ? "Gold"
          : "Silver";
      upsertedGuest = {
        ...existingGuest,
        name: payload.guestName || existingGuest.name,
        points: newPoints,
        tier: newTier,
        visitCount: existingGuest.visitCount + 1,
        totalSpent: existingGuest.totalSpent + totalAmount,
        lastVisit: "Just now",
        favoriteDishes: Array.from(
          new Set([...dishNames, ...existingGuest.favoriteDishes])
        ).slice(0, 4),
      };
    } else {
      upsertedGuest = {
        id: `g-${Date.now()}`,
        name: payload.guestName || "Guest",
        mobile: payload.guestMobile,
        email: payload.guestEmail,
        tier: "Silver",
        points: earnedPoints + 100,
        visitCount: 1,
        favoriteDishes: dishNames.slice(0, 3),
        lastVisit: "Just now",
        totalSpent: totalAmount,
      };
    }

    commitAndBroadcast(
      (prev) => ({
        ...prev,
        orders: [newOrder, ...prev.orders],
        guests: existingGuest
          ? prev.guests.map((g) =>
              g.id === upsertedGuest.id ? upsertedGuest : g
            )
          : [upsertedGuest, ...prev.guests],
      }),
      {
        type: "NEW_ORDER",
        orderId,
        sourceLabel,
        itemCount,
        message: `New order received from ${sourceLabel}`,
        timestamp: Date.now(),
      }
    );

    const sb = getSupabaseClient();
    if (sb) {
      sb.from("orders")
        .upsert({
          id: newOrder.id,
          source_type: newOrder.sourceType,
          source_code: newOrder.sourceCode,
          source_label: newOrder.sourceLabel,
          guest_name: newOrder.guestName,
          guest_mobile: newOrder.guestMobile,
          guest_email: newOrder.guestEmail,
          items: newOrder.items,
          subtotal: newOrder.subtotal,
          discount_amount: newOrder.discountAmount,
          coupon_applied: newOrder.couponApplied || null,
          gst_amount: newOrder.gstAmount,
          total_amount: newOrder.totalAmount,
          special_notes: newOrder.specialNotes || null,
          stage: newOrder.stage,
          payment_status: newOrder.paymentStatus,
          payment_channel: newOrder.paymentChannel,
          created_at: newOrder.createdAt,
        })
        .then(() => {});
      sb.from("guests")
        .upsert({
          id: upsertedGuest.id,
          name: upsertedGuest.name,
          mobile: upsertedGuest.mobile,
          email: upsertedGuest.email,
          tier: upsertedGuest.tier,
          points: upsertedGuest.points,
          visit_count: upsertedGuest.visitCount,
          favorite_dishes: upsertedGuest.favoriteDishes,
          last_visit: upsertedGuest.lastVisit,
          total_spent: upsertedGuest.totalSpent,
        })
        .then(() => {});
    }

    return { orderId, totalAmount, orderObj: newOrder };
  };

  const approveOrderToKitchen = (orderId: string) => {
    stopVoiceAlert();
    const target = state.orders.find((o) => o.id === orderId);
    const count = target
      ? target.items.reduce((s, i) => s + i.qty, 0)
      : 1;
    const nowIso = new Date().toISOString();

    commitAndBroadcast(
      (prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId ? { ...o, stage: "accepted", acceptedAt: nowIso } : o
        ),
      }),
      {
        type: "ORDER_STAGE_CHANGED",
        orderId,
        stage: "accepted",
        sourceLabel: target?.sourceLabel || "Guest",
        itemCount: count,
        message: `Order forwarded for ${target?.sourceLabel || "Guest"}: ${count} items`,
        timestamp: Date.now(),
      }
    );

    const sb = getSupabaseClient();
    if (sb) {
      sb.from("orders")
        .update({ stage: "accepted", accepted_at: nowIso })
        .eq("id", orderId)
        .then(() => {});
    }
  };

  const startPreparingOrder = (orderId: string) => {
    const target = state.orders.find((o) => o.id === orderId);
    const nowIso = new Date().toISOString();
    commitAndBroadcast(
      (prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? { ...o, stage: "preparing", preparingAt: nowIso }
            : o
        ),
      }),
      {
        type: "ORDER_STAGE_CHANGED",
        orderId,
        stage: "preparing",
        sourceLabel: target?.sourceLabel,
        timestamp: Date.now(),
      }
    );

    const sb = getSupabaseClient();
    if (sb) {
      sb.from("orders")
        .update({ stage: "preparing", preparing_at: nowIso })
        .eq("id", orderId)
        .then(() => {});
    }
  };

  const markOrderReady = (orderId: string) => {
    const target = state.orders.find((o) => o.id === orderId);
    const nowIso = new Date().toISOString();
    commitAndBroadcast(
      (prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId ? { ...o, stage: "ready", readyAt: nowIso } : o
        ),
      }),
      {
        type: "ORDER_STAGE_CHANGED",
        orderId,
        stage: "ready",
        sourceLabel: target?.sourceLabel || "Guest",
        message: `${target?.sourceLabel || "Guest"} order is ready to serve!`,
        timestamp: Date.now(),
      }
    );

    const sb = getSupabaseClient();
    if (sb) {
      sb.from("orders")
        .update({ stage: "ready", ready_at: nowIso })
        .eq("id", orderId)
        .then(() => {});
    }
  };

  const markOrderServed = (orderId: string) => {
    const target = state.orders.find((o) => o.id === orderId);
    const nowIso = new Date().toISOString();
    commitAndBroadcast(
      (prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId ? { ...o, stage: "served", servedAt: nowIso } : o
        ),
      }),
      {
        type: "ORDER_STAGE_CHANGED",
        orderId,
        stage: "served",
        sourceLabel: target?.sourceLabel,
        timestamp: Date.now(),
      }
    );

    const sb = getSupabaseClient();
    if (sb) {
      sb.from("orders")
        .update({ stage: "served", served_at: nowIso })
        .eq("id", orderId)
        .then(() => {});
    }
  };

  const payOrder = (orderId: string, channel: PaymentChannel) => {
    commitAndBroadcast(
      (prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? { ...o, paymentStatus: "paid", paymentChannel: channel }
            : o
        ),
      }),
      {
        type: "ORDER_PAID",
        orderId,
        timestamp: Date.now(),
      }
    );

    const sb = getSupabaseClient();
    if (sb) {
      sb.from("orders")
        .update({ payment_status: "paid", payment_channel: channel })
        .eq("id", orderId)
        .then(() => {});
    }
  };

  const createBooking: TapServeContextValue["createBooking"] = (payload) => {
    const newBooking: DirectRoomBooking = {
      ...payload,
      id: `BK-${Math.floor(510 + Math.random() * 890)}`,
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    commitAndBroadcast(
      (prev) => ({
        ...prev,
        bookings: [newBooking, ...prev.bookings],
      }),
      {
        type: "NEW_BOOKING",
        sourceLabel: payload.roomType,
        message: "New room booking request",
        timestamp: Date.now(),
      }
    );

    const sb = getSupabaseClient();
    if (sb) {
      sb.from("room_bookings")
        .upsert({
          id: newBooking.id,
          guest_name: newBooking.guestName,
          guest_mobile: newBooking.guestMobile,
          guest_email: newBooking.guestEmail,
          room_type: newBooking.roomType,
          room_code: newBooking.roomCode,
          check_in_date: newBooking.checkInDate,
          check_out_date: newBooking.checkOutDate,
          guests: newBooking.guests,
          estimated_amount: newBooking.estimatedAmount,
          notes: newBooking.notes || null,
          status: newBooking.status,
          created_at: newBooking.createdAt,
        })
        .then(() => {});
    }

    return newBooking;
  };

  const approveBooking = (bookingId: string) => {
    commitAndBroadcast(
      (prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId ? { ...b, status: "approved" } : b
        ),
      }),
      {
        type: "BOOKING_APPROVED",
        timestamp: Date.now(),
      }
    );

    const sb = getSupabaseClient();
    if (sb) {
      sb.from("room_bookings")
        .update({ status: "approved" })
        .eq("id", bookingId)
        .then(() => {});
    }
  };

  const addCoupon = (coupon: Omit<CouponCode, "id">) => {
    const nextCoupon: CouponCode = {
      ...coupon,
      id: `cp-${Date.now()}`,
      code: coupon.code.trim().toUpperCase(),
    };
    commitAndBroadcast((prev) => ({
      ...prev,
      coupons: [nextCoupon, ...prev.coupons],
    }));

    const sb = getSupabaseClient();
    if (sb) {
      sb.from("coupons")
        .upsert({
          id: nextCoupon.id,
          code: nextCoupon.code,
          type: nextCoupon.type,
          value: nextCoupon.value,
          min_order: nextCoupon.minOrder,
          active: nextCoupon.active,
          description: nextCoupon.description,
        })
        .then(() => {});
    }
  };

  const toggleCoupon = (couponId: string) => {
    const target = state.coupons.find((c) => c.id === couponId);
    const nextActive = target ? !target.active : true;
    commitAndBroadcast((prev) => ({
      ...prev,
      coupons: prev.coupons.map((c) =>
        c.id === couponId ? { ...c, active: nextActive } : c
      ),
    }));
    const sb = getSupabaseClient();
    if (sb) {
      sb.from("coupons")
        .update({ active: nextActive })
        .eq("id", couponId)
        .then(() => {});
    }
  };

  const deleteCoupon = (couponId: string) => {
    commitAndBroadcast((prev) => ({
      ...prev,
      coupons: prev.coupons.filter((c) => c.id !== couponId),
    }));
    const sb = getSupabaseClient();
    if (sb) {
      sb.from("coupons").delete().eq("id", couponId).then(() => {});
    }
  };

  const toggleMenuAvailability = (menuId: string) => {
    const target = state.menu.find((m) => m.id === menuId);
    const nextAvail = target ? !target.available : true;
    commitAndBroadcast((prev) => ({
      ...prev,
      menu: prev.menu.map((m) =>
        m.id === menuId ? { ...m, available: nextAvail } : m
      ),
    }));
    const sb = getSupabaseClient();
    if (sb) {
      sb.from("menu_items")
        .update({ available: nextAvail })
        .eq("id", menuId)
        .then(() => {});
    }
  };

  const updateMenuPrice = (menuId: string, newPrice: number) => {
    if (!Number.isFinite(newPrice) || newPrice <= 0) return;
    const rounded = Math.round(newPrice);
    commitAndBroadcast((prev) => ({
      ...prev,
      menu: prev.menu.map((m) =>
        m.id === menuId ? { ...m, price: rounded } : m
      ),
    }));
    const sb = getSupabaseClient();
    if (sb) {
      sb.from("menu_items")
        .update({ price: rounded })
        .eq("id", menuId)
        .then(() => {});
    }
  };

  const updateMenuOffer = (menuId: string, offerPercent: number) => {
    const clamped = Math.max(0, Math.min(80, Math.round(offerPercent || 0)));
    commitAndBroadcast((prev) => ({
      ...prev,
      menu: prev.menu.map((m) =>
        m.id === menuId ? { ...m, offerPercent: clamped } : m
      ),
    }));
    const sb = getSupabaseClient();
    if (sb) {
      sb.from("menu_items")
        .update({ offer_percent: clamped })
        .eq("id", menuId)
        .then(() => {});
    }
  };

  const addMenuItem = (item: Omit<TapServeMenuItem, "id">) => {
    const newItem: TapServeMenuItem = {
      ...item,
      id: `ts-${Date.now()}`,
    };
    commitAndBroadcast((prev) => ({
      ...prev,
      menu: [newItem, ...prev.menu],
    }));
    const sb = getSupabaseClient();
    if (sb) {
      sb.from("menu_items")
        .upsert({
          id: newItem.id,
          name: newItem.name,
          category: newItem.category,
          description: newItem.description,
          price: newItem.price,
          is_veg: newItem.isVeg,
          is_chef_special: Boolean(newItem.isChefSpecial),
          available: newItem.available,
          prep_time_mins: newItem.prepTimeMins,
          image: newItem.image,
          ai_tag: newItem.aiTag || null,
        })
        .then(() => {});
    }
  };

  const deleteMenuItem = (menuId: string) => {
    commitAndBroadcast((prev) => ({
      ...prev,
      menu: prev.menu.filter((m) => m.id !== menuId),
    }));
    const sb = getSupabaseClient();
    if (sb) {
      sb.from("menu_items").delete().eq("id", menuId).then(() => {});
    }
  };

  const toggleFormula105 = () => {
    commitAndBroadcast((prev) => ({
      ...prev,
      formula105Enabled: !prev.formula105Enabled,
    }));
  };

  const boostGoogleReview = () => {
    commitAndBroadcast((prev) => ({
      ...prev,
      googleReviewsBoosted: prev.googleReviewsBoosted + 1,
    }));
  };

  return (
    <TapServeContext.Provider
      value={{
        state,
        hydrated,
        syncMode,
        lastSyncedAt,
        soundEnabled,
        setSoundEnabled,
        alertsArmed,
        pushPermission,
        armPushAndVoice,
        disarmPushAndVoice,
        subscribeEvents,
        updateBrand,
        updateHotelSettings,
        resetDemo,
        findGuestByContact,
        placeOrder,
        approveOrderToKitchen,
        startPreparingOrder,
        markOrderReady,
        markOrderServed,
        payOrder,
        sendInvoiceEmail,
        createBooking,
        approveBooking,
        addCoupon,
        toggleCoupon,
        deleteCoupon,
        toggleMenuAvailability,
        updateMenuPrice,
        updateMenuOffer,
        addMenuItem,
        deleteMenuItem,
        toggleFormula105,
        boostGoogleReview,
        guestCart,
        addToGuestCart,
        setGuestCartQty,
        clearGuestCart,
      }}
    >
      {children}
    </TapServeContext.Provider>
  );
}

export function useTapServe() {
  const ctx = useContext(TapServeContext);
  if (!ctx) {
    throw new Error("useTapServe must be used inside TapServeProvider");
  }
  return ctx;
}
