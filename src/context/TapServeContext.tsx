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
import {
  CouponCode,
  DirectRoomBooking,
  GuestProfile,
  OrderCartItem,
  PaymentChannel,
  TapServeBrand,
  TapServeEvent,
  TapServeState,
} from "@/types/tapserve";

const STORAGE_KEY = "grand_barso_tapserve_v1";
const CHANNEL_NAME = "grand_barso_tapserve_sync";

type EventListener = (event: TapServeEvent) => void;

interface TapServeContextValue {
  state: TapServeState;
  hydrated: boolean;
  soundEnabled: boolean;
  setSoundEnabled: (v: boolean) => void;
  subscribeEvents: (fn: EventListener) => () => void;
  updateBrand: (brand: TapServeBrand) => void;
  resetDemo: () => void;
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
  }) => { orderId: string; totalAmount: number };
  approveOrderToKitchen: (orderId: string) => void;
  startPreparingOrder: (orderId: string) => void;
  markOrderReady: (orderId: string) => void;
  markOrderServed: (orderId: string) => void;
  payOrder: (orderId: string, channel: PaymentChannel) => void;
  createBooking: (
    payload: Omit<DirectRoomBooking, "id" | "status" | "createdAt">
  ) => DirectRoomBooking;
  approveBooking: (bookingId: string) => void;
  addCoupon: (coupon: Omit<CouponCode, "id">) => void;
  toggleCoupon: (couponId: string) => void;
  deleteCoupon: (couponId: string) => void;
  toggleMenuAvailability: (menuId: string) => void;
  updateMenuPrice: (menuId: string, newPrice: number) => void;
  toggleFormula105: () => void;
  boostGoogleReview: () => void;
}

const TapServeContext = createContext<TapServeContextValue | null>(null);

function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  return digits.slice(-10);
}

