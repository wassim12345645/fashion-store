export type Language = 'ar' | 'fr' | 'en';
export type Currency = 'DZD';
export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'returned';
export type PaymentMethod = 'cod' | 'online';
export type DeliveryType = 'home' | 'office';
export type UserRole = 'admin' | 'customer';

export interface Wilaya {
  id: number;
  name_ar: string;
  name_fr: string;
  name_en: string;
  code: string;
  communes: Commune[];
}

export interface Commune {
  id: number;
  name_ar: string;
  name_fr: string;
  name_en: string;
  wilaya_id: number;
  delivery_fee_home: number;
  delivery_fee_office: number;
  estimated_days_home: number;
  estimated_days_office: number;
}

export interface Address {
  id?: string;
  wilaya_id: number;
  wilaya_name?: string;
  commune_id: number;
  commune_name?: string;
  detailed_address: string;
  phone: string;
  delivery_instructions?: string;
  delivery_type: DeliveryType;
  is_default?: boolean;
}

export interface ProductImage {
  id: string;
  url: string;
  alt: string;
  position: number;
  product_id?: string;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  size: string;
  color: string;
  color_hex: string;
  sku: string;
  price: number;
  compare_at_price?: number;
  inventory_quantity: number;
  barcode?: string;
  position: number;
}

export interface Product {
  id: string;
  handle: string;
  title: string;
  description: string;
  description_ar?: string;
  description_fr?: string;
  description_en?: string;
  vendor: string;
  product_type: string;
  tags: string[];
  status: 'active' | 'draft' | 'archived';
  featured: boolean;
  new_arrival: boolean;
  on_sale: boolean;
  images: ProductImage[];
  variants: ProductVariant[];
  categories: Category[];
  collections: Collection[];
  seo_title?: string;
  seo_description?: string;
  created_at: string;
  updated_at: string;
  published_at?: string;
}

export interface Category {
  id: string;
  handle: string;
  name: string;
  name_ar?: string;
  name_fr?: string;
  name_en?: string;
  description?: string;
  image_url?: string;
  parent_id?: string;
  position: number;
  is_active: boolean;
}

export interface Collection {
  id: string;
  handle: string;
  title: string;
  title_ar?: string;
  title_fr?: string;
  title_en?: string;
  description?: string;
  image_url?: string;
  products_count: number;
  is_featured: boolean;
  sort_order: 'manual' | 'best_selling' | 'newest' | 'price_asc' | 'price_desc';
}

export interface CartItem {
  id: string;
  product_id: string;
  variant_id: string;
  quantity: number;
  product: Product;
  variant: ProductVariant;
}

export interface Cart {
  items: CartItem[];
  subtotal: number;
  total_items: number;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  variant_id: string;
  quantity: number;
  price: number;
  total: number;
  product_title: string;
  variant_title: string;
  product_image?: string;
  size: string;
  color: string;
}

export interface Order {
  id: string;
  order_number: string;
  customer_id?: string;
  customer_email: string;
  customer_phone: string;
  customer_name: string;
  status: OrderStatus;
  payment_method: PaymentMethod;
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  subtotal: number;
  delivery_fee: number;
  discount: number;
  discount_code?: string;
  total: number;
  currency: Currency;
  shipping_address: Address;
  billing_address?: Address;
  items: OrderItem[];
  notes?: string;
  tracking_number?: string;
  tracking_url?: string;
  confirmed_at?: string;
  shipped_at?: string;
  delivered_at?: string;
  cancelled_at?: string;
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  email: string;
  phone: string;
  first_name: string;
  last_name: string;
  addresses: Address[];
  orders_count: number;
  total_spent: number;
  created_at: string;
  updated_at: string;
}

export interface DiscountCode {
  id: string;
  code: string;
  type: 'percentage' | 'fixed_amount' | 'free_shipping';
  value: number;
  minimum_amount?: number;
  maximum_uses?: number;
  uses_count: number;
  starts_at: string;
  ends_at?: string;
  is_active: boolean;
  applicable_products?: string[];
  applicable_categories?: string[];
  applicable_collections?: string[];
}

