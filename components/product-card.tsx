
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import { useAuth } from "@clerk/nextjs";

import {
  ArrowUpRight,
  Check,
  Leaf,
  ShoppingBag,
  X,
  Heart,
} from "lucide-react";

import { toast } from "sonner";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

import { addToCart } from "@/lib/cart";
import {
  consumePendingCartAdd,
  savePendingCartAdd,
} from "@/lib/pending-cart";
import { useWishlist } from "@/context/wishlist-context";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  ecoScore?: number;
  image: string;
  inStock: boolean;
  brand?: string;
  tags?: string[];
}

interface ProductCardProps {
  product: Product;
  variant?: "default" | "featured" | "compact";
}

export function ProductCard({
  product,
  variant = "default",
}: ProductCardProps) {
  const { isLoaded, isSignedIn } = useAuth();
  const { isSaved, toggleWishlist } = useWishlist();

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [isWishlistLoading, setIsWishlistLoading] = useState(false);

  const saved = isSaved(product?.id || "");

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;

    const pending = consumePendingCartAdd();

    if (!pending) return;

    if (pathname.startsWith("/product/")) {
      return;
    }

    addToCart(
      pending.productId,
      pending.name,
      pending.price,
      pending.image,
      pending.quantity
    );

    window.dispatchEvent(new Event("cart-updated"));

    toast.success(`${pending.name} added to your bag`);
  }, [isLoaded, isSignedIn, pathname]);

  if (!product?.id) {
    return (
      <div className="border border-[#E7E8DF] bg-white p-4 text-sm text-red-600">
        Product information is unavailable.
      </div>
    );
  }

  const formattedPrice = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(product.price ?? 0);

  const isCompact = variant === "compact";
  const isFeatured = variant === "featured";

  const brandName = product.brand?.trim() || "EcoSage collection";

  const handleWishlistToggle = async () => {
    if (!isLoaded || isWishlistLoading) return;

    if (!isSignedIn) {
      const query = searchParams.toString();

      const returnUrl = query
        ? `${pathname}?${query}`
        : pathname;

      router.push(
        `/sign-in?redirect_url=${encodeURIComponent(returnUrl)}`
      );

      return;
    }

    setIsWishlistLoading(true);

    try {
      const added = await toggleWishlist(product.id);

      if (added) {
        toast.success("Saved to your wishlist", {
          description: product.name,
        });
      } else {
        toast.success("Removed from your wishlist", {
          description: product.name,
        });
      }
    } catch (error) {
      console.error("Wishlist update error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to update your wishlist."
      );
    } finally {
      setIsWishlistLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (!product.inStock || !isLoaded) return;

    if (!isSignedIn) {
      savePendingCartAdd({
        productId: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: 1,
      });

      const query = searchParams.toString();

      const returnUrl = query
        ? `${pathname}?${query}`
        : pathname;

      router.push(
        `/sign-in?redirect_url=${encodeURIComponent(returnUrl)}`
      );

      return;
    }

    addToCart(
      product.id,
      product.name,
      product.price,
      product.image
    );

    window.dispatchEvent(new Event("cart-updated"));

    toast.custom(
      (toastId) => (
        <div className="eco-cart-toast" role="status" aria-live="polite">
          <div className="eco-cart-toast__top">
            <div className="eco-cart-toast__status">
              <span className="eco-cart-toast__check">
                <Check size={13} strokeWidth={2.5} />
              </span>

              <div>
                <p className="eco-cart-toast__eyebrow">
                  Successfully added
                </p>

                <p className="eco-cart-toast__title">
                  Added to your bag
                </p>
              </div>
            </div>

            <button
              type="button"
              className="eco-cart-toast__close"
              onClick={() => toast.dismiss(toastId)}
              aria-label="Dismiss notification"
            >
              <X size={16} />
            </button>
          </div>

          <div className="eco-cart-toast__product">
            <div className="eco-cart-toast__image-wrap">
              <img
                src={product.image || "/placeholder.jpg"}
                alt={product.name}
                className="eco-cart-toast__image"
              />
            </div>

            <div className="eco-cart-toast__details">
              <p className="eco-cart-toast__brand">
                {brandName}
              </p>

              <p className="eco-cart-toast__name">
                {product.name}
              </p>

              <p className="eco-cart-toast__price">
                {formattedPrice}
              </p>
            </div>
          </div>

          <div className="eco-cart-toast__footer">
            <span className="eco-cart-toast__note">
              <Leaf size={12} />
              Thoughtfully chosen.
            </span>

            <Link
              href="/cart"
              className="eco-cart-toast__action"
              onClick={() => toast.dismiss(toastId)}
            >
              View your bag
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
      ),
      {
        duration: 4500,
        position: "bottom-right",
      }
    );
  };

  const imageAspect = isCompact
    ? "aspect-[1/1.1]"
    : isFeatured
      ? "aspect-[4/3]"
      : "aspect-[4/4.5]";

  // Reusable wishlist button
  const wishlistButton = (
    <button
      type="button"
      onClick={handleWishlistToggle}
      disabled={!isLoaded || isWishlistLoading}
      aria-label={
        saved
          ? `Remove ${product.name} from wishlist`
          : `Save ${product.name} to wishlist`
      }
      aria-pressed={saved}
      title={saved ? "Remove from wishlist" : "Add to wishlist"}
      className={`absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center border border-[#E8E9E1] bg-[#FCFBF8]/95 shadow-sm backdrop-blur-sm transition-all duration-300 hover:border-[#AAB8A3] hover:bg-white disabled:cursor-wait disabled:opacity-60 sm:right-4 sm:top-4 ${
        saved
          ? "text-[#526D4E]"
          : "text-[#667465] hover:text-[#526D4E]"
      }`}
    >
      <Heart
        className={`h-[18px] w-[18px] transition-transform duration-200 ${
          saved ? "scale-110 fill-current" : "hover:scale-110"
        }`}
        strokeWidth={1.6}
      />
    </button>
  );

  // COMPACT CARD
  if (isCompact) {
    return (
      <Card className="group flex h-full min-w-0 flex-col overflow-hidden rounded-none border border-[#E9EAE3] bg-[#FCFBF8] shadow-none transition-colors duration-300 hover:border-[#BFCBBC] sm:flex-row">
        <div className="relative shrink-0 overflow-hidden bg-[#F0F1EB] sm:w-[38%]">
          <Link
            href={`/product/${product.id}`}
            aria-label={`View ${product.name}`}
            className="block"
          >
            <div
              className={`relative w-full ${imageAspect} sm:h-full sm:min-h-[180px]`}
            >
              <img
                src={product.image || "/placeholder.jpg"}
                alt={product.name}
                loading="lazy"
                className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] ${
                  !product.inStock ? "opacity-60" : ""
                }`}
              />

              {!product.inStock && (
                <div className="absolute inset-0 flex items-center justify-center bg-[#17271D]/25">
                  <span className="bg-[#FCFBF8] px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.13em] text-[#344638]">
                    Unavailable
                  </span>
                </div>
              )}
            </div>
          </Link>

          {wishlistButton}
        </div>

        <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
          <p className="truncate text-[9px] font-semibold uppercase tracking-[0.17em] text-[#879181]">
            {brandName}
          </p>

          <Link
            href={`/product/${product.id}`}
            className="mt-2"
          >
            <h3 className="line-clamp-2 font-serif text-lg leading-snug text-[#293C2F] transition-colors duration-300 group-hover:text-[#71866D]">
              {product.name}
            </h3>
          </Link>

          <p className="mt-2 line-clamp-2 text-[11px] leading-[1.8] text-[#858B80]">
            {product.description}
          </p>

          <div className="mt-auto border-t border-[#E9EBE4] pt-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-base font-semibold tracking-tight text-[#293F30]">
                {formattedPrice}
              </span>

              {typeof product.ecoScore === "number" && (
                <span className="inline-flex items-center gap-1 text-[10px] text-[#74836D]">
                  <Leaf className="h-3 w-3" />
                  {product.ecoScore}/10
                </span>
              )}
            </div>

            <Button
              size="sm"
              onClick={handleAddToCart}
              disabled={!product.inStock || !isLoaded}
              className="mt-3 h-9 w-full rounded-none bg-[#293F30] text-[10px] font-semibold tracking-wide text-white transition-colors hover:bg-[#1B3022] disabled:cursor-not-allowed disabled:opacity-50"
              aria-label={`Add ${product.name} to cart`}
            >
              <ShoppingBag className="mr-2 h-3.5 w-3.5" />
              {product.inStock ? "Add to bag" : "Unavailable"}
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  // DEFAULT + FEATURED CARD
  return (
    <Card
      className={`group flex h-full min-w-0 flex-col overflow-hidden rounded-none border border-transparent bg-transparent shadow-none transition-colors duration-300 hover:border-[#E9EAE3] ${
        isFeatured ? "bg-[#FCFBF8]" : ""
      }`}
    >
      <div className="relative">
        <Link
          href={`/product/${product.id}`}
          aria-label={`View ${product.name}`}
          className="relative block overflow-hidden bg-[#F0F1EB]"
        >
          <div className={`relative w-full ${imageAspect}`}>
            <img
              src={product.image || "/placeholder.jpg"}
              alt={product.name}
              loading="lazy"
              className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045] ${
                !product.inStock ? "opacity-60" : ""
              }`}
            />

            {typeof product.ecoScore === "number" && (
              <div className="absolute left-3 top-3 sm:left-4 sm:top-4">
                <span className="inline-flex items-center gap-1.5 border border-[#E4E8DE] bg-[#FCFBF8]/95 px-2.5 py-1.5 text-[9px] font-medium tracking-wide text-[#50664D] backdrop-blur-sm">
                  <Leaf className="h-3 w-3" />
                  {product.ecoScore}/10
                </span>
              </div>
            )}

            {!product.inStock && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#17271D]/25">
                <span className="border border-white/60 bg-[#FCFBF8] px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.13em] text-[#374638]">
                  Currently unavailable
                </span>
              </div>
            )}

            <span className="absolute bottom-3 right-3 hidden h-10 w-10 items-center justify-center bg-[#FCFBF8] text-[#293F30] opacity-0 shadow-sm transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 sm:flex sm:translate-y-2">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
        </Link>

        {wishlistButton}
      </div>

      <div
        className={`flex flex-1 flex-col ${
          isFeatured
            ? "px-4 pb-5 pt-5 sm:px-5 sm:pb-6"
            : "px-1 pb-3 pt-4 sm:px-0 sm:pt-5"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <p className="min-w-0 truncate text-[9px] font-semibold uppercase tracking-[0.16em] text-[#879181] sm:text-[10px]">
            {brandName}
          </p>

          {product.inStock && (
            <span className="hidden shrink-0 items-center gap-1.5 text-[9px] text-[#77866F] sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#829578]" />
              In stock
            </span>
          )}
        </div>

        <Link
          href={`/product/${product.id}`}
          className="mt-2 block"
        >
          <h3
            className={`line-clamp-2 font-serif leading-snug text-[#293C2F] transition-colors duration-300 group-hover:text-[#71866D] ${
              isFeatured
                ? "text-xl sm:text-2xl"
                : "min-h-[2.6rem] text-base sm:min-h-[3.4rem] sm:text-xl"
            }`}
          >
            {product.name}
          </h3>
        </Link>

        <p
          className={`mt-2 text-[#858B80] ${
            isFeatured
              ? "line-clamp-3 text-xs leading-6 sm:text-sm"
              : "line-clamp-2 text-[10px] leading-[1.7] sm:text-xs sm:leading-5"
          }`}
        >
          {product.description}
        </p>

        {product.tags && product.tags.length > 0 && (
          <div className="mt-3 hidden flex-wrap gap-1.5 sm:flex">
            {product.tags.slice(0, isFeatured ? 3 : 2).map((tag) => (
              <span
                key={tag}
                className="border border-[#E5E9E0] bg-[#F3F4EF] px-2.5 py-1 text-[9px] font-medium capitalize tracking-wide text-[#687B63]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        <div
          className={`mt-auto border-t border-[#E9EBE4] ${
            isFeatured
              ? "mt-5 flex flex-col gap-3 pt-4 sm:flex-row sm:items-center sm:justify-between sm:pt-5"
              : "mt-4 flex flex-col gap-3 pt-3 sm:flex-row sm:items-center sm:justify-between sm:gap-2 sm:pt-4"
          }`}
        >
          <div className="min-w-0">
            <p className="text-[9px] font-medium uppercase tracking-[0.15em] text-[#9AA394]">
              Price
            </p>

            <p
              className={`mt-1 truncate font-semibold tracking-tight text-[#293F30] ${
                isFeatured ? "text-lg sm:text-xl" : "text-base sm:text-lg"
              }`}
            >
              {formattedPrice}
            </p>
          </div>

          <Button
            size="sm"
            onClick={handleAddToCart}
            disabled={!product.inStock || !isLoaded}
            className={`h-9 w-full shrink-0 rounded-none bg-[#293F30] px-4 text-[10px] font-semibold tracking-wide text-white transition-colors duration-300 hover:bg-[#1B3022] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto ${
              isFeatured ? "sm:h-11 sm:px-5" : "sm:h-10"
            }`}
            aria-label={`Add ${product.name} to cart`}
          >
            <ShoppingBag className="mr-2 h-3.5 w-3.5" />
            {product.inStock ? "Add to bag" : "Unavailable"}
          </Button>
        </div>
      </div>
    </Card>
  );
}
