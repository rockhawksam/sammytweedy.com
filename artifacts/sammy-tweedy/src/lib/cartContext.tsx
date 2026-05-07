import React, { createContext, useContext, useState, useCallback, useRef } from "react";
import {
  ShopifyCart,
  createCart,
  addToCart as shopifyAddToCart,
  removeFromCart as shopifyRemoveFromCart,
  updateCartLine as shopifyUpdateCartLine,
} from "./shopify";

interface CartContextValue {
  cart: ShopifyCart | null;
  cartOpen: boolean;
  loading: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (variantId: string, quantity?: number) => Promise<void>;
  removeItem: (lineId: string) => Promise<void>;
  updateItem: (lineId: string, quantity: number) => Promise<void>;
  itemCount: number;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<ShopifyCart | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const cartIdRef = useRef<string | null>(null);

  const ensureCart = useCallback(async (): Promise<string> => {
    if (cartIdRef.current) return cartIdRef.current;
    const newCart = await createCart();
    setCart(newCart);
    cartIdRef.current = newCart.id;
    return newCart.id;
  }, []);

  const addItem = useCallback(async (variantId: string, quantity = 1) => {
    setLoading(true);
    try {
      const cartId = await ensureCart();
      const updated = await shopifyAddToCart(cartId, variantId, quantity);
      setCart(updated);
      setCartOpen(true);
    } finally {
      setLoading(false);
    }
  }, [ensureCart]);

  const removeItem = useCallback(async (lineId: string) => {
    if (!cartIdRef.current) return;
    setLoading(true);
    try {
      const updated = await shopifyRemoveFromCart(cartIdRef.current, [lineId]);
      setCart(updated);
    } finally {
      setLoading(false);
    }
  }, []);

  const updateItem = useCallback(async (lineId: string, quantity: number) => {
    if (!cartIdRef.current) return;
    setLoading(true);
    try {
      const updated = await shopifyUpdateCartLine(cartIdRef.current, lineId, quantity);
      setCart(updated);
    } finally {
      setLoading(false);
    }
  }, []);

  const itemCount = cart?.lines.edges.reduce((sum, e) => sum + e.node.quantity, 0) ?? 0;

  return (
    <CartContext.Provider value={{
      cart, cartOpen, loading,
      openCart: () => setCartOpen(true),
      closeCart: () => setCartOpen(false),
      addItem, removeItem, updateItem,
      itemCount,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
