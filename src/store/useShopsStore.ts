import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface ShopBranding {
  displayName?: string;
  image?: string;
}

interface ShopsState {
  branding: Record<string, ShopBranding>;
  setBranding: (sellerId: string, patch: ShopBranding) => void;
}

/**
 * Per-shop display overrides edited by the seller in his panel (shop name +
 * cover image shown on the storefront). Keyed by seller id.
 */
export const useShopsStore = create<ShopsState>()(
  persist(
    (set) => ({
      branding: {},
      setBranding: (sellerId, patch) =>
        set((s) => ({
          branding: { ...s.branding, [sellerId]: { ...s.branding[sellerId], ...patch } },
        })),
    }),
    { name: 'elbasni-shops' }
  )
);
