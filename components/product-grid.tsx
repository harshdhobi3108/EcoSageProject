
"use client";

import { ProductCard } from "./product-card";
import { Leaf, Search } from "lucide-react";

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

interface ProductGridProps {
  products: Product[];
  loading: boolean;
  // Retained for compatibility with existing page usage.
  showFilters?: boolean;
}

export function ProductGrid({
  products,
  loading,
}: ProductGridProps) {
  if (loading) {
    return (
      <div
        className="grid grid-cols-2 items-start gap-x-3 gap-y-9 sm:gap-x-5 sm:gap-y-12 lg:grid-cols-3 lg:gap-x-7 lg:gap-y-14 xl:grid-cols-4"
        aria-label="Loading products"
      >
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="min-w-0 animate-pulse">
            <div className="aspect-[4/4.6] bg-[#EEF0E9]" />

            <div className="space-y-3 pt-4">
              <div className="h-2 w-1/3 bg-[#E8EBE3]" />
              <div className="h-4 w-4/5 bg-[#E8EBE3]" />
              <div className="h-3 w-3/5 bg-[#E8EBE3]" />
              <div className="mt-5 h-8 w-2/5 bg-[#E8EBE3]" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!Array.isArray(products) || products.length === 0) {
    return (
      <div className="border-y border-[#E7E9E2] px-5 py-16 text-center sm:py-20">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EFF2EB] text-[#71866C]">
          <Leaf className="h-5 w-5" strokeWidth={1.5} />
        </div>

        <h3 className="mt-5 font-serif text-2xl text-[#293F2F]">
          Nothing in the collection yet
        </h3>

        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#858E81]">
          Our collection will be available here soon. Please check back
          again.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 items-stretch gap-x-3 gap-y-10 sm:gap-x-5 sm:gap-y-12 md:grid-cols-3 lg:gap-x-7 lg:gap-y-14 xl:grid-cols-4">
      {products.map((product) => (
        <div key={product.id} className="min-w-0">
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  );
}