export interface StoreSettings {
  id: string;
  store_name: string;
  store_name_ar?: string;
  store_name_fr?: string;
  store_name_en?: string;
  logo_url?: string;
  favicon_url?: string;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  font_heading: string;
  font_body: string;
  currency: Currency;
  default_language: Language;
  supported_languages: Language[];
  whatsapp_number?: string;
  email?: string;
  phone?: string;
  address?: string;
  social_links: SocialLinks;
  seo: SEOConfig;
  maintenance_mode: boolean;
  maintenance_message?: string;
}

export interface SocialLinks {
  facebook?: string;
  instagram?: string;
  twitter?: string;
  tiktok?: string;
  youtube?: string;
  linkedin?: string;
}

export interface SEOConfig {
  default_title: string;
  default_title_ar?: string;
  default_title_fr?: string;
  default_title_en?: string;
  default_description: string;
  default_description_ar?: string;
  default_description_fr?: string;
  default_description_en?: string;
  og_image?: string;
  twitter_card?: string;
}

export interface HomepageSection {
  id: string;
  type: 'hero' | 'featured_products' | 'collections' | 'banner' | 'text' | 'newsletter' | 'brands' | 'testimonials' | 'instagram' | 'custom';
  title?: string;
  title_ar?: string;
  title_fr?: string;
  title_en?: string;
  content?: Record<string, unknown>;
  settings?: Record<string, unknown>;
  is_active: boolean;
  position: number;
}

export interface NavigationItem {
  id: string;
  label: string;
  label_ar?: string;
  label_fr?: string;
  label_en?: string;
  url: string;
  type: 'link' | 'category' | 'collection' | 'page' | 'megamenu';
  target_id?: string;
  children?: NavigationItem[];
  is_active: boolean;
  position: number;
  open_in_new_tab?: boolean;
}

export interface FooterSection {
  id: string;
  type: 'links' | 'newsletter' | 'social' | 'text' | 'payment' | 'copyright';
  title?: string;
  title_ar?: string;
  title_fr?: string;
  title_en?: string;
  content?: Record<string, unknown>;
  links?: FooterLink[];
  is_active: boolean;
  position: number;
}

export interface FooterLink {
  id: string;
  label: string;
  label_ar?: string;
  label_fr?: string;
  label_en?: string;
  url: string;
  open_in_new_tab?: boolean;
}

export interface AnalyticsData {
  total_revenue: number;
  total_orders: number;
  pending_orders: number;
  delivered_orders: number;
  cancelled_orders: number;
  conversion_rate: number;
  average_order_value: number;
  top_products: TopProduct[];
  low_stock_products: LowStockProduct[];
  recent_orders: Order[];
  sales_chart: SalesChartData[];
  revenue_chart: RevenueChartData[];
}

export interface TopProduct {
  product_id: string;
  product_title: string;
  product_image: string;
  quantity_sold: number;
  revenue: number;
}

export interface LowStockProduct {
  product_id: string;
  product_title: string;
  variant_id: string;
  size: string;
  color: string;
  inventory_quantity: number;
}

export interface SalesChartData {
  date: string;
  orders: number;
  revenue: number;
}

export interface RevenueChartData {
  date: string;
  revenue: number;
}

export interface FilterOptions {
  categories: string[];
  collections: string[];
  sizes: string[];
  colors: string[];
  price_range: [number, number];
  in_stock_only: boolean;
  on_sale_only: boolean;
  new_arrivals_only: boolean;
}

export interface SortOption {
  value: 'newest' | 'oldest' | 'price_asc' | 'price_desc' | 'best_selling' | 'name_asc' | 'name_desc';
  label: string;
  label_ar?: string;
  label_fr?: string;
  label_en?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface UploadResponse {
  url: string;
  path: string;
  size: number;
  mime_type: string;
}