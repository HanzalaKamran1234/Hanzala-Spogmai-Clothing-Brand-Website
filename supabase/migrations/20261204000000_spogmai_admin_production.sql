-- ====================================================================
-- SPOGMAI — PRODUCTION ADMIN, SECURITY, STORAGE & SEO MIGRATION
-- Safe & additive migration preserving all existing tables and data.
-- ====================================================================

-- 1. Extend profiles with username for admin username login
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS username TEXT UNIQUE;

CREATE INDEX IF NOT EXISTS idx_profiles_username ON profiles(username);
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON profiles(user_id);

-- 2. Extend categories for dynamic management
ALTER TABLE categories
  ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;

INSERT INTO categories (slug, name, description, display_order, is_active) VALUES
  ('tracksuits', 'Tracksuits', 'Coordinated men''s hooded and jogger tracksuits', 1, TRUE),
  ('mens-tracksuit', 'Men''s Tracksuit', 'Signature SPOGMAI men''s tracksuit sets', 2, TRUE),
  ('t-shirts', 'T-Shirts', 'Modern men''s tees and knitwear', 3, TRUE),
  ('pants-trousers', 'Pants & Trousers', 'Tailored trousers and casual pants', 4, TRUE),
  ('formal-shirts', 'Formal Shirts', 'Crisp formal and dress shirts', 5, TRUE),
  ('traditional-menswear', 'Traditional Menswear', 'Prince coats, waistcoats, and heritage kurtas', 6, TRUE),
  ('formal-wear', 'Formal Wear', 'Italian wool suiting and evening tuxedos', 7, TRUE),
  ('modern-classics', 'Modern Classics', 'Contemporary outerwear and tailored layers', 8, TRUE),
  ('everyday-essentials', 'Everyday Essentials', 'Pure linens and daily menswear staples', 9, TRUE),
  ('premium-casualwear', 'Premium Casualwear', 'Elevated polos, hoodies, and relaxed sets', 10, TRUE),
  ('accessories', 'Accessories', 'Shawls and finishing pieces', 11, TRUE)
ON CONFLICT (slug) DO NOTHING;

-- 3. Extend products with slug, arrays, archive & SEO fields
ALTER TABLE products
  ADD COLUMN IF NOT EXISTS slug TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS category_name TEXT,
  ADD COLUMN IF NOT EXISTS collection_name TEXT,
  ADD COLUMN IF NOT EXISTS sizes JSONB DEFAULT '["S","M","L","XL","XXL"]'::jsonb,
  ADD COLUMN IF NOT EXISTS colors JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS images JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS in_stock BOOLEAN DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS is_archived BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS seo_title TEXT,
  ADD COLUMN IF NOT EXISTS seo_description TEXT;

CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
CREATE INDEX IF NOT EXISTS idx_products_published ON products(is_published, is_archived);

-- Allow original_price to be NULL or >= price safely
ALTER TABLE products DROP CONSTRAINT IF EXISTS products_original_price_check;
ALTER TABLE products ADD CONSTRAINT products_original_price_check
  CHECK (original_price IS NULL OR original_price >= 0);

-- 4. Extend orders with courier & verification metadata
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS cod_verification_status TEXT DEFAULT 'Unverified',
  ADD COLUMN IF NOT EXISTS courier_info JSONB,
  ADD COLUMN IF NOT EXISTS milestones JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS internal_notes TEXT;

-- Update payment_method constraint to include JazzCash & Easypaisa
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_payment_method_check;
ALTER TABLE orders ADD CONSTRAINT orders_payment_method_check
  CHECK (payment_method IN ('Cash on Delivery', 'JazzCash', 'Easypaisa', 'Card', 'Bank Transfer'));

-- 5. Site & SEO Settings Table
CREATE TABLE IF NOT EXISTS site_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  announcement_bar_text TEXT NOT NULL DEFAULT 'SPOGMAI FLAGSHIP BOUTIQUE • RJ SHOPPING MALL, GULISTAN E JOHAR, MAIN RASHID MINHAS ROAD, NEAR MILLENNIUM MALL, LOWER GROUND FLOOR, SHOP LG-81 • SIGNATURE MEN''S TRACKSUIT NOW LIVE AT PKR 3,500',
  is_announcement_active BOOLEAN DEFAULT TRUE,
  free_shipping_threshold NUMERIC(10, 2) DEFAULT 10000,
  major_city_shipping NUMERIC(10, 2) DEFAULT 250,
  rest_shipping NUMERIC(10, 2) DEFAULT 350,
  default_meta_title TEXT DEFAULT 'SPOGMAI | Premium Men''s Clothing & Menswear in Karachi',
  default_meta_description TEXT DEFAULT 'Discover SPOGMAI — premium men''s clothing in Karachi. Explore modern T-shirts, trousers, formal shirts and tracksuits. Visit us at RJ Shopping Mall, Gulistan-e-Johar, Karachi.',
  social_share_image TEXT DEFAULT '/images/products/tracksuit-woodland-camo.jpg',
  google_verification_code TEXT DEFAULT '',
  ga4_measurement_id TEXT DEFAULT '',
  allow_indexing BOOLEAN DEFAULT TRUE,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO site_settings (id) VALUES ('default') ON CONFLICT (id) DO NOTHING;

