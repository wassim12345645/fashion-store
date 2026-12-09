import { Product, ProductVariant, ProductImage, ProductDetails, ProductFilter, ProductSort, ProductListResponse, ProductPriceInfo, ProductRating } from '@/types/product';
import { MOCK_PRODUCTS, MOCK_CATEGORIES } from '@/data/mockProducts';
import { useProductsStore } from '@/store/useProductsStore';

// Real swatch colour per colourway name — every variant used to render
// pure black because color_hex was hardcoded to '#000000'.
const COLOR_HEX: Record<string, string> = {
  Black: '#181818',
  Grey: '#9aa0a6',
  Sand: '#d9c9a3',
  Olive: '#6f7d3c',
  Navy: '#22385c',
  Blue: '#42608f',
  Khaki: '#bfb08a',
  Ecru: '#e9e2cf',
  White: '#ffffff',
};

// Convert MockProduct to storefront Product type
function toStorefrontProduct(p: any): Product {
  return {
    id: p.id,
    handle: p.handle || p.slug || p.id,
    slug: p.slug || p.id,
    category_id: p.categorySlug || 'general',
    created_at: p.created_at || new Date().toISOString(),
    updated_at: p.updated_at || new Date().toISOString(),
    details: {
      title: p.nameEn,
      title_ar: p.nameAr,
      title_fr: p.nameFr,
      title_en: p.nameEn,
      description: p.descriptionEn || '',
      description_ar: p.descriptionAr,
      description_fr: p.descriptionFr,
      description_en: p.descriptionEn,
      vendor: 'Algiers Streetwear',
      product_type: p.categorySlug || 'fashion',
      tags: p.filterTypes || [],
      status: p.isActive ? 'active' : 'draft',
      featured: p.isFeatured || false,
      new_arrival: p.filterTypes?.includes('NEW_ARRIVALS') || false,
      on_sale: !!p.compareAtPrice && p.compareAtPrice > p.price,
    },
    images: (p.images || []).map((url: string, index: number) => ({
      id: `img-${index}`,
      url: typeof url === 'string' ? url : '/placeholder-product-large.jpg',
      alt: p.nameEn,
      position: index,
    })),
    variants: (p.variants || []).map((v: any, index: number) => ({
      id: v.id || `v-${index}`,
      size: v.attributes?.size || 'One Size',
      color: v.attributes?.color || 'Standard',
      color_hex: COLOR_HEX[v.attributes?.color] || '#111111',
      sku: v.sku || `${p.sku}-${index}`,
      price: v.price || p.price,
      compare_at_price: p.compareAtPrice,
      inventory_quantity: v.stock || 10,
    })),
  };
}

// Seller-created products (persisted store), merged under the mock catalog
// so custom products flow through every listing/detail getter below.
function customProducts(): Product[] {
  try {
    return useProductsStore.getState().products;
  } catch {
    return [];
  }
}

function allProducts(): Product[] {
  return [...MOCK_PRODUCTS.map(toStorefrontProduct), ...customProducts()];
}

// Collections can be either a real product category (dresses, tops, …) or a
// curated edit driven by the product's filter types (new arrivals, sale, …).
const COLLECTION_TYPE_MAP: Record<string, string> = {
  'new-arrivals': 'NEW_ARRIVALS',
  new_arrivals: 'NEW_ARRIVALS',
  'best-sellers': 'BEST_SELLING',
  best_sellers: 'BEST_SELLING',
  featured: 'FEATURED',
  sale: 'SALE',
};

function matchesCollection(product: Product, key: string): boolean {
  const normalised = key.toLowerCase();
  const type = COLLECTION_TYPE_MAP[normalised];
  return type ? product.details.tags.includes(type) : product.category_id === normalised;
}

function priceOf(product: Product): number {
  return product.variants[0]?.price ?? 0;
}

function sortProducts(products: Product[], sort?: string): Product[] {
  const list = [...products];
  switch (sort) {
    case 'price_asc':
      return list.sort((a, b) => priceOf(a) - priceOf(b));
    case 'price_desc':
      return list.sort((a, b) => priceOf(b) - priceOf(a));
    case 'best_selling':
      return list.sort(
        (a, b) =>
          Number(b.details.tags.includes('BEST_SELLING')) -
            Number(a.details.tags.includes('BEST_SELLING')) ||
          Number(b.details.featured) - Number(a.details.featured)
      );
    case 'newest':
    default:
      return list.sort(
        (a, b) => Date.parse(b.created_at || '') - Date.parse(a.created_at || '') ||
          Number(b.details.new_arrival) - Number(a.details.new_arrival)
      );
  }
}