export function TapServeProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<TapServeState>(() =>
    createTapServeSeedState()
  );
  const [hydrated, setHydrated] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const channelRef = useRef<BroadcastChannel | null>(null);
  const listenersRef = useRef<Set<EventListener>>(new Set());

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

  // Load initial state + wire BroadcastChannel & storage sync
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as TapServeState;
        if (parsed && parsed.menu && parsed.orders && parsed.coupons) {
          setState(parsed);
        }
      } else {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(createTapServeSeedState())
        );
      }
    } catch {
      // ignore
    }
    setHydrated(true);

    if (typeof BroadcastChannel !== "undefined") {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      channelRef.current = ch;
      ch.onmessage = (e: MessageEvent<TapServeEvent>) => {
        // Reload latest state from localStorage on cross-tab event
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw) as TapServeState;
            if (parsed && parsed.menu && parsed.orders) {
              setState(parsed);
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
          }
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener("storage", onStorage);

    return () => {
      window.removeEventListener("storage", onStorage);
      channelRef.current?.close();
      channelRef.current = null;
    };
  }, []);

  const commitAndBroadcast = useCallback(
    (updater: (prev: TapServeState) => TapServeState, evt?: TapServeEvent) => {
      setState((prev) => {
        const next = updater(prev);
        persistState(next);
        return next;
      });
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

  const updateBrand = (brand: TapServeBrand) => {
    commitAndBroadcast((prev) => ({ ...prev, brand }));
  };

  const resetDemo = () => {
    const fresh = createTapServeSeedState();
    persistState(fresh);
    setState(fresh);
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

    commitAndBroadcast(
      (prev) => {
        const phoneNorm = normalizePhone(payload.guestMobile);
        const emailNorm = payload.guestEmail.trim().toLowerCase();
        const existingGuest = prev.guests.find(
          (g) =>
            (phoneNorm.length >= 8 && normalizePhone(g.mobile) === phoneNorm) ||
            (emailNorm && g.email.toLowerCase() === emailNorm)
        );

        const newOrder = {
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
          stage: "placed" as const,
          paymentStatus: payload.payNow
            ? ("paid" as const)
            : ("pending" as const),
          paymentChannel: payload.paymentChannel,
          createdAt: new Date().toISOString(),
        };

        const dishNames = payload.items.map((i) => i.name);
        const earnedPoints = Math.max(25, Math.round(totalAmount / 20));

        let nextGuests: GuestProfile[];
        if (existingGuest) {
          nextGuests = prev.guests.map((g) => {
            if (g.id !== existingGuest.id) return g;
            const newPoints = g.points + earnedPoints;
            const newTier: GuestProfile["tier"] =
              newPoints >= 2500
                ? "Platinum"
                : newPoints >= 1000
                ? "Gold"
                : "Silver";
            return {
              ...g,
              name: payload.guestName || g.name,
              points: newPoints,
              tier: newTier,
              visitCount: g.visitCount + 1,
              totalSpent: g.totalSpent + totalAmount,
              lastVisit: "Just now",
              favoriteDishes: Array.from(
                new Set([...dishNames, ...g.favoriteDishes])
              ).slice(0, 4),
            };
          });
        } else {
          nextGuests = [
            {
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
            },
            ...prev.guests,
          ];
        }

        return {
          ...prev,
          orders: [newOrder, ...prev.orders],
          guests: nextGuests,
        };
      },
      {
        type: "NEW_ORDER",
        orderId,
        sourceLabel,
        itemCount,
        message: `New order received from ${sourceLabel}`,
        timestamp: Date.now(),
      }
    );

    return { orderId, totalAmount };
  };

  const approveOrderToKitchen = (orderId: string) => {
    const target = state.orders.find((o) => o.id === orderId);
    const count = target
      ? target.items.reduce((s, i) => s + i.qty, 0)
      : 1;
    commitAndBroadcast(
      (prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? { ...o, stage: "accepted", acceptedAt: new Date().toISOString() }
            : o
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
  };

  const startPreparingOrder = (orderId: string) => {
    const target = state.orders.find((o) => o.id === orderId);
    commitAndBroadcast(
      (prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                stage: "preparing",
                preparingAt: new Date().toISOString(),
              }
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
  };

  const markOrderReady = (orderId: string) => {
    const target = state.orders.find((o) => o.id === orderId);
    commitAndBroadcast(
      (prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? { ...o, stage: "ready", readyAt: new Date().toISOString() }
            : o
        ),
      }),
      {
        type: "ORDER_STAGE_CHANGED",
        orderId,
        stage: "ready",
        sourceLabel: target?.sourceLabel || "Guest",
        message: `Order for ${target?.sourceLabel || "Guest"} is ready to serve!`,
        timestamp: Date.now(),
      }
    );
  };

  const markOrderServed = (orderId: string) => {
    const target = state.orders.find((o) => o.id === orderId);
    commitAndBroadcast(
      (prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? { ...o, stage: "served", servedAt: new Date().toISOString() }
            : o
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
  };

  const toggleCoupon = (couponId: string) => {
    commitAndBroadcast((prev) => ({
      ...prev,
      coupons: prev.coupons.map((c) =>
        c.id === couponId ? { ...c, active: !c.active } : c
      ),
    }));
  };

  const deleteCoupon = (couponId: string) => {
    commitAndBroadcast((prev) => ({
      ...prev,
      coupons: prev.coupons.filter((c) => c.id !== couponId),
    }));
  };

  const toggleMenuAvailability = (menuId: string) => {
    commitAndBroadcast((prev) => ({
      ...prev,
      menu: prev.menu.map((m) =>
        m.id === menuId ? { ...m, available: !m.available } : m
      ),
    }));
  };

  const updateMenuPrice = (menuId: string, newPrice: number) => {
    if (!Number.isFinite(newPrice) || newPrice <= 0) return;
    commitAndBroadcast((prev) => ({
      ...prev,
      menu: prev.menu.map((m) =>
        m.id === menuId ? { ...m, price: Math.round(newPrice) } : m
      ),
    }));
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
        soundEnabled,
        setSoundEnabled,
        subscribeEvents,
        updateBrand,
        resetDemo,
        findGuestByContact,
        placeOrder,
        approveOrderToKitchen,
        startPreparingOrder,
        markOrderReady,
        markOrderServed,
        payOrder,
        createBooking,
        approveBooking,
        addCoupon,
        toggleCoupon,
        deleteCoupon,
        toggleMenuAvailability,
        updateMenuPrice,
        toggleFormula105,
        boostGoogleReview,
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
