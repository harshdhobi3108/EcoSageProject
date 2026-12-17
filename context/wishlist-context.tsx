
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@clerk/nextjs";
import {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
  type WishlistProduct,
} from "@/lib/wishlist";

interface WishlistContextValue {
  products: WishlistProduct[];
  productIds: Set<string>;
  count: number;
  loading: boolean;
  isSignedIn: boolean;
  isSaved: (productId: string) => boolean;
  refreshWishlist: () => Promise<void>;
  toggleWishlist: (productId: string) => Promise<boolean>;
  removeProduct: (productId: string) => Promise<void>;
}

const WishlistContext =
  createContext<WishlistContextValue | null>(null);

export function WishlistProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { getToken, isLoaded, isSignedIn } = useAuth();

  const [products, setProducts] = useState<WishlistProduct[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshWishlist = useCallback(async () => {
    if (!isLoaded) return;

    if (!isSignedIn) {
      setProducts([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const token = await getToken();

      if (!token) {
        throw new Error("Your session has expired.");
      }

      const savedProducts = await getWishlist(token);
      setProducts(savedProducts);
    } catch (error) {
      console.error("Wishlist loading error:", error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [getToken, isLoaded, isSignedIn]);

  useEffect(() => {
    refreshWishlist();
  }, [refreshWishlist]);

  useEffect(() => {
    const handleWishlistUpdate = () => {
      refreshWishlist();
    };

    window.addEventListener(
      "wishlist-updated",
      handleWishlistUpdate
    );

    return () => {
      window.removeEventListener(
        "wishlist-updated",
        handleWishlistUpdate
      );
    };
  }, [refreshWishlist]);

  const removeProduct = useCallback(
    async (productId: string) => {
      const token = await getToken();

      if (!token) {
        throw new Error("Please sign in to manage your wishlist.");
      }

      await removeFromWishlist(token, productId);

      setProducts((current) =>
        current.filter(
          (product) =>
            String(product._id || product.id) !== productId
        )
      );

      window.dispatchEvent(new Event("wishlist-updated"));
    },
    [getToken]
  );

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (!isSignedIn) {
        throw new Error("Please sign in to save products.");
      }

      const token = await getToken();

      if (!token) {
        throw new Error("Your session has expired.");
      }

      const alreadySaved = products.some(
        (product) =>
          String(product._id || product.id) === productId
      );

      if (alreadySaved) {
        await removeFromWishlist(token, productId);

        setProducts((current) =>
          current.filter(
            (product) =>
              String(product._id || product.id) !== productId
          )
        );
      } else {
        await addToWishlist(token, productId);

        // Fetch the canonical product from the backend.
        const updatedProducts = await getWishlist(token);
        setProducts(updatedProducts);
      }

      window.dispatchEvent(new Event("wishlist-updated"));

      return !alreadySaved;
    },
    [getToken, isSignedIn, products]
  );

  const productIds = useMemo(
    () =>
      new Set(
        products.map((product) =>
          String(product._id || product.id)
        )
      ),
    [products]
  );

  const value = useMemo(
    () => ({
      products,
      productIds,
      count: products.length,
      loading,
      isSignedIn: Boolean(isSignedIn),
      isSaved: (productId: string) =>
        productIds.has(productId),
      refreshWishlist,
      toggleWishlist,
      removeProduct,
    }),
    [
      products,
      productIds,
      loading,
      isSignedIn,
      refreshWishlist,
      toggleWishlist,
      removeProduct,
    ]
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error(
      "useWishlist must be used inside WishlistProvider."
    );
  }

  return context;
}