export async function getProducts(filter?: ProductFilter, limit?: number | any, page?: number): Promise<ProductListResponse> {
  let products = allProducts();

  if (filter?.category) {
    products = products.filter((product) => matchesCollection(product, filter.category!));
  }

  // `collection` is an alias for `category` used by the collection routes.
  if (filter?.collection && filter.collection !== filter.category) {
    const key = filter.collection;
    products = products.filter((product) => matchesCollection(product, key));
  }

  if (filter?.search) {
    const query = filter.search.trim().toLowerCase();
    if (query) {
      products = products.filter((product) =>
        [product.details.title_en, product.details.title_ar, product.details.title_fr, product.details.vendor]
          .filter(Boolean)
          .some((value) => (value as string).toLowerCase().includes(query))
      );
    }
  }

  if (filter?.price_min !== undefined) {
    const min = filter.price_min;
    products = products.filter((product) => product.variants.some((variant) => variant.price >= min));
  }
  if (filter?.price_max !== undefined) {
    const max = filter.price_max;
    products = products.filter((product) => product.variants.some((variant) => variant.price <= max));
  }

  if (filter?.on_sale) products = products.filter((product) => product.details.on_sale);
  if (filter?.new_arrival) products = products.filter((product) => product.details.new_arrival);

  products = sortProducts(products, filter?.sort);

  const actualLimit = typeof limit === 'number' ? limit : 50;

  if (actualLimit) {
    products = products.slice(0, actualLimit);
  }

  return {
    products,
    total: products.length,
    page: page || 1,
    page_size: actualLimit,
    total_pages: 1,
    has_next: false,
    has_prev: false,
  };
}

export async function getProductBySlug(handle: string): Promise<Product | null> {
  const found = MOCK_PRODUCTS.find(p => p.slug === handle || p.handle === handle || p.id === handle);
  if (found) return toStorefrontProduct(found);
  return customProducts().find(p => p.handle === handle || p.slug === handle || p.id === handle) || null;
}

export async function getCategories() {
  return MOCK_CATEGORIES;
}

export async function getByCollection(collection: string, limit?: number | any, sortBy?: string, order?: string): Promise<ProductListResponse> {
  return getProducts({ category: collection, sort: sortBy }, limit);
}

/** Number of products in a collection — used for category cards. */
export function countByCollection(collection: string): number {
  return allProducts().filter((product) =>
    matchesCollection(product, collection)
  ).length;
}

export async function getFeatured(limit = 4): Promise<Product[]> {
  const customFeatured = customProducts().filter(p => p.details.featured);
  const mockFeatured = MOCK_PRODUCTS.filter(p => p.isFeatured).map(toStorefrontProduct);
  return [...customFeatured, ...mockFeatured].slice(0, limit);
}

export async function getById(id: string): Promise<Product | null> {
  const found = MOCK_PRODUCTS.find(p => p.id === id || p.slug === id || p.handle === id);
  if (found) return toStorefrontProduct(found);
  return customProducts().find(p => p.id === id || p.slug === id || p.handle === id) || null;
}

export function getPriceInfo(variant: any): ProductPriceInfo {
  const current = variant?.price || 0;
  const compare_at = variant?.compare_at_price;
  const discount_percent = compare_at && compare_at > current ? Math.round(((compare_at - current) / compare_at) * 100) : undefined;
  return { current, compare_at, discount_percent };
}

export function getRating(productId: any): ProductRating {
  return { average: 4.9, count: 18 };
}

export async function list(filter?: ProductFilter, limit?: number | any, page?: number): Promise<ProductListResponse> {
  return getProducts(filter, limit, page);
}

export function getMockProducts() {
  return { products: allProducts() };
}

const productService = {
  getProducts,
  getProductBySlug,
  getCategories,
  getByCollection,
  countByCollection,
  getFeatured,
  getById,
  getPriceInfo,
  getRating,
  list,
  getMockProducts,
};

export default productService;
