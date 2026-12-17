
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useWishlist } from "@/context/wishlist-context";
import { ProductCard } from "@/components/product-card";
import { addToCart } from "@/lib/cart";
import { toast } from "sonner";

import {
  ArrowLeft,
  ArrowRight,
  Heart,
  Leaf,
  Loader2,
  ShoppingBag,
  Trash2,
} from "lucide-react";

export default function WishlistPage() {
  const router = useRouter();

  const {
    products,
    count,
    loading,
    isSignedIn,
    removeProduct,
  } = useWishlist();

  const handleRemove = async (productId: string) => {
    try {
      await removeProduct(productId);
      toast.success("Removed from your wishlist.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to remove this product."
      );
    }
  };

  const handleAddToBag = (
    product: (typeof products)[number]
  ) => {
    if (!product.inStock) {
      toast.error("This product is currently unavailable.");
      return;
    }

    addToCart(
      product.id,
      product.name,
      product.price,
      product.image
    );

    toast.success(`${product.name} added to your bag.`);
  };

  if (!isSignedIn && !loading) {
    return (
      <main className="flex min-h-[75vh] items-center justify-center bg-[#faf9f6] px-5">
        <div className="max-w-md text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#edf0e8] text-[#536e50]">
            <Heart size={29} strokeWidth={1.3} />
          </div>

          <p className="mt-7 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#82927a]">
            Your personal collection
          </p>

          <h1 className="mt-3 text-3xl tracking-[-0.05em] text-[#26372b]">
            Keep what you love.
          </h1>

          <p className="mt-4 text-sm leading-7 text-[#898e84]">
            Sign in to save your favourite thoughtful essentials
            and revisit them whenever you like.
          </p>

          <button
            onClick={() => router.push("/profile")}
            className="mt-8 bg-[#304b38] px-8 py-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-[#405d46]"
          >
            Sign in to continue
          </button>

          <div>
            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-2 text-xs text-[#71816e] hover:text-[#304b38]"
            >
              <ArrowLeft size={14} />
              Explore the collection
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf9f6] text-[#26372b]">
      <section className="border-b border-[#e8e8e0] bg-[#f3f3ec]">
        <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-16 lg:px-14">
          <Link
            href="/shop"
            className="mb-8 inline-flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.13em] text-[#83917c] transition hover:text-[#304b38]"
          >
            <ArrowLeft size={13} />
            Continue shopping
          </Link>

          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div>
              <div className="mb-5 flex items-center gap-3">
                <span className="h-px w-8 bg-[#819477]" />
                <span className="text-[9px] font-semibold uppercase tracking-[0.23em] text-[#819078]">
                  Your personal collection
                </span>
              </div>

              <h1 className="text-[43px] font-normal leading-[1.05] tracking-[-0.065em] sm:text-[58px]">
                Saved
                <span className="ml-3 italic text-[#84947c]">
                  for later.
                </span>
              </h1>

              <p className="mt-4 max-w-lg text-[12px] leading-6 text-[#858b80] sm:text-[13px]">
                A considered collection of things you love.
                Keep your favourites close, and come back whenever
                you're ready.
              </p>
            </div>

            <div className="flex items-center gap-3 self-start border border-[#dfe3d9] bg-[#faf9f6] px-5 py-4 md:self-auto">
              <Heart
                size={17}
                strokeWidth={1.5}
                className="text-[#71866d]"
              />
              <div>
                <p className="text-[17px] leading-none tabular-nums">
                  {loading ? "—" : count}
                </p>
                <p className="mt-1 text-[8px] font-semibold uppercase tracking-[0.13em] text-[#92978c]">
                  Saved items
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-16 lg:px-14">
        {loading ? (
          <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-3 lg:gap-x-7 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="aspect-[4/4.6] bg-[#eceee8]" />
                <div className="mt-4 h-3 w-1/3 bg-[#eceee8]" />
                <div className="mt-3 h-4 w-4/5 bg-[#eceee8]" />
                <div className="mt-3 h-3 w-2/5 bg-[#eceee8]" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="border border-[#e5e6de] bg-[#f3f3ec] px-6 py-16 text-center sm:py-24">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#e7ebe2] text-[#657c60]">
              <Heart size={29} strokeWidth={1.3} />
            </div>

            <p className="mt-7 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#82927a]">
              A little space for inspiration
            </p>

            <h2 className="mt-3 text-[28px] font-normal tracking-[-0.05em]">
              Nothing saved just yet.
            </h2>

            <p className="mx-auto mt-3 max-w-sm text-[11px] leading-6 text-[#92978c]">
              When something catches your eye, save it here.
              Your favourite finds will be waiting for you.
            </p>

            <Link
              href="/shop"
              className="mt-7 inline-flex h-12 items-center gap-3 bg-[#304b38] px-7 text-[9px] font-semibold uppercase tracking-[0.13em] text-white transition hover:bg-[#405d46]"
            >
              Discover the collection
              <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#e5e6de] pb-5">
              <div>
                <h2 className="text-[21px] font-normal tracking-[-0.04em]">
                  Your favourites
                </h2>
                <p className="mt-1 text-[10px] text-[#92978c]">
                  {count} thoughtfully selected{" "}
                  {count === 1 ? "item" : "items"}
                </p>
              </div>

              <Link
                href="/shop"
                className="inline-flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#62775c] transition hover:text-[#26372b]"
              >
                Find more
                <ArrowRight size={14} />
              </Link>
            </div>

            <div className="grid grid-cols-2 items-start gap-x-3 gap-y-10 sm:gap-x-5 sm:gap-y-12 lg:grid-cols-3 lg:gap-x-7 lg:gap-y-14 xl:grid-cols-4">
              {products.map((product) => (
                <article
                  key={product.id}
                  className="min-w-0"
                >
                  <ProductCard product={product} />

                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <button
                      onClick={() => handleAddToBag(product)}
                      disabled={!product.inStock}
                      className="flex h-10 flex-1 items-center justify-center gap-2 bg-[#304b38] px-3 text-[9px] font-semibold uppercase tracking-[0.1em] text-white transition hover:bg-[#405d46] disabled:cursor-not-allowed disabled:bg-[#a5ada1]"
                    >
                      <ShoppingBag size={13} />
                      {product.inStock ? "Add to bag" : "Unavailable"}
                    </button>

                    <button
                      onClick={() =>
                        handleRemove(product.id)
                      }
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="flex h-10 items-center justify-center gap-2 border border-[#dedfd6] px-3 text-[9px] font-semibold uppercase tracking-[0.08em] text-[#8a756c] transition hover:border-[#c99c90] hover:bg-[#fbf1ed] hover:text-[#9c5145]"
                    >
                      <Trash2 size={13} />
                      <span className="sm:hidden">Remove</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      <section className="border-t border-[#e5e6de] bg-[#f3f3ec]">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-4 px-5 py-7 text-center sm:flex-row sm:px-8 sm:text-left lg:px-14">
          <div className="flex items-center gap-3 text-[#71816e]">
            <Leaf size={17} strokeWidth={1.4} />
            <span className="text-[10px] tracking-[0.04em]">
              Thoughtful choices, saved for the right moment.
            </span>
          </div>

          <Link
            href="/shop"
            className="text-[9px] font-semibold uppercase tracking-[0.13em] text-[#62775c] transition hover:text-[#26372b]"
          >
            Explore more <span className="ml-1">→</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
