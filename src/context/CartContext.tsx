import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { accountApi } from '../lib/api';
import { useAuth } from './AuthContext';
import type { CartItem, Product } from '../lib/types';

interface CartCtx {
  items: CartItem[];
  wishlistIds: Set<string>;
  count: number;
  refresh: () => Promise<void>;
  addToCart: (product: Product, size: string | null, color: string | null, qty?: number) => Promise<void>;
  updateQty: (itemId: string, qty: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearLocal: () => void;
  toggleWishlist: (productId: string) => Promise<void>;
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  pendingBuy: { product: Product; size: string | null; color: string | null; qty: number } | null;
  setPendingBuy: (v: CartCtx['pendingBuy']) => void;
}

const Ctx = createContext<CartCtx>({} as CartCtx);

export function CartProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());
  const [cartOpen, setCartOpen] = useState(false);
  const [pendingBuy, setPendingBuy] = useState<CartCtx['pendingBuy']>(null);

  const refresh = useCallback(async () => {
    if (!session) {
      setItems([]);
      setWishlistIds(new Set());
      return;
    }
    try {
      const [c, w] = await Promise.all([accountApi.cart(), accountApi.wishlist()]);
      setItems(c);
      setWishlistIds(new Set(w.map((x) => x.product_id)));
    } catch {
      setItems([]);
    }
  }, [session]);

  useEffect(() => {
    (async () => refresh())();
  }, [refresh]);

  const addToCart = useCallback(
    async (product: Product, size: string | null, color: string | null, qty = 1) => {
      if (!session) return;
      const cartId = await accountApi.ensureCart();
      await accountApi.addToCart(cartId, product.id, size, color, qty);
      await refresh();
      setCartOpen(true);
    },
    [session, refresh]
  );

  const updateQty = useCallback(
    async (itemId: string, qty: number) => {
      await accountApi.updateCartItem(itemId, qty);
      await refresh();
    },
    [refresh]
  );

  const removeItem = useCallback(
    async (itemId: string) => {
      await accountApi.removeCartItem(itemId);
      await refresh();
    },
    [refresh]
  );

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (!session) return;
      const has = wishlistIds.has(productId);
      await accountApi.toggleWishlist(productId, has);
      await refresh();
    },
    [session, wishlistIds, refresh]
  );

  return (
    <Ctx.Provider
      value={{
        items,
        wishlistIds,
        count: items.reduce((s, i) => s + i.quantity, 0),
        refresh,
        addToCart,
        updateQty,
        removeItem,
        clearLocal: () => setItems([]),
        toggleWishlist,
        cartOpen,
        setCartOpen,
        pendingBuy,
        setPendingBuy,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useCart() {
  return useContext(Ctx);
}
