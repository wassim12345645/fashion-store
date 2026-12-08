-- ============================================================
-- Algerian Fashion E-Commerce Platform - Supabase DB Schema
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. WILAYAS TABLE (All 58 Algerian Wilayas)
CREATE TABLE IF NOT EXISTS public.wilayas (
    code VARCHAR(4) PRIMARY KEY,
    name_ar TEXT NOT NULL,
    name_fr TEXT NOT NULL,
    name_en TEXT NOT NULL,
    shipping_fee NUMERIC(10, 2) DEFAULT 600.00,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. COMMUNES TABLE
CREATE TABLE IF NOT EXISTS public.communes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(10) NOT NULL,
    wilaya_code VARCHAR(4) REFERENCES public.wilayas(code) ON DELETE CASCADE,
    name_ar TEXT NOT NULL,
    name_fr TEXT NOT NULL,
    name_en TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_communes_wilaya ON public.communes(wilaya_code);

-- 3. CATEGORIES TABLE (Trilingual)
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug TEXT UNIQUE NOT NULL,
    name_ar TEXT NOT NULL,
    name_fr TEXT NOT NULL,
    name_en TEXT NOT NULL,
    description_ar TEXT,
    description_fr TEXT,
    description_en TEXT,
    image_url TEXT,
    parent_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    display_order INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. COLLECTIONS TABLE
CREATE TABLE IF NOT EXISTS public.collections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug TEXT UNIQUE NOT NULL,
    name_ar TEXT NOT NULL,
    name_fr TEXT NOT NULL,
    name_en TEXT NOT NULL,
    description_ar TEXT,
    description_fr TEXT,
    description_en TEXT,
    image_url TEXT,
    is_featured BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. PRODUCTS TABLE (Trilingual Luxury Fashion)
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    handle TEXT UNIQUE NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    title_ar TEXT NOT NULL,
    title_fr TEXT NOT NULL,
    title_en TEXT NOT NULL,
    description_ar TEXT,
    description_fr TEXT,
    description_en TEXT,
    category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    collection_id UUID REFERENCES public.collections(id) ON DELETE SET NULL,
    product_type TEXT DEFAULT 'Apparel',
    vendor TEXT DEFAULT 'Algerian Luxury Atelier',
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'draft', 'archived')),
    featured BOOLEAN DEFAULT FALSE,
    new_arrival BOOLEAN DEFAULT FALSE,
    on_sale BOOLEAN DEFAULT FALSE,
    tags TEXT[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_collection ON public.products(collection_id);
CREATE INDEX IF NOT EXISTS idx_products_status ON public.products(status);

-- 6. PRODUCT VARIANTS TABLE (Size, Color, Stock & Price in DZD)
CREATE TABLE IF NOT EXISTS public.product_variants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    sku TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    color TEXT,
    size TEXT,
    price NUMERIC(12, 2) NOT NULL,
    compare_at_price NUMERIC(12, 2),
    inventory_quantity INT DEFAULT 0,
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_variants_product ON public.product_variants(product_id);

-- 7. PRODUCT IMAGES TABLE
CREATE TABLE IF NOT EXISTS public.product_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    url TEXT NOT NULL,
    alt_text TEXT,
    position INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_images_product ON public.product_images(product_id);

-- 8. ORDERS TABLE (Cash On Delivery & Algerian Logistics)
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_number TEXT UNIQUE NOT NULL,
    customer_first_name TEXT NOT NULL,
    customer_last_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_email TEXT,
    wilaya_code VARCHAR(4) REFERENCES public.wilayas(code),
    commune TEXT NOT NULL,
    delivery_address TEXT NOT NULL,
    delivery_notes TEXT,
    payment_method TEXT DEFAULT 'cod' CHECK (payment_method IN ('cod', 'whatsapp')),
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')),
    subtotal NUMERIC(12, 2) NOT NULL,
    shipping_fee NUMERIC(10, 2) NOT NULL,
    total NUMERIC(12, 2) NOT NULL,
    currency VARCHAR(4) DEFAULT 'DZD',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_phone ON public.orders(customer_phone);

-- 9. ORDER ITEMS TABLE
CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
    variant_id UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
    product_title TEXT NOT NULL,
    variant_title TEXT,
    color TEXT,
    size TEXT,
    quantity INT NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(12, 2) NOT NULL,
    total_price NUMERIC(12, 2) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items(order_id);

-- 10. VISUAL BUILDER / SITE PAGES TABLE
CREATE TABLE IF NOT EXISTS public.site_pages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    sections JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_published BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================

ALTER TABLE public.wilayas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.communes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_pages ENABLE ROW LEVEL SECURITY;

-- Public Read Access for Storefront Browsing
CREATE POLICY "Public Wilayas Read" ON public.wilayas FOR SELECT USING (true);
CREATE POLICY "Public Communes Read" ON public.communes FOR SELECT USING (true);
CREATE POLICY "Public Categories Read" ON public.categories FOR SELECT USING (true);
CREATE POLICY "Public Collections Read" ON public.collections FOR SELECT USING (true);
CREATE POLICY "Public Products Read" ON public.products FOR SELECT USING (status = 'active');
CREATE POLICY "Public Variants Read" ON public.product_variants FOR SELECT USING (is_available = true);
CREATE POLICY "Public Images Read" ON public.product_images FOR SELECT USING (true);
CREATE POLICY "Public Pages Read" ON public.site_pages FOR SELECT USING (is_published = true);

-- Public Order Submission (Storefront Checkout)
CREATE POLICY "Public Order Insert" ON public.orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Public Order Items Insert" ON public.order_items FOR INSERT WITH CHECK (true);

-- Authenticated Admin Full Access
CREATE POLICY "Admin Full Wilayas" ON public.wilayas FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin Full Communes" ON public.communes FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin Full Categories" ON public.categories FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin Full Collections" ON public.collections FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin Full Products" ON public.products FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin Full Variants" ON public.product_variants FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin Full Images" ON public.product_images FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin Full Orders" ON public.orders FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin Full Order Items" ON public.order_items FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin Full Site Pages" ON public.site_pages FOR ALL TO authenticated USING (true);
