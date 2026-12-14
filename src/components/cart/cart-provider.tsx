"use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type CartItem = {
  variantId: string; productId: string; slug: string; name: string; image: string;
  size?: string; color?: string; price: number; quantity: number; maxStock: number;
};

type CartCtx = {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (variantId: string) => void;
  updateQty: (variantId: string, qty: number) => void;
  clear: () => void;
  count: number;
  subtotal: number;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = "ds_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) setItems(JSON.parse(raw)); } catch {}
    setHydrated(true);
  }, []);
  useEffect(() => { if (hydrated) localStorage.setItem(KEY, JSON.stringify(items)); }, [items, hydrated]);

  const addItem = (item: CartItem) => {
    setItems(prev => {
      const i = prev.findIndex(p => p.variantId === item.variantId);
      if (i >= 0) {
        const next = [...prev];
        next[i] = { ...next[i], quantity: Math.min(next[i].maxStock, next[i].quantity + item.quantity) };
        return next;
      }
      return [...prev, item];
    });
  };
  const removeItem = (variantId: string) => setItems(p => p.filter(i => i.variantId !== variantId));
  const updateQty = (variantId: string, qty: number) => setItems(p => p.map(i => i.variantId === variantId ? { ...i, quantity: Math.max(1, Math.min(i.maxStock, qty)) } : i));
  const clear = () => setItems([]);
  const count = items.reduce((s, i) => s + i.quantity, 0);
  const subtotal = items.reduce((s, i) => s + i.quantity * i.price, 0);
  const value = useMemo(() => ({ items, addItem, removeItem, updateQty, clear, count, subtotal }), [items, count, subtotal]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
