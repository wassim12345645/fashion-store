import type { Language, Currency } from './types';

// ============================================================
// Product Types (Algerian Fashion Store)
// ============================================================

export type ProductStatus = 'active' | 'draft' | 'archived';
export type ProductSort = 'newest' | 'price_asc' | 'price_desc' | 'best_selling';

export interface ProductVariant {
  id: string;
  size: string;
  color: string;
  color_hex: string;
  sku: string;
  price: number;
  compare_at_price?: number;
  inventory_quantity: number;
  barcode?: string;
}

export interface ProductImage {
  id: string;
  url: string;
  alt?: string;
  position: number;
}

export interface ProductDetails {
  title: string;
  title_ar: string;
  title_fr: string;
  title_en: string;
  description: string;
  description_ar?: string;
  description_fr?: string;
  description_en?: string;
  vendor: string;
  product_type: string;
  tags: string[];
  status: ProductStatus;
  featured: boolean;
  new_arrival: boolean;
  on_sale: boolean;
}

export interface Product {
  id: string;
  handle: string;
  slug: string;
  details: ProductDetails;
  variants: ProductVariant[];
  images: ProductImage[];
  category_id?: string;
  collection_id?: string;
  /** Owning shop (seller) for seller-created products. */
  sellerId?: string;
  created_at: string;
  updated_at: string;
}

export interface ProductFilter {
  category?: string;
  collection?: string;
  price_min?: number;
  price_max?: number;
  sizes?: string[];
  colors?: string[];
  on_sale?: boolean;
  new_arrival?: boolean;
  search?: string;
  sort?: string;
}

export interface ProductSortConfig {
  sort_by: ProductSort;
  direction: 'asc' | 'desc';
}

export interface ProductListResponse {
  products: Product[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
}

export interface ProductPriceInfo {
  current: number;
  compare_at?: number;
  discount_percent?: number;
}

export interface ProductSEO {
  title_ar?: string;
  title_fr?: string;
  title_en?: string;
  description_ar?: string;
  description_fr?: string;
  description_en?: string;
  image?: string;
}

export interface ProductRating {
  average: number;
  count: number;
}