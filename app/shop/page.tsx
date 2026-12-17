
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  Check,
  Leaf,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
  Sparkles,
} from "lucide-react";

import { ProductGrid } from "@/components/product-grid";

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

export default function ShopPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortBy, setSortBy] = useState("featured");
  const [inStockOnly, setInStockOnly] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchProducts() {
      try {
        const response = await fetch("/api/products", {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await response.json();
        setProducts(Array.isArray(data) ? data : []);
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Error fetching products:", error);
          setProducts([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchProducts();

    return () => controller.abort();
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(
        products
          .map((product) => product.category?.trim())
          .filter((category): category is string => Boolean(category))
      )
    );

    return ["All", ...unique.sort((a, b) => a.localeCompare(b))];
  }, [products]);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (activeCategory !== "All") {
      result = result.filter(
        (product) => product.category === activeCategory
      );
    }

    if (search.trim()) {
      const query = search.trim().toLowerCase();

      result = result.filter((product) => {
        const searchableFields = [
          product.name,
          product.description,
          product.category,
          product.brand,
          ...(product.tags ?? []),
        ];

        return searchableFields.some((value) =>
          String(value ?? "").toLowerCase().includes(query)
        );
      });
    }

    if (inStockOnly) {
      result = result.filter((product) => product.inStock);
    }

    switch (sortBy) {
      case "price-low":
        result.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
        break;

      case "price-high":
        result.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
        break;

      case "eco-score":
        result.sort(
          (a, b) => (b.ecoScore ?? 0) - (a.ecoScore ?? 0)
        );
        break;

      case "name":
        result.sort((a, b) =>
          (a.name ?? "").localeCompare(b.name ?? "")
        );
        break;

      case "featured":
      default:
        break;
    }

    return result;
  }, [products, activeCategory, search, sortBy, inStockOnly]);

  const hasActiveFilters =
    search.trim() !== "" ||
    activeCategory !== "All" ||
    sortBy !== "featured" ||
    inStockOnly;

  const clearFilters = () => {
    setSearch("");
    setActiveCategory("All");
    setSortBy("featured");
    setInStockOnly(false);
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#FCFBF8] text-[#263B2E]">

      {/* EDITORIAL HERO */}
      <section className="relative border-b border-[#E8E9E1]">
        <div className="mx-auto max-w-[1600px] px-5 pb-12 pt-12 sm:px-8 sm:pb-16 sm:pt-16 lg:px-14 lg:pb-20 lg:pt-20">

          <div className="grid items-end gap-9 lg:grid-cols-[1.35fr_0.65fr] lg:gap-16">

            <div>
              <div className="mb-6 flex items-center gap-3 sm:mb-8">
                <span className="h-px w-8 bg-[#71866D]" />
                <span className="text-[9px] font-semibold uppercase tracking-[0.25em] text-[#71866D] sm:text-[10px]">
                  The EcoSage collection
                </span>
              </div>

              <h1 className="max-w-[920px] font-serif text-[43px] font-normal leading-[1.04] tracking-[-0.055em] text-[#263B2E] sm:text-[60px] lg:text-[76px] xl:text-[88px]">
                A better way
                <br />
                <span className="text-[#899681]">
                  to everyday living.
                </span>
              </h1>
            </div>

            <div className="max-w-[390px] lg:justify-self-end lg:pb-2">
              <p className="text-[13px] leading-[1.9] text-[#747D70] sm:text-[14px]">
                Discover thoughtful essentials designed to bring a more
                considered approach to everyday life. Less excess, more
                intention, and products worth choosing.
              </p>

              <a
                href="#collection"
                className="mt-7 inline-flex items-center gap-3 border-b border-[#879681] pb-2 text-[10px] font-semibold uppercase tracking-[0.17em] text-[#344C37] transition-colors hover:text-[#879681]"
              >
                Explore the collection
                <ArrowDownRight size={15} strokeWidth={1.5} />
              </a>
            </div>

          </div>

          <div className="mt-12 grid grid-cols-2 border-t border-[#E6E8DF] pt-5 sm:mt-16 sm:grid-cols-3 sm:pt-6">

            <div className="flex items-center gap-2.5">
              <Leaf size={15} strokeWidth={1.5} className="text-[#7C8E74]" />
              <span className="text-[9px] tracking-wide text-[#7D8679] sm:text-[10px]">
                Thoughtful essentials
              </span>
            </div>

            <div className="hidden items-center justify-center gap-2.5 sm:flex">
              <Sparkles size={14} strokeWidth={1.5} className="text-[#7C8E74]" />
              <span className="text-[10px] tracking-wide text-[#7D8679]">
                Considered choices
              </span>
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <ShoppingBag size={14} strokeWidth={1.5} className="text-[#7C8E74]" />
              <span className="text-[9px] tracking-wide text-[#7D8679] sm:text-[10px]">
                Everyday living
              </span>
            </div>

          </div>
        </div>
      </section>

      {/* COLLECTION */}
      <section
        id="collection"
        className="mx-auto max-w-[1600px] scroll-mt-20 px-5 py-12 sm:px-8 sm:py-16 lg:px-14 lg:py-20"
      >

        {/* COLLECTION HEADER */}
        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-px w-6 bg-[#71866D]" />
              <p className="text-[9px] font-semibold uppercase tracking-[0.23em] text-[#84907E]">
                Find your favourites
              </p>
            </div>

            <h2 className="mt-3 font-serif text-[31px] font-normal tracking-[-0.04em] text-[#293D30] sm:text-[40px]">
              Shop the collection
            </h2>

            <p className="mt-2 text-[11px] leading-6 text-[#858B80] sm:text-xs">
              Everyday essentials, chosen with intention.
            </p>
          </div>

          <div className="hidden items-center gap-2 pb-2 text-[11px] text-[#7D8679] sm:flex">
            <ShoppingBag size={14} strokeWidth={1.5} />
            <span>
              {loading ? "Loading collection" : `${filteredProducts.length} products`}
            </span>
          </div>
        </div>

        {/* CATEGORY NAVIGATION */}
        <div className="mt-9 border-y border-[#E7E9E1] py-4 sm:mt-11 sm:py-5">
          <div className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:px-0">
            <div className="flex w-max items-center gap-2">
              {categories.map((category) => {
                const active = activeCategory === category;

                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    aria-pressed={active}
                    className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-sm border px-4 text-[10px] font-medium transition-all duration-200 sm:h-11 sm:px-5 sm:text-[11px] ${
                      active
                        ? "border-[#304B38] bg-[#304B38] text-white"
                        : "border-[#E7E9E1] bg-transparent text-[#707B6D] hover:border-[#9DAE96] hover:bg-[#F4F5EF] hover:text-[#304B38]"
                    }`}
                  >
                    {active && <Check size={12} strokeWidth={2} />}
                    {category}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* FILTER TOOLBAR */}
        <div className="grid gap-4 border-b border-[#E7E9E1] py-5 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-6 sm:py-6">

          {/* Search */}
          <div className="relative w-full sm:max-w-[390px]">
            <Search
              size={16}
              strokeWidth={1.5}
              className="absolute left-0 top-1/2 -translate-y-1/2 text-[#899484]"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products, brands and more..."
              aria-label="Search products"
              className="h-11 w-full border-0 border-b border-[#DDE1D7] bg-transparent pl-7 pr-9 text-[12px] text-[#344437] outline-none transition-colors placeholder:text-[#9BA295] focus:border-[#60785C]"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-1 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center text-[#858D80] hover:text-[#304B38]"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Sorting and stock */}
          <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">

            <label className="inline-flex cursor-pointer items-center gap-2.5 text-[10px] text-[#747E70] sm:text-[11px]">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(event) => setInStockOnly(event.target.checked)}
                className="h-3.5 w-3.5 accent-[#304B38]"
              />
              Available products only
            </label>

            <div className="flex h-11 items-center gap-2.5 border border-[#E4E6DD] bg-white px-3.5 sm:px-4">
              <SlidersHorizontal
                size={14}
                strokeWidth={1.5}
                className="text-[#788675]"
              />

              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
                aria-label="Sort products"
                className="max-w-[155px] cursor-pointer bg-transparent text-[10px] text-[#4D5D4D] outline-none sm:max-w-none sm:text-[11px]"
              >
                <option value="featured">Featured</option>
                <option value="price-low">Price: Low to high</option>
                <option value="price-high">Price: High to low</option>
                <option value="eco-score">Highest eco score</option>
                <option value="name">Name: A to Z</option>
              </select>
            </div>
          </div>
        </div>

        {/* RESULTS HEADER */}
        <div className="flex min-h-[65px] items-center justify-between gap-3">
          <div>
            <p className="text-[10px] text-[#858D80] sm:text-[11px]">
              {loading
                ? "Preparing your collection..."
                : search.trim()
                  ? `Showing results for "${search.trim()}"`
                  : activeCategory !== "All"
                    ? `Browsing ${activeCategory}`
                    : "Discover something thoughtful"}
            </p>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex shrink-0 items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#667B60] transition-colors hover:text-[#304B38]"
            >
              Clear filters
              <X size={12} />
            </button>
          )}
        </div>

        {/* PRODUCT GRID */}
        {loading ? (
          <div
            className="grid grid-cols-2 items-start gap-x-3 gap-y-10 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-8"
            aria-label="Loading products"
            aria-busy="true"
          >
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="aspect-[4/4.8] bg-[#EEF0E9]" />
                <div className="mt-4 h-2.5 w-1/3 bg-[#EAEAE2]" />
                <div className="mt-3 h-4 w-3/4 bg-[#EAEAE2]" />
                <div className="mt-4 h-3 w-1/2 bg-[#EAEAE2]" />
              </div>
            ))}
          </div>
        ) : (
          <ProductGrid
            products={filteredProducts}
            loading={false}
            showFilters={false}
          />
        )}

        {/* COLLECTION FOOTER */}
        {!loading && filteredProducts.length > 0 && (
          <div className="mt-14 flex flex-col items-center border-t border-[#E7E9E1] pt-7 text-center sm:mt-16 sm:pt-9">
            <Leaf size={17} strokeWidth={1.4} className="text-[#84947D]" />

            <p className="mt-3 font-serif text-lg text-[#304536]">
              Thoughtful choices, everyday.
            </p>

            <p className="mt-1 text-[10px] text-[#92988C] sm:text-[11px]">
              You're viewing {filteredProducts.length} of {products.length} products.
            </p>
          </div>
        )}
      </section>

      {/* BRAND PHILOSOPHY */}
      <section className="border-t border-[#E7E7DF] bg-[#F2F2EB]">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-7 px-5 py-12 sm:px-8 sm:py-16 md:flex-row md:items-center md:justify-between lg:px-14 lg:py-[72px]">

          <div className="max-w-[680px]">
            <div className="flex items-center gap-2">
              <span className="h-px w-6 bg-[#71866D]" />
              <p className="text-[9px] font-semibold uppercase tracking-[0.23em] text-[#84907E]">
                The EcoSage philosophy
              </p>
            </div>

            <h2 className="mt-4 font-serif text-[29px] leading-[1.2] tracking-[-0.035em] text-[#304536] sm:text-[39px]">
              Good choices should feel
              <span className="text-[#87947D]"> good in every way.</span>
            </h2>

            <p className="mt-4 max-w-[540px] text-[12px] leading-[1.9] text-[#7B8477] sm:text-[13px]">
              We believe everyday shopping can be more thoughtful. Explore
              products that encourage a simpler, more considered way of living.
            </p>
          </div>

          <Link
            href="/about"
            className="inline-flex w-fit shrink-0 items-center gap-3 border-b border-[#899681] pb-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#405A43] transition-colors hover:text-[#879477]"
          >
            Discover our story
            <ArrowRight size={15} strokeWidth={1.5} />
          </Link>
        </div>
      </section>

    </main>
  );
}
