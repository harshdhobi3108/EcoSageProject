
"use client";

import type { CartItem } from "@/lib/cart";

const PENDING_CART_KEY = "ecosage-pending-cart-add";

export interface PendingCartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

export function savePendingCartAdd(item: PendingCartItem): void {
  if (typeof window === "undefined") return;

  sessionStorage.setItem(
    PENDING_CART_KEY,
    JSON.stringify(item)
  );
}

export function consumePendingCartAdd(): PendingCartItem | null {
  if (typeof window === "undefined") return null;

  const raw = sessionStorage.getItem(PENDING_CART_KEY);

  if (!raw) return null;

  // Remove immediately so multiple components cannot consume it twice.
  sessionStorage.removeItem(PENDING_CART_KEY);

  try {
    const item = JSON.parse(raw);

    if (
      !item ||
      typeof item.productId !== "string" ||
      !item.productId ||
      typeof item.name !== "string" ||
      !Number.isFinite(Number(item.price)) ||
      !Number.isFinite(Number(item.quantity))
    ) {
      return null;
    }

    return {
      productId: item.productId,
      name: item.name,
      price: Number(item.price),
      image: String(item.image ?? ""),
      quantity: Math.max(1, Math.floor(Number(item.quantity))),
    };
  } catch {
    return null;
  }
}
