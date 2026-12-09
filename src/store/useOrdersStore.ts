import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderLine {
  name: string;
  size: string;
  color: string;
  quantity: number;
  price: number;
}

export interface PlacedOrder {
  id: string;
  createdAt: string; // ISO timestamp
  items: OrderLine[];
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: 'cod' | 'whatsapp';
  customer: {
    fullName: string;
    phone: string;
    email?: string;
    wilaya: string;
    commune: string;
    address: string;
  };
  status: OrderStatus;
}

interface OrdersState {
  orders: PlacedOrder[];
  addOrder: (order: PlacedOrder) => void;
}

/**
 * Orders placed by this browser (checkout has no backend yet, so the order
 * is persisted locally and surfaced on /account/orders).
 */
export const useOrdersStore = create<OrdersState>()(
  persist(
    (set) => ({
      orders: [],
      addOrder: (order) => set((state) => ({ orders: [order, ...state.orders] })),
    }),
    { name: 'elbasni-orders' }
  )
);
