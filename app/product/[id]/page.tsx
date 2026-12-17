
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { useAuth } from "@clerk/nextjs";

import {
  ShoppingCart,
  Heart,
  Leaf,
  ArrowLeft,
  Loader2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useCart } from "@/context/cartContext";
import { useWishlist } from "@/context/wishlist-context";
import { ProductReviews } from "@/components/product-reviews";
import { toast } from "sonner";

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  brand?: string;
  image: string;
  inStock?: boolean;
  ecoScore?: number;
  tags?: string[];
}

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const { addToCart } = useCart();
  const { isLoaded, isSignedIn } = useAuth();

  const { isSaved, toggleWishlist } = useWishlist();

  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isWishlistLoading, setIsWishlistLoading] = useState(false);

  const productId = product?._id || id;
  const saved = isSaved(productId);

  useEffect(() => {
    if (!id) return;

    const controller = new AbortController();

    const fetchProduct = async () => {
      setIsLoading(true);
      setHasError(false);
      setProduct(null);

      try {
        const response = await fetch(`/api/product/${id}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Product could not be loaded.");
        }

        const data = await response.json();

        if (!data || !data._id) {
          throw new Error("Invalid product information.");
        }

        setProduct(data);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        console.error("Product loading error:", error);
        setHasError(true);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchProduct();

    return () => controller.abort();
  }, [id]);

  const handleAddToCart = () => {
    if (!product) return;

    if (product.inStock === false) {
      toast.error("This product is currently unavailable.");
      return;
    }

    addToCart({
      id: product._id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity,
    });

    toast.success(`${product.name} added to your bag`);
  };

  const handleWishlistToggle = async () => {
    if (!product || !isLoaded || isWishlistLoading) return;

    if (!isSignedIn) {
      router.push(
        `/sign-in?redirect_url=${encodeURIComponent(`/product/${id}`)}`
      );
      return;
    }

    setIsWishlistLoading(true);

    try {
      const added = await toggleWishlist(product._id);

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

  // LOADING STATE
  if (isLoading) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center bg-[#FCFBF8] px-5">
        <Loader2 className="h-8 w-8 animate-spin text-[#526D4E]" />

        <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#829078]">
          Preparing your experience
        </p>
      </div>
    );
  }

  // ERROR STATE
  if (hasError || !product) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center bg-[#FCFBF8] px-5 text-center">
        <div className="flex h-16 w-16 items-center justify-center border border-[#E6E9E0] text-[#71866D]">
          <Leaf className="h-7 w-7" strokeWidth={1.3} />
        </div>

        <h1 className="mt-6 font-serif text-3xl text-[#293F30]">
          Product unavailable
        </h1>

        <p className="mt-3 max-w-sm text-sm leading-7 text-[#858B80]">
          We couldn't find this product. It may have been removed or is
          temporarily unavailable.
        </p>

        <Button
          onClick={() => router.push("/shop")}
          className="mt-7 h-11 rounded-none bg-[#293F30] px-7 text-[10px] font-semibold uppercase tracking-[0.12em] text-white hover:bg-[#1B3022]"
        >
          Explore collection
        </Button>
      </div>
    );
  }

  const formattedPrice = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(product.price || 0);

  return (
    <main className="min-h-screen bg-[#FCFBF8]">
      {/* BREADCRUMB */}
      <div className="mx-auto max-w-[1400px] px-5 pt-7 sm:px-8 lg:px-14">
        <button
          type="button"
          onClick={() => router.push("/shop")}
          className="inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.15em] text-[#788474] transition-colors hover:text-[#293F30]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to collection
        </button>
      </div>

      {/* PRODUCT CONTENT */}
      <section className="mx-auto grid max-w-[1400px] grid-cols-1 gap-9 px-5 py-8 sm:px-8 sm:py-12 md:grid-cols-2 md:gap-12 lg:gap-20 lg:px-14 lg:py-16">
        {/* PRODUCT IMAGE */}
        <div className="min-w-0">
          <div className="group relative aspect-[4/4.5] w-full overflow-hidden bg-[#F0F1EB] sm:aspect-[4/4.2]">
            {product.image ? (
              <Image
                src={product.image}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.025]"
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <Leaf className="h-12 w-12 text-[#A0AC98]" />
              </div>
            )}

            {/* ECO SCORE */}
            {typeof product.ecoScore === "number" && (
              <div className="absolute left-4 top-4 z-10 border border-[#E4E8DE] bg-[#FCFBF8]/95 px-3 py-2 backdrop-blur-sm">
                <div className="flex items-center gap-2 text-[#50664D]">
                  <Leaf className="h-3.5 w-3.5" />

                  <span className="text-[10px] font-medium tracking-wide">
                    Eco Score {product.ecoScore}/10
                  </span>
                </div>
              </div>
            )}

            {/* WISHLIST BUTTON */}
            <button
              type="button"
              onClick={handleWishlistToggle}
              disabled={!isLoaded || isWishlistLoading}
              aria-label={
                saved ? "Remove from wishlist" : "Add to wishlist"
              }
              aria-pressed={saved}
              className={`absolute right-4 top-4 z-20 flex h-12 w-12 items-center justify-center border border-[#E8E9E1] bg-[#FCFBF8]/95 shadow-sm backdrop-blur-sm transition-all duration-300 hover:border-[#AAB8A3] hover:bg-white disabled:cursor-wait disabled:opacity-60 ${
                saved
                  ? "text-[#526D4E]"
                  : "text-[#667465] hover:text-[#526D4E]"
              }`}
            >
              {isWishlistLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Heart
                  className={`h-5 w-5 transition-transform duration-200 ${
                    saved ? "scale-110 fill-current" : ""
                  }`}
                  strokeWidth={1.5}
                />
              )}
            </button>

            {product.inStock === false && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#17271D]/25">
                <span className="border border-white/60 bg-[#FCFBF8] px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#374638]">
                  Currently unavailable
                </span>
              </div>
            )}
          </div>

          <p className="mt-4 text-[9px] font-medium uppercase tracking-[0.18em] text-[#9A9E91]">
            Thoughtfully selected. Responsibly made.
          </p>
        </div>

        {/* PRODUCT INFORMATION */}
        <div className="flex min-w-0 flex-col justify-center py-2 md:py-8">
          {/* CATEGORY */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#788B70]">
              {product.category}
            </span>

            <span className="h-px w-8 bg-[#C9D0C3]" />

            <span className="text-[10px] uppercase tracking-[0.15em] text-[#A0A396]">
              {product.brand || "EcoSage collection"}
            </span>
          </div>

          {/* TITLE */}
          <h1 className="mt-5 max-w-xl font-serif text-[36px] leading-[1.12] tracking-[-0.8px] text-[#293F30] sm:text-[44px] lg:text-[52px]">
            {product.name}
          </h1>

          {/* DESCRIPTION */}
          <p className="mt-6 max-w-xl text-[13px] leading-[2] text-[#777F73] sm:text-[14px]">
            {product.description}
          </p>

          {/* TAGS */}
          {product.tags && product.tags.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <span
                  key={tag}
                  className="border border-[#E5E9E0] bg-[#F3F4EF] px-3 py-2 text-[9px] font-medium capitalize tracking-wide text-[#687B63]"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* PRICE */}
          <div className="mt-8 border-y border-[#E7E9E1] py-6">
            <p className="text-[9px] font-medium uppercase tracking-[0.18em] text-[#969D90]">
              Price
            </p>

            <div className="mt-2 flex items-center gap-3">
              <span className="font-serif text-[32px] text-[#293F30] sm:text-[36px]">
                {formattedPrice}
              </span>

              {product.inStock !== false ? (
                <span className="border border-[#DCE5D8] bg-[#F0F4ED] px-3 py-1.5 text-[9px] font-medium uppercase tracking-wide text-[#5D7555]">
                  Available
                </span>
              ) : (
                <span className="border border-[#E8DED7] bg-[#F7F0EB] px-3 py-1.5 text-[9px] font-medium uppercase tracking-wide text-[#946B56]">
                  Out of stock
                </span>
              )}
            </div>
          </div>

          {/* QUANTITY */}
          <div className="mt-7">
            <label
              htmlFor="quantity"
              className="mb-3 block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#687666]"
            >
              Quantity
            </label>

            <select
              id="quantity"
              value={quantity}
              onChange={(event) => setQuantity(Number(event.target.value))}
              className="h-12 w-24 border border-[#DDE1D7] bg-transparent px-4 text-[13px] text-[#354637] outline-none transition-colors focus:border-[#71866D]"
            >
              {Array.from({ length: 10 }, (_, index) => (
                <option key={index} value={index + 1}>
                  {index + 1}
                </option>
              ))}
            </select>
          </div>

          {/* ADD TO CART */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Button
              onClick={handleAddToCart}
              disabled={product.inStock === false}
              className="h-[52px] flex-1 rounded-none bg-[#293F30] px-7 text-[10px] font-semibold uppercase tracking-[0.15em] text-white shadow-none transition-colors hover:bg-[#1B3022] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShoppingCart className="mr-3 h-4 w-4" />

              {product.inStock === false
                ? "Currently unavailable"
                : "Add to bag"}
            </Button>

            <button
              type="button"
              onClick={handleWishlistToggle}
              disabled={!isLoaded || isWishlistLoading}
              className={`flex h-[52px] items-center justify-center gap-2 border px-6 text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors disabled:opacity-60 ${
                saved
                  ? "border-[#526D4E] bg-[#F0F4ED] text-[#526D4E]"
                  : "border-[#DDE1D7] bg-transparent text-[#526D4E] hover:border-[#829578]"
              }`}
            >
              <Heart
                className={`h-4 w-4 ${
                  saved ? "fill-current" : ""
                }`}
              />

              {saved ? "Saved" : "Wishlist"}
            </button>
          </div>

          {/* BRAND MESSAGE */}
          <div className="mt-9 border-t border-[#E7E9E1] pt-6">
            <div className="flex items-start gap-3">
              <Leaf className="mt-0.5 h-4 w-4 shrink-0 text-[#71866D]" />

              <div>
                <p className="text-[11px] font-medium text-[#405541]">
                  Choose consciously. Live sustainably.
                </p>

                <p className="mt-1 text-[11px] leading-6 text-[#92988B]">
                  Discover thoughtfully selected products that bring
                  sustainability closer to everyday living.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CUSTOMER REVIEWS & RATINGS */}
      <ProductReviews productId={product._id} />
    </main>
  );
}