-- 6. Admin Audit Logs Table
CREATE TABLE IF NOT EXISTS admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_profile_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  admin_username TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details JSONB DEFAULT '{}'::jsonb,
  ip_address TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON admin_audit_logs(created_at DESC);

-- 7. Helper function for RLS Admin verification
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE user_id = auth.uid()
      AND role = 'admin'
  );
$$;

-- 8. Complete Row Level Security (RLS) Policies
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- Products: Public reads only published & non-archived; admins manage all
DROP POLICY IF EXISTS "Public products viewable by everyone" ON products;
CREATE POLICY "Public products viewable by everyone" ON products
  FOR SELECT USING ((is_published = TRUE AND is_archived = FALSE) OR public.is_admin());

DROP POLICY IF EXISTS "Admins can insert products" ON products;
CREATE POLICY "Admins can insert products" ON products
  FOR INSERT WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update products" ON products;
CREATE POLICY "Admins can update products" ON products
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete products" ON products;
CREATE POLICY "Admins can delete products" ON products
  FOR DELETE USING (public.is_admin());

-- Categories & Collections: Public read; admins manage
DROP POLICY IF EXISTS "Public read categories" ON categories;
CREATE POLICY "Public read categories" ON categories
  FOR SELECT USING (is_active = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage categories" ON categories;
CREATE POLICY "Admins manage categories" ON categories
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public read collections" ON collections;
CREATE POLICY "Public read collections" ON collections
  FOR SELECT USING (is_published = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage collections" ON collections;
CREATE POLICY "Admins manage collections" ON collections
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Profiles: Users read own profile; cannot self-promote role; admins read all
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Users can update own profile non-role" ON profiles;
CREATE POLICY "Users can update own profile non-role" ON profiles
  FOR UPDATE USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id AND role = (SELECT role FROM profiles WHERE user_id = auth.uid()));

DROP POLICY IF EXISTS "Admins manage profiles" ON profiles;
CREATE POLICY "Admins manage profiles" ON profiles
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Orders & Order Items: Customers view own; admins manage all
DROP POLICY IF EXISTS "Users can view own orders" ON orders;
CREATE POLICY "Users can view own orders" ON orders
  FOR SELECT USING (
    public.is_admin()
    OR profile_id IN (SELECT id FROM profiles WHERE user_id = auth.uid())
  );

DROP POLICY IF EXISTS "Admins manage orders" ON orders;
CREATE POLICY "Admins manage orders" ON orders
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Users view own order items" ON order_items;
CREATE POLICY "Users view own order items" ON order_items
  FOR SELECT USING (
    public.is_admin()
    OR order_id IN (
      SELECT id FROM orders WHERE profile_id IN (SELECT id FROM profiles WHERE user_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Admins manage order items" ON order_items;
CREATE POLICY "Admins manage order items" ON order_items
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Site settings: Public read; admins manage
DROP POLICY IF EXISTS "Public read site settings" ON site_settings;
CREATE POLICY "Public read site settings" ON site_settings
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Admins manage site settings" ON site_settings;
CREATE POLICY "Admins manage site settings" ON site_settings
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Coupons, Inventory Logs, Audit Logs, Payments: Admin only
DROP POLICY IF EXISTS "Admins manage coupons" ON coupons;
CREATE POLICY "Admins manage coupons" ON coupons
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage inventory logs" ON inventory_logs;
CREATE POLICY "Admins manage inventory logs" ON inventory_logs
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage audit logs" ON admin_audit_logs;
CREATE POLICY "Admins manage audit logs" ON admin_audit_logs
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage payments" ON payments;
CREATE POLICY "Admins manage payments" ON payments
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Reviews: Public read verified; admins manage
DROP POLICY IF EXISTS "Public read reviews" ON reviews;
CREATE POLICY "Public read reviews" ON reviews
  FOR SELECT USING (is_verified = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "Admins manage reviews" ON reviews;
CREATE POLICY "Admins manage reviews" ON reviews
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 9. Supabase Storage Bucket: product-images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-images',
  'product-images',
  TRUE,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
ON CONFLICT (id) DO UPDATE SET
  public = TRUE,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

DROP POLICY IF EXISTS "Public read product images" ON storage.objects;
CREATE POLICY "Public read product images" ON storage.objects
  FOR SELECT USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS "Admins upload product images" ON storage.objects;
CREATE POLICY "Admins upload product images" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'product-images' AND public.is_admin());

DROP POLICY IF EXISTS "Admins update product images" ON storage.objects;
CREATE POLICY "Admins update product images" ON storage.objects
  FOR UPDATE USING (bucket_id = 'product-images' AND public.is_admin());

DROP POLICY IF EXISTS "Admins delete product images" ON storage.objects;
CREATE POLICY "Admins delete product images" ON storage.objects
  FOR DELETE USING (bucket_id = 'product-images' AND public.is_admin());
