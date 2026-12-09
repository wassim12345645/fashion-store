import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface ShippingSettings {
  /** Base delivery fee (DZD) when no wilaya-specific fee is set. */
  defaultFee: number;
  /** Carts at or above this amount ship free. */
  freeThreshold: number;
  /** Optional per-wilaya fee override, keyed by wilaya code ('16', '31', ...). */
  wilayaFees: Record<string, number>;
}

interface ShippingState extends ShippingSettings {
  setDefaultFee: (fee: number) => void;
  setFreeThreshold: (amount: number) => void;
  setWilayaFee: (code: string, fee: number) => void;
  clearWilayaFee: (code: string) => void;
  reset: () => void;
}

const DEFAULTS: ShippingSettings = {
  defaultFee: 600,
  freeThreshold: 15000,
  wilayaFees: {},
};

/**
 * Shipping rules edited on /admin/shipping and consumed by checkout, so the
 * number the customer sees always matches what the admin configured.
 */
export const useShippingStore = create<ShippingState>()(
  persist(
    (set) => ({
      ...DEFAULTS,
      setDefaultFee: (defaultFee) => set({ defaultFee }),
      setFreeThreshold: (freeThreshold) => set({ freeThreshold }),
      setWilayaFee: (code, fee) =>
        set((state) => ({ wilayaFees: { ...state.wilayaFees, [code]: fee } })),
      clearWilayaFee: (code) =>
        set((state) => {
          const next = { ...state.wilayaFees };
          delete next[code];
          return { wilayaFees: next };
        }),
      reset: () => set({ ...DEFAULTS }),
    }),
    { name: 'elbasni-shipping' }
  )
);

/** Shipping cost for a cart, honouring the free-shipping threshold and any wilaya override. */
export function computeShipping(
  subtotal: number,
  wilaya: string | null | undefined,
  settings: ShippingSettings
): number {
  if (subtotal >= settings.freeThreshold) return 0;
  if (wilaya && settings.wilayaFees[wilaya] !== undefined) {
    return settings.wilayaFees[wilaya];
  }
  return settings.defaultFee;
}
