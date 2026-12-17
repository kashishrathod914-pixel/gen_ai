import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const { isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [settings, setSettings] = useState({
    free_shipping_threshold: 1999,
    shipping_fee: 99,
    cod_enabled: true,
    online_payment_enabled: false,
  });
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!isAuthenticated) {
      setCart([]);
      setWishlist([]);
      setLoading(false);
      return;
    }
    const [cartPage, wishPage] = await Promise.all([
      base44.entities.CartItem.filter({}, { sort: "-created_date", limit: 100 }),
      base44.entities.WishlistItem.filter({}, { sort: "-created_date", limit: 100 }),
    ]);
    setCart(cartPage.items || []);
    setWishlist(wishPage.items || []);
    setLoading(false);
  }, [isAuthenticated]);

  useEffect(() => {
    if (isLoadingAuth) return;
    refresh();
  }, [isLoadingAuth, refresh]);

  useEffect(() => {
    base44.entities.StoreSetting.list({ limit: 1 })
      .then((page) => {
        const items = Array.isArray(page) ? page : page.items || [];
        if (items[0]) setSettings((prev) => ({ ...prev, ...items[0] }));
      })
      .catch(() => {});
  }, []);

  const requireAuth = useCallback(() => {
    if (isAuthenticated) return true;
    toast("Please sign in to continue");
    navigateToLogin();
    return false;
  }, [isAuthenticated, navigateToLogin]);

  const addToCart = useCallback(
    async (product, quantity = 1, size = "") => {
      if (!requireAuth()) return;
      const existing = cart.find(
        (item) => item.product_id === product.id && (item.size || "") === (size || "")
      );
      if (existing) {
        await base44.entities.CartItem.update(existing.id, {
          quantity: Math.min(20, existing.quantity + quantity),
        });
      } else {
        await base44.entities.CartItem.create({
          product_id: product.id,
          product_slug: product.slug,
          name: product.name,
          brand: product.brand,
          image: product.images?.[0] || "",
          price: product.price,
          original_price: product.original_price,
          quantity,
          size,
        });
      }
      toast.success(`${product.name} added to cart`);
      await refresh();
    },
    [cart, requireAuth, refresh]
  );

  const updateQuantity = useCallback(
    async (itemId, quantity) => {
      if (quantity <= 0) {
        await base44.entities.CartItem.delete(itemId);
      } else {
        await base44.entities.CartItem.update(itemId, { quantity: Math.min(20, quantity) });
      }
      await refresh();
    },
    [refresh]
  );

  const removeItem = useCallback(
    async (itemId) => {
      await base44.entities.CartItem.delete(itemId);
      toast.success("Removed from cart");
      await refresh();
    },
    [refresh]
  );

  const clearCart = useCallback(async () => {
    await Promise.all(cart.map((item) => base44.entities.CartItem.delete(item.id)));
    await refresh();
  }, [cart, refresh]);

  const toggleWishlist = useCallback(
    async (product) => {
      if (!requireAuth()) return;
      const existing = wishlist.find((item) => item.product_id === product.id);
      if (existing) {
        await base44.entities.WishlistItem.delete(existing.id);
        toast.success("Removed from wishlist");
      } else {
        await base44.entities.WishlistItem.create({
          product_id: product.id,
          product_slug: product.slug,
          name: product.name,
          brand: product.brand,
          image: product.images?.[0] || "",
          price: product.price,
          original_price: product.original_price,
        });
        toast.success(`${product.name} saved to wishlist`);
      }
      await refresh();
    },
    [wishlist, requireAuth, refresh]
  );

  const isWishlisted = useCallback(
    (productId) => wishlist.some((item) => item.product_id === productId),
    [wishlist]
  );

  const value = useMemo(
    () => ({
      cart,
      wishlist,
      settings,
      loading,
      refresh,
      addToCart,
      updateQuantity,
      removeItem,
      clearCart,
      toggleWishlist,
      isWishlisted,
      cartCount: cart.reduce((sum, item) => sum + (item.quantity || 0), 0),
      subtotal: cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    }),
    [
      cart,
      wishlist,
      settings,
      loading,
      refresh,
      addToCart,
      updateQuantity,
      removeItem,
      clearCart,
      toggleWishlist,
      isWishlisted,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}