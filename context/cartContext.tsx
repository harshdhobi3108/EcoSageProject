
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  getCart,
  addToCart as addCartItem,
  removeFromCart as removeCartItem,
  clearCart as clearStoredCart,
  type CartItem as StoredCartItem,
} from "@/lib/cart";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

function mapItems(items: StoredCartItem[]): CartItem[] {
  return items.map((item) => ({
    id: item.productId,
    name: item.name,
    price: item.price,
    image: item.image,
    quantity: item.quantity,
  }));
}

export function CartProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  useEffect(() => {
    const syncCart = () => {
      setCartItems(mapItems(getCart().items));
    };

    syncCart();

    window.addEventListener("cart-updated", syncCart);

    return () => {
      window.removeEventListener("cart-updated", syncCart);
    };
  }, []);

  const addToCart = (item: CartItem) => {
    addCartItem(
      item.id,
      item.name,
      item.price,
      item.image,
      item.quantity
    );
  };

  const removeFromCart = (id: string) => {
    removeCartItem(id);
  };

  const clearCart = () => {
    clearStoredCart();
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextType {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }

  return context;
}
