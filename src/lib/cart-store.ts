'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type CartLine = {
  variantId: number;
  productId: number;
  slug: string;
  name: string;
  variantName: string;
  image?: string | null;
  accent?: string | null;
  unitPrice: number; // gösterim amaçlı; nihai fiyat ödeme sırasında sunucuda yeniden hesaplanır
  qty: number;
  maxQty: number;
};

type CartState = {
  lines: CartLine[];
  open: boolean;
  lastAdded: number | null;
  add: (l: Omit<CartLine, 'qty'>, qty?: number) => void;
  setQty: (variantId: number, qty: number) => void;
  remove: (variantId: number) => void;
  clear: () => void;
  setOpen: (o: boolean) => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      open: false,
      lastAdded: null,
      add: (l, qty = 1) => set((s) => {
        const ex = s.lines.find((x) => x.variantId === l.variantId);
        const lines = ex
          ? s.lines.map((x) => x.variantId === l.variantId ? { ...x, qty: Math.min(x.qty + qty, l.maxQty) } : x)
          : [...s.lines, { ...l, qty: Math.min(qty, l.maxQty) }];
        return { lines, open: true, lastAdded: l.variantId };
      }),
      setQty: (id, qty) => set((s) => ({
        lines: s.lines.map((x) => x.variantId === id ? { ...x, qty: Math.max(1, Math.min(qty, x.maxQty)) } : x),
      })),
      remove: (id) => set((s) => ({ lines: s.lines.filter((x) => x.variantId !== id) })),
      clear: () => set({ lines: [] }),
      setOpen: (open) => set({ open }),
    }),
    { name: 'zk-cart', partialize: (s) => ({ lines: s.lines }) },
  ),
);

export const cartCount = (lines: CartLine[]) => lines.reduce((a, l) => a + l.qty, 0);
export const cartSubtotal = (lines: CartLine[]) => lines.reduce((a, l) => a + l.qty * l.unitPrice, 0);
