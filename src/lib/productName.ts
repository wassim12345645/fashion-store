import type { Product } from '@/types/product';

/**
 * The name customers see, in every UI language: the product's authored name
 * (English for the mock catalog, exactly what the seller typed for his own
 * products). Product names never switch with the UI language.
 */
export function productDisplayName(product: Product): string {
  return product.details.title_en || product.details.title;
}
