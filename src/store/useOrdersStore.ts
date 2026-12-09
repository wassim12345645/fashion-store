import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderLine {
  name: string;
  size: string;
  color: string;
  quantity: number;
  price: number;
  /** Catalog product id — attributes the line to its shop (seller). */
  productId?: string;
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
    wilayaCode?: string;
    commune: string;
    communeCode?: string;
    address: string;
  };
  status: OrderStatus;
  /** Raw cancel token — client-only (email link + website cancel). The DB stores only its sha256 hash. */
  cancelToken?: string;
  sellerId?: string;
}

interface OrdersState {
  orders: PlacedOrder[];
  addOrder: (order: PlacedOrder) => void;
  updateOrderStatus: (id: string, status: OrderStatus) => void;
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
      updateOrderStatus: (id, status) =>
        set((state) => ({
          orders: state.orders.map((order) => (order.id === id ? { ...order, status } : order)),
        })),
    }),
    { name: 'elbasni-orders' }
  )
);
