import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { COLLECTIONS, type CollectionMeta } from '@/data/collections';

interface CategoriesState {
  collections: CollectionMeta[];
  addCollection: (collection: CollectionMeta) => void;
  updateCollection: (slug: string, patch: Partial<Omit<CollectionMeta, 'slug'>>) => void;
  removeCollection: (slug: string) => void;
  reset: () => void;
}

const cloneDefaults = (): CollectionMeta[] =>
  COLLECTIONS.map((c) => ({ ...c, name: { ...c.name }, description: { ...c.description } }));

/**
 * Storefront categories/edits, edited on /admin/categories. Seeded from the
 * static COLLECTIONS defaults on first run, then persisted — the storefront
 * categories/collections pages read from here, so admin edits show instantly.
 */
export const useCategoriesStore = create<CategoriesState>()(
  persist(
    (set) => ({
      collections: cloneDefaults(),
      addCollection: (collection) =>
        set((state) => ({ collections: [...state.collections, collection] })),
      updateCollection: (slug, patch) =>
        set((state) => ({
          collections: state.collections.map((c) => (c.slug === slug ? { ...c, ...patch } : c)),
        })),
      removeCollection: (slug) =>
        set((state) => ({ collections: state.collections.filter((c) => c.slug !== slug) })),
      reset: () => set({ collections: cloneDefaults() }),
    }),
    { name: 'elbasni-categories' }
  )
);
