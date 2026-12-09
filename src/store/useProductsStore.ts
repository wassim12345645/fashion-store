import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product } from '@/types/product';

interface ProductsState {
  /** Seller-created products (storefront Product shape). */
  products: Product[];
  addProduct: (product: Product) => void;
  updateProduct: (id: string, product: Product) => void;
  removeProduct: (id: string) => void;
}

/**
 * Seller-created catalog products, merged into every storefront listing by
 * productService (home featured, shop pages, collections, products page).
 * The mock catalog in code stays untouched underneath.
 */
export const useProductsStore = create<ProductsState>()(
  persist(
    (set) => ({
      products: [],
      addProduct: (product) => set((s) => ({ products: [product, ...s.products] })),
      updateProduct: (id, product) =>
        set((s) => ({ products: s.products.map((p) => (p.id === id ? product : p)) })),
      removeProduct: (id) => set((s) => ({ products: s.products.filter((p) => p.id !== id) })),
    }),
    { name: 'elbasni-products' }
  )
);
