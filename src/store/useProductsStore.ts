import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product } from '@/types/product';

interface ProductsState {
  /** Seller-created catalog products (storefront Product shape). */
  products: Product[];
  /** Seller edits applied to catalog (mock) products, by product id. */
  overrides: Record<string, Product>;
  /** Catalog products this seller removed from his shop. */
  hiddenIds: string[];
  addProduct: (product: Product) => void;
  updateProduct: (id: string, product: Product) => void;
  removeProduct: (id: string) => void;
}

/**
 * Seller-managed catalog layer merged over the mock catalog by
 * productService: own creations, per-product edits (overrides) and
 * removals (hiddenIds) — so a seller fully controls his products
 * (see, add, modify, delete) and the storefront reflects it instantly.
 */
export const useProductsStore = create<ProductsState>()(
  persist(
    (set) => ({
      products: [],
      overrides: {},
      hiddenIds: [],
      addProduct: (product) => set((s) => ({ products: [product, ...s.products] })),
      updateProduct: (id, product) =>
        set((s) =>
          s.products.some((p) => p.id === id)
            ? { products: s.products.map((p) => (p.id === id ? product : p)) }
            : { overrides: { ...s.overrides, [id]: product } }
        ),
      removeProduct: (id) =>
        set((s) =>
          s.products.some((p) => p.id === id)
            ? { products: s.products.filter((p) => p.id !== id) }
            : { hiddenIds: s.hiddenIds.includes(id) ? s.hiddenIds : [...s.hiddenIds, id] }
        ),
    }),
    { name: 'elbasni-products' }
  )
);
