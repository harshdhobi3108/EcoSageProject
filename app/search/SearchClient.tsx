
"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ProductCard } from "@/components/product-card";
import { searchProducts, categories } from "@/lib/products";
import {
  Search,
  ArrowRight,
  ArrowUpRight,
  SlidersHorizontal,
  X,
  Leaf,
  RotateCcw,
  Sparkles,
  PackageSearch,
} from "lucide-react";

const sortOptions = [
  { value: "relevance", label: "Recommended" },
  { value: "price-low", label: "Price: Low to high" },
  { value: "price-high", label: "Price: High to low" },
  { value: "eco-score", label: "Highest eco score" },
  { value: "name", label: "Name: A to Z" },
];

export default function SearchClient() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState("relevance");
  const [filterCategory, setFilterCategory] = useState("all");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    setSearchQuery(initialQuery);
  }, [initialQuery]);

  const results = useMemo(() => {
    let items = [...searchProducts(searchQuery)];

    if (filterCategory !== "all") {
      items = items.filter(
        (product) => product.category === filterCategory
      );
    }

    items.sort((a, b) => {
      switch (sortBy) {
        case "price-low":
          return a.price - b.price;
        case "price-high":
          return b.price - a.price;
        case "eco-score":
          return b.ecoScore - a.ecoScore;
        case "name":
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

    return items;
  }, [searchQuery, sortBy, filterCategory]);

  const hasQuery = searchQuery.trim().length > 0;
  const hasActiveFilters =
    filterCategory !== "all" || sortBy !== "relevance";

  const clearFilters = () => {
    setFilterCategory("all");
    setSortBy("relevance");
  };

  const clearAll = () => {
    setSearchQuery("");
    clearFilters();
  };

  const handleSearchSubmit = (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#faf9f6] text-[#26372b]">

      {/* Dark search introduction */}
      <section className="relative overflow-hidden bg-[#20382b] text-[#f7f6ef]">
        <div className="pointer-events-none absolute -right-28 -top-40 h-[520px] w-[520px] rounded-full border border-white/[0.07]" />
        <div className="pointer-events-none absolute -right-12 -top-24 h-[360px] w-[360px] rounded-full border border-white/[0.07]" />
        <div className="pointer-events-none absolute bottom-[-180px] left-[35%] h-[360px] w-[360px] rounded-full bg-[#829477]/10 blur-3xl" />

        <div className="relative mx-auto max-w-[1440px] px-5 pb-16 pt-14 sm:px-8 sm:pb-20 sm:pt-20 lg:px-14 lg:pt-24">
          <div className="grid items-end gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-16">

            <div className="max-w-[590px]">
              <div className="mb-7 flex items-center gap-3">
                <span className="h-px w-8 bg-[#a7b39b]" />
                <span className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#b8c2af]">
                  Find your everyday better
                </span>
              </div>

              <h1 className="max-w-[570px] text-[47px] font-normal leading-[1.02] tracking-[-0.065em] sm:text-[62px] lg:text-[76px]">
                What are you
                <span className="block font-normal italic text-[#b4c2a8]">
                  looking for?
                </span>
              </h1>

              <p className="mt-7 max-w-[390px] text-[13px] leading-7 text-[#d0d6cb]/70 sm:text-sm">
                Find considered essentials for a more thoughtful
                everyday. Start with a product, a category, or an idea.
              </p>
            </div>

            <div className="w-full pb-1">
              <form
                onSubmit={handleSearchSubmit}
                className="group flex min-h-[68px] items-center border border-white/20 bg-white/[0.07] px-4 transition-colors focus-within:border-[#c1d0b4] focus-within:bg-white/[0.1] sm:px-5"
              >
                <Search
                  size={20}
                  strokeWidth={1.5}
                  className="shrink-0 text-[#bdc9b5]"
                />

                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search products, materials, essentials..."
                  aria-label="Search products"
                  className="h-[66px] min-w-0 flex-1 bg-transparent px-4 text-[13px] text-white outline-none placeholder:text-white/45 sm:text-sm"
                />

                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="mr-3 text-white/50 transition hover:text-white"
                  >
                    <X size={17} />
                  </button>
                )}

                <button
                  type="submit"
                  aria-label="Submit search"
                  className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#dce4d4] text-[#263d2d] transition hover:bg-white"
                >
                  <ArrowRight size={18} />
                </button>
              </form>

              <div className="mt-4 flex items-center justify-between gap-4 text-[10px] text-white/50">
                <span className="flex items-center gap-2">
                  <Leaf size={13} />
                  Thoughtful choices start here
                </span>
                <span className="hidden sm:block">
                  {results.length} {results.length === 1 ? "result" : "results"}
                </span>
              </div>
            </div>

          </div>
        </div>

        <div className="relative border-t border-white/10">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-14">
            <span className="text-[9px] uppercase tracking-[0.2em] text-white/45">
              A more considered way to shop
            </span>
            <span className="text-[10px] text-white/45">
              Explore less. Choose better.
            </span>
          </div>
        </div>
      </section>

      {/* Category discovery */}
      {!hasQuery && (
        <section className="mx-auto max-w-[1440px] px-5 pb-14 pt-14 sm:px-8 sm:pb-16 sm:pt-20 lg:px-14">
          <div className="mb-7 flex items-end justify-between gap-5">
            <div>
              <p className="mb-3 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#82917c]">
                Start somewhere
              </p>
              <h2 className="text-[27px] font-normal tracking-[-0.05em] text-[#26372b] sm:text-[34px]">
                Explore by category
              </h2>
            </div>

            {filterCategory !== "all" && (
              <button
                type="button"
                onClick={() => setFilterCategory("all")}
                className="mb-1 flex items-center gap-2 text-[10px] font-medium text-[#71836c] transition hover:text-[#26372b]"
              >
                Clear selection
                <X size={13} />
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((category, index) => {
              const selected = filterCategory === category;

              return (
                <button
                  key={category}
                  type="button"
                  onClick={() =>
                    setFilterCategory(selected ? "all" : category)
                  }
                  className={`group relative flex min-h-[150px] flex-col justify-between overflow-hidden border p-5 text-left transition-all duration-300 sm:min-h-[175px] sm:p-6 ${
                    selected
                      ? "border-[#304b38] bg-[#304b38] text-white"
                      : "border-[#e7e7df] bg-[#f1f1e9] text-[#26372b] hover:border-[#aeb9a7] hover:bg-[#e9ede4]"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <span
                      className={`text-[9px] font-medium tracking-[0.15em] ${
                        selected ? "text-white/55" : "text-[#929b8c]"
                      }`}
                    >
                      0{index + 1}
                    </span>

                    <ArrowUpRight
                      size={17}
                      strokeWidth={1.4}
                      className={`transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 ${
                        selected ? "text-white" : "text-[#809078]"
                      }`}
                    />
                  </div>

                  <div>
                    <span
                      className={`mb-2 block text-[9px] uppercase tracking-[0.15em] ${
                        selected ? "text-white/55" : "text-[#929b8c]"
                      }`}
                    >
                      Discover
                    </span>
                    <span className="block text-[17px] font-normal tracking-[-0.035em] sm:text-[20px]">
                      {category}
                    </span>
                  </div>

                  <span
                    className={`absolute -bottom-10 -right-4 text-[100px] font-light leading-none tracking-[-0.1em] transition-transform duration-500 group-hover:-translate-y-2 ${
                      selected ? "text-white/[0.06]" : "text-[#304b38]/[0.045]"
                    }`}
                    aria-hidden="true"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Product discovery */}
      <section className="mx-auto max-w-[1440px] px-5 pb-20 pt-12 sm:px-8 sm:pb-24 lg:px-14">
        <div className="border-t border-[#e5e6de] pt-9">

          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <div className="mb-3 flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#819477]" />
                <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#84917d]">
                  The collection
                </span>
              </div>

              <h2 className="max-w-[700px] text-[29px] font-normal leading-tight tracking-[-0.05em] text-[#26372b] sm:text-[37px]">
                {hasQuery ? (
                  <>
                    Results for{" "}
                    <span className="italic text-[#84947c]">
                      &ldquo;{searchQuery.trim()}&rdquo;
                    </span>
                  </>
                ) : filterCategory !== "all" ? (
                  filterCategory
                ) : (
                  "Thoughtful finds for everyday life."
                )}
              </h2>

              <p className="mt-3 text-[11px] text-[#92978c]">
                Showing {results.length}{" "}
                {results.length === 1 ? "product" : "products"}
                {filterCategory !== "all" && ` in ${filterCategory}`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setShowFilters(!showFilters)}
                className={`flex h-11 items-center gap-2 border px-4 text-[10px] font-medium transition ${
                  showFilters
                    ? "border-[#304b38] bg-[#304b38] text-white"
                    : "border-[#dedfd6] text-[#536451] hover:border-[#9ba995]"
                }`}
              >
                <SlidersHorizontal size={14} />
                Filters
                {hasActiveFilters && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#9fb295]" />
                )}
              </button>

              <label className="flex h-11 items-center gap-3 border border-[#dedfd6] px-3">
                <span className="text-[9px] uppercase tracking-[0.12em] text-[#92978c]">
                  Sort
                </span>
                <select
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value)}
                  aria-label="Sort products"
                  className="max-w-[150px] cursor-pointer bg-transparent text-[10px] text-[#465644] outline-none"
                >
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {/* Filter controls */}
          {showFilters && (
            <div className="mt-7 grid gap-5 border border-[#e5e6de] bg-white/60 p-5 sm:grid-cols-[1fr_auto] sm:items-end sm:p-6">
              <div>
                <label
                  htmlFor="search-category"
                  className="mb-3 block text-[9px] font-semibold uppercase tracking-[0.16em] text-[#82917c]"
                >
                  Product category
                </label>

                <select
                  id="search-category"
                  value={filterCategory}
                  onChange={(event) => setFilterCategory(event.target.value)}
                  className="h-11 w-full border border-[#e2e4dc] bg-[#faf9f6] px-3 text-[11px] text-[#465644] outline-none focus:border-[#9eae99] sm:max-w-[360px]"
                >
                  <option value="all">All categories</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={clearFilters}
                disabled={!hasActiveFilters}
                className="flex h-11 items-center justify-center gap-2 text-[10px] font-medium text-[#71816e] transition hover:text-[#26372b] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <RotateCcw size={13} />
                Reset filters
              </button>
            </div>
          )}

          {/* Active filter chips */}
          {hasActiveFilters && (
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[9px] uppercase tracking-[0.15em] text-[#969b90]">
                Active
              </span>

              {filterCategory !== "all" && (
                <button
                  type="button"
                  onClick={() => setFilterCategory("all")}
                  className="flex items-center gap-2 border border-[#dce2d7] bg-[#eff2eb] px-3 py-2 text-[10px] text-[#53694f]"
                >
                  {filterCategory}
                  <X size={12} />
                </button>
              )}

              {sortBy !== "relevance" && (
                <button
                  type="button"
                  onClick={() => setSortBy("relevance")}
                  className="flex items-center gap-2 border border-[#dce2d7] bg-[#eff2eb] px-3 py-2 text-[10px] text-[#53694f]"
                >
                  {sortOptions.find((option) => option.value === sortBy)?.label}
                  <X size={12} />
                </button>
              )}
            </div>
          )}

          {/* Results */}
          {results.length > 0 ? (
            <div className="mt-9 grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-3 xl:grid-cols-4">
              {results.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="flex min-h-[390px] flex-col items-center justify-center border-t border-[#e7e8e0] py-20 text-center">
              <div className="flex h-16 w-16 items-center justify-center border border-[#e4e6dd] bg-white text-[#819078]">
                <PackageSearch size={25} strokeWidth={1.3} />
              </div>

              <p className="mt-7 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#87947f]">
                No matches this time
              </p>

              <h3 className="mt-3 text-[27px] font-normal tracking-[-0.05em] text-[#26372b]">
                Nothing found.
              </h3>

              <p className="mt-3 max-w-[350px] text-[12px] leading-7 text-[#92978c]">
                Try a different search or remove your filters to
                explore more of the collection.
              </p>

              <button
                type="button"
                onClick={clearAll}
                className="mt-7 flex items-center gap-2 bg-[#304b38] px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-[#405b46]"
              >
                Clear search and filters
                <ArrowRight size={14} />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Closing editorial strip */}
      <section className="border-t border-[#e6e7df] bg-[#f1f1e9]">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-5 py-9 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-14">
          <div className="flex items-center gap-3">
            <Sparkles size={16} strokeWidth={1.4} className="text-[#819477]" />
            <p className="text-[12px] text-[#52614e]">
              Small choices can make everyday living more thoughtful.
            </p>
          </div>

          <span className="text-[9px] uppercase tracking-[0.18em] text-[#92978c]">
            EcoSage · Choose with intention
          </span>
        </div>
      </section>
    </main>
  );
}
