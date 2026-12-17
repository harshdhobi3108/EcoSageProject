
"use client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export interface WishlistProduct {
  _id: string;
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  inStock: boolean;
  ecoScore?: number;
  brand?: string;
  tags?: string[];
}

interface WishlistResponse {
  success: boolean;
  message?: string;
  products?: WishlistProduct[];
  count?: number;
}

async function wishlistRequest(
  token: string,
  endpoint: string,
  options: RequestInit = {}
) {
  const response = await fetch(
    `${API_URL}/api/wishlist${endpoint}`,
    {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        ...options.headers,
      },
      cache: "no-store",
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok || !data.success) {
    throw new Error(
      data.message || "Unable to update your wishlist."
    );
  }

  return data;
}

export async function getWishlist(
  token: string
): Promise<WishlistProduct[]> {
  const data: WishlistResponse = await wishlistRequest(
    token,
    "",
    { method: "GET" }
  );

  return (data.products || []).map((product) => ({
    ...product,
    id: String(product._id || product.id),
  }));
}

export async function addToWishlist(
  token: string,
  productId: string
) {
  return wishlistRequest(token, "", {
    method: "POST",
    body: JSON.stringify({ productId }),
  });
}

export async function removeFromWishlist(
  token: string,
  productId: string
) {
  return wishlistRequest(
    token,
    `/${encodeURIComponent(productId)}`,
    { method: "DELETE" }
  );
}
