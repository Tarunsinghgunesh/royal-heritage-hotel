-- ============================================================================
-- The Grand Barso x TapServe — Supabase Realtime Schema (5 Tables + RLS)
-- Run this SQL inside your Supabase SQL Editor
-- ============================================================================

-- 1. Menu Items
CREATE TABLE IF NOT EXISTS public.menu_items (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  price INTEGER NOT NULL,
  offer_percent INTEGER NOT NULL DEFAULT 0,
  is_veg BOOLEAN NOT NULL DEFAULT TRUE,
  is_chef_special BOOLEAN NOT NULL DEFAULT FALSE,
  available BOOLEAN NOT NULL DEFAULT TRUE,
  prep_time_mins INTEGER NOT NULL DEFAULT 15,
  image TEXT NOT NULL,
  ai_tag TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.menu_items ADD COLUMN IF NOT EXISTS offer_percent INTEGER NOT NULL DEFAULT 0;

-- 2. Guests CRM & Loyalty
CREATE TABLE IF NOT EXISTS public.guests (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  email TEXT NOT NULL,
  tier TEXT NOT NULL DEFAULT 'Silver', -- Silver | Gold | Royal
  points INTEGER NOT NULL DEFAULT 100,
  visit_count INTEGER NOT NULL DEFAULT 1,
  favorite_dishes JSONB NOT NULL DEFAULT '[]'::jsonb,
  last_visit TEXT NOT NULL DEFAULT 'Just now',
  total_spent INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Live Coupons
CREATE TABLE IF NOT EXISTS public.coupons (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('percent', 'flat')),
  value INTEGER NOT NULL,
  min_order INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  description TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Orders (Customer -> Manager -> Kitchen -> Waiter)
CREATE TABLE IF NOT EXISTS public.orders (
  id TEXT PRIMARY KEY,
  source_type TEXT NOT NULL CHECK (source_type IN ('table', 'room')),
  source_code TEXT NOT NULL,
  source_label TEXT NOT NULL,
  guest_name TEXT NOT NULL,
  guest_mobile TEXT NOT NULL,
  guest_email TEXT NOT NULL,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  subtotal INTEGER NOT NULL,
  discount_amount INTEGER NOT NULL DEFAULT 0,
  coupon_applied TEXT,
  gst_amount INTEGER NOT NULL DEFAULT 0,
  total_amount INTEGER NOT NULL,
  special_notes TEXT,
  stage TEXT NOT NULL DEFAULT 'placed' CHECK (stage IN ('placed', 'accepted', 'preparing', 'ready', 'served')),
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid')),
  payment_channel TEXT NOT NULL DEFAULT 'upi' CHECK (payment_channel IN ('upi', 'cash', 'room-folio')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  accepted_at TIMESTAMPTZ,
  preparing_at TIMESTAMPTZ,
  ready_at TIMESTAMPTZ,
  served_at TIMESTAMPTZ
);

-- 5. Room & Banquet Bookings
CREATE TABLE IF NOT EXISTS public.room_bookings (
  id TEXT PRIMARY KEY,
  guest_name TEXT NOT NULL,
  guest_mobile TEXT NOT NULL,
  guest_email TEXT NOT NULL,
  room_type TEXT NOT NULL,
  room_code TEXT NOT NULL,
  check_in_date TEXT NOT NULL,
  check_out_date TEXT NOT NULL,
  guests INTEGER NOT NULL DEFAULT 2,
  estimated_amount INTEGER NOT NULL,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'checked-in')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. White-Label Hotel Settings (Multi-Hotel Customizer)
CREATE TABLE IF NOT EXISTS public.hotel_settings (
  id TEXT PRIMARY KEY DEFAULT 'active',
  hotel_name TEXT NOT NULL DEFAULT 'The Grand Barso',
  tagline TEXT NOT NULL DEFAULT 'A Luxury Heritage, Bharatpur • 2–3 km from Keoladeo National Park',
  address TEXT NOT NULL DEFAULT 'NH-21, Agra-Jaipur Road, Bharatpur, Rajasthan',
  phone TEXT NOT NULL DEFAULT '+91 98290 45108',
  email TEXT NOT NULL DEFAULT 'concierge@grandbarso.in',
  google_rating TEXT NOT NULL DEFAULT '4.4',
  review_count INTEGER NOT NULL DEFAULT 955,
  rooms_count TEXT NOT NULL DEFAULT '32+',
  lawn_capacity TEXT NOT NULL DEFAULT '650 / 1000',
  upi_id TEXT NOT NULL DEFAULT 'grandbarso@okaxis',
  primary_color TEXT NOT NULL DEFAULT '#C6A65A',
  logo_url TEXT DEFAULT '',
  hero_image_url TEXT NOT NULL DEFAULT '/images/palace-hero.jpg',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- Enable Row Level Security (Demo Permissive Policies for Live Pitching)
-- ============================================================================
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hotel_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow all demo access on menu_items" ON public.menu_items;
CREATE POLICY "Allow all demo access on menu_items" ON public.menu_items FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all demo access on guests" ON public.guests;
CREATE POLICY "Allow all demo access on guests" ON public.guests FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all demo access on coupons" ON public.coupons;
CREATE POLICY "Allow all demo access on coupons" ON public.coupons FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all demo access on orders" ON public.orders;
CREATE POLICY "Allow all demo access on orders" ON public.orders FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all demo access on room_bookings" ON public.room_bookings;
CREATE POLICY "Allow all demo access on room_bookings" ON public.room_bookings FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all demo access on hotel_settings" ON public.hotel_settings;
CREATE POLICY "Allow all demo access on hotel_settings" ON public.hotel_settings FOR ALL USING (true) WITH CHECK (true);

-- ============================================================================
-- Enable Supabase Realtime Publication (Idempotent — safe to re-run)
-- ============================================================================
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY['menu_items', 'guests', 'coupons', 'orders', 'room_bookings', 'hotel_settings']
  LOOP
    IF NOT EXISTS (
      SELECT 1
      FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime'
        AND schemaname = 'public'
        AND tablename = tbl
    ) THEN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', tbl);
    END IF;
  END LOOP;
END $$;
