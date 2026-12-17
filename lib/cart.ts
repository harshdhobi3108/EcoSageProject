
"use client";

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  total: number;
  itemCount: number;
  totalQuantity: number;
}

const EMPTY_CART: Cart = {
  items: [],
  total: 0,
  itemCount: 0,
  totalQuantity: 0,
};

function calculateCart(items: CartItem[]): Cart {
  return {
    items,
    total: items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    ),
    itemCount: items.length,
    totalQuantity: items.reduce(
      (sum, item) => sum + item.quantity,
      0
    ),
  };
}

export function getCart(): Cart {
  if (typeof window === "undefined") return EMPTY_CART;

  try {
    const raw = localStorage.getItem("ecosage-cart");
    if (!raw) return EMPTY_CART;

    const parsed = JSON.parse(raw);

    const rawItems = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.items)
        ? parsed.items
        : [];

    // Support both previous formats: productId and id.
    const items: CartItem[] = rawItems
      .filter((item: any) => item && typeof item === "object")
      .map((item: any) => ({
        productId: String(item.productId ?? item.id ?? ""),
        name: String(item.name ?? ""),
        price: Number(item.price) || 0,
        image: String(item.image ?? ""),
        quantity: Math.max(1, Number(item.quantity) || 1),
      }))
      .filter((item: CartItem) => item.productId);

    return calculateCart(items);
  } catch (error) {
    console.error("Error reading cart:", error);
    return EMPTY_CART;
  }
}

export function saveCart(cart: Cart): void {
  if (typeof window === "undefined") return;

  try {
    const normalized = calculateCart(
      Array.isArray(cart.items) ? cart.items : []
    );

    localStorage.setItem("ecosage-cart", JSON.stringify(normalized));
    window.dispatchEvent(new Event("cart-updated"));
  } catch (error) {
    console.error("Failed to save cart:", error);
  }
}

export function addToCart(
  productId: string,
  name: string,
  price: number,
  image: string,
  quantity = 1
): Cart {
  const cart = getCart();
  const safeQuantity = Math.max(1, Math.floor(quantity));

  const existing = cart.items.find(
    (item) => item.productId === productId
  );

  const items = existing
    ? cart.items.map((item) =>
        item.productId === productId
          ? { ...item, quantity: item.quantity + safeQuantity }
          : item
      )
    : [
        ...cart.items,
        {
          productId,
          name,
          price,
          image,
          quantity: safeQuantity,
        },
      ];

  const updatedCart = calculateCart(items);
  saveCart(updatedCart);

  return updatedCart;
}

export function removeFromCart(productId: string): Cart {
  const cart = getCart();
  const updatedCart = calculateCart(
    cart.items.filter((item) => item.productId !== productId)
  );

  saveCart(updatedCart);
  return updatedCart;
}

export function updateQuantity(
  productId: string,
  quantity: number
): Cart {
  if (quantity <= 0) return removeFromCart(productId);

  const cart = getCart();

  const updatedCart = calculateCart(
    cart.items.map((item) =>
      item.productId === productId
        ? { ...item, quantity: Math.floor(quantity) }
        : item
    )
  );

  saveCart(updatedCart);
  return updatedCart;
}

export function clearCart(): Cart {
  saveCart(EMPTY_CART);
  return EMPTY_CART;
}
