
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { SignedIn, SignedOut, SignIn, useAuth } from "@clerk/nextjs";
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Box,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock3,
  Leaf,
  Loader2,
  Package,
  Recycle,
  ShieldCheck,
  ShoppingBag,
  Sprout,
  Truck,
  Wallet,
  AlertCircle,
  Info,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface Sustainability {
  materials: {
    name: string;
    description: string;
  }[];
  packaging: {
    type: string;
    recyclable: boolean;
    reusable: boolean;
    description: string;
  } | null;
  certifications: {
    name: string;
    issuer: string;
  }[];
}

interface PurchasedProduct {
  productId: string;
  name: string;
  image: string;
  category: string;
  brand: string;
  ecoScore: number | null;
  quantityPurchased: number;
  totalSpent: number;
  sustainability: Sustainability;
  hasPurchaseSnapshot: boolean;
}

interface RecentOrder {
  orderId: string;
  date: string;
  total: number;
  currency: string;
  items: {
    name: string;
    quantity: number;
  }[];
}

interface EcoImpactData {
  summary: {
    completedOrders: number;
    totalUnits: number;
    uniqueProducts: number;
    productsWithEcoScore: number;
    productsWithVerifiedDetails: number;
    totalSpent: number;
    currency: string;
  };
  products: PurchasedProduct[];
  recentOrders: RecentOrder[];
}

const formatCurrency = (
  amount: number,
  currency = "INR"
) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount || 0);

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

function MetricCard({
  icon: Icon,
  label,
  value,
  description,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  description: string;
}) {
  return (
    <div className="rounded-[22px] border border-[#e7e9e1] bg-white p-5 transition hover:border-[#cbd7c5] hover:shadow-[0_12px_30px_rgba(35,59,44,0.045)] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-[#edf2eb] text-[#426044]">
          <Icon size={20} strokeWidth={1.7} />
        </div>
        <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#9aa293]">
          Your account
        </span>
      </div>

      <p className="mt-6 text-3xl font-semibold tracking-[-0.045em] text-[#294633]">
        {value}
      </p>

      <h3 className="mt-1 text-sm font-semibold text-[#405343]">
        {label}
      </h3>

      <p className="mt-1 text-[11px] leading-5 text-[#93998e]">
        {description}
      </p>
    </div>
  );
}

function ProductCard({
  product,
}: {
  product: PurchasedProduct;
}) {
  const [expanded, setExpanded] = useState(false);

  const hasMaterials =
    product.sustainability.materials.length > 0;

  const hasCertifications =
    product.sustainability.certifications.length > 0;

  const hasPackaging =
    product.sustainability.packaging !== null;

  const hasVerifiedDetails =
    hasMaterials || hasCertifications || hasPackaging;

  return (
    <article className="overflow-hidden rounded-[23px] border border-[#e7e9e1] bg-white transition hover:border-[#cbd7c5]">
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start sm:p-5">
        <div className="h-24 w-full shrink-0 overflow-hidden rounded-[16px] bg-[#f1f2ec] sm:h-24 sm:w-24">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-[#8a9a83]">
              <Leaf size={27} />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {product.category && (
              <span className="rounded-full bg-[#f0f3ed] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-[#71836b]">
                {product.category}
              </span>
            )}

            {product.hasPurchaseSnapshot && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#edf3e9] px-2.5 py-1 text-[9px] font-semibold text-[#55734f]">
                <ShieldCheck size={11} />
                Purchase details saved
              </span>
            )}
          </div>

          <h3 className="mt-2 text-base font-semibold tracking-tight text-[#304735]">
            {product.name}
          </h3>

          {product.brand && (
            <p className="mt-1 text-xs text-[#92998d]">
              {product.brand}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="text-xs text-[#788675]">
              Purchased{" "}
              <strong className="font-semibold text-[#405343]">
                {product.quantityPurchased}{" "}
                {product.quantityPurchased === 1 ? "unit" : "units"}
              </strong>
            </span>

            <span className="text-xs text-[#788675]">
              Total spent{" "}
              <strong className="font-semibold text-[#405343]">
                {formatCurrency(product.totalSpent)}
              </strong>
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end">
          <div className="text-left sm:text-right">
            <p className="text-[9px] font-semibold uppercase tracking-[0.13em] text-[#9aa293]">
              Eco score
            </p>

            {product.ecoScore !== null ? (
              <p className="mt-1 text-2xl font-semibold tracking-tight text-[#52734c]">
                {product.ecoScore}
                <span className="ml-0.5 text-xs font-medium text-[#8c9a85]">
                  /100
                </span>
              </p>
            ) : (
              <p className="mt-2 text-xs text-[#a0a59b]">
                Not available
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => setExpanded(value => !value)}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#e4e9df] px-3 text-[10px] font-semibold text-[#587052] transition hover:bg-[#f0f4ed]"
          >
            {expanded ? "Less details" : "View details"}
            {expanded ? (
              <ChevronUp size={14} />
            ) : (
              <ChevronDown size={14} />
            )}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-[#eff0eb] bg-[#fbfcf9] p-5">
          {!hasVerifiedDetails ? (
            <div className="flex items-start gap-3 rounded-xl border border-[#e8e9e1] bg-white p-4">
              <Info
                size={17}
                className="mt-0.5 shrink-0 text-[#89957f]"
              />
              <div>
                <p className="text-xs font-semibold text-[#52634f]">
                  No verified sustainability details available
                </p>
                <p className="mt-1 text-[11px] leading-5 text-[#92998d]">
                  Verified materials, packaging and certification
                  information has not been recorded for this purchase.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-3">
              {hasMaterials && (
                <div className="rounded-xl border border-[#e7e9e1] bg-white p-4">
                  <div className="flex items-center gap-2 text-[#55734f]">
                    <Leaf size={16} />
                    <h4 className="text-xs font-semibold">
                      Verified materials
                    </h4>
                  </div>

                  <div className="mt-3 space-y-3">
                    {product.sustainability.materials.map(
                      (material, index) => (
                        <div key={`${material.name}-${index}`}>
                          <p className="text-xs font-semibold text-[#405343]">
                            {material.name}
                          </p>
                          {material.description && (
                            <p className="mt-1 text-[10px] leading-5 text-[#8b9486]">
                              {material.description}
                            </p>
                          )}
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

              {hasPackaging && (
                <div className="rounded-xl border border-[#e7e9e1] bg-white p-4">
                  <div className="flex items-center gap-2 text-[#55734f]">
                    <Recycle size={16} />
                    <h4 className="text-xs font-semibold">
                      Verified packaging
                    </h4>
                  </div>

                  <p className="mt-3 text-xs font-semibold text-[#405343]">
                    {product.sustainability.packaging?.type ||
                      "Packaging details"}
                  </p>

                  <div className="mt-3 space-y-2">
                    {product.sustainability.packaging?.recyclable && (
                      <p className="flex items-center gap-2 text-[10px] text-[#68805f]">
                        <CheckCircle2 size={13} />
                        Recyclable
                      </p>
                    )}

                    {product.sustainability.packaging?.reusable && (
                      <p className="flex items-center gap-2 text-[10px] text-[#68805f]">
                        <CheckCircle2 size={13} />
                        Reusable
                      </p>
                    )}
                  </div>

                  {product.sustainability.packaging?.description && (
                    <p className="mt-3 text-[10px] leading-5 text-[#8b9486]">
                      {product.sustainability.packaging.description}
                    </p>
                  )}
                </div>
              )}

              {hasCertifications && (
                <div className="rounded-xl border border-[#e7e9e1] bg-white p-4">
                  <div className="flex items-center gap-2 text-[#55734f]">
                    <BadgeCheck size={16} />
                    <h4 className="text-xs font-semibold">
                      Verified certifications
                    </h4>
                  </div>

                  <div className="mt-3 space-y-3">
                    {product.sustainability.certifications.map(
                      (certification, index) => (
                        <div
                          key={`${certification.name}-${index}`}
                        >
                          <p className="text-xs font-semibold text-[#405343]">
                            {certification.name}
                          </p>
                          {certification.issuer && (
                            <p className="mt-1 text-[10px] text-[#8b9486]">
                              Issued by {certification.issuer}
                            </p>
                          )}
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {!product.hasPurchaseSnapshot && (
            <p className="mt-4 text-[10px] leading-5 text-[#9a927d]">
              This order was placed before purchase-time sustainability
              snapshots were introduced. Historical sustainability
              details cannot be confirmed.
            </p>
          )}
        </div>
      )}
    </article>
  );
}

export default function EcoImpactPage() {
  const { getToken, isLoaded } = useAuth();

  const [data, setData] = useState<EcoImpactData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadEcoImpact = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = await getToken();

      if (!token) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      const response = await fetch(`${API_URL}/api/eco-impact`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to load your Eco Impact."
        );
      }

      setData({
        summary: result.summary,
        products: result.products || [],
        recentOrders: result.recentOrders || [],
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    if (isLoaded) {
      loadEcoImpact();
    }
  }, [isLoaded, loadEcoImpact]);

  return (
    <main className="min-h-screen bg-[#f8f8f4] px-4 py-9 text-[#263d2e] sm:px-6 sm:py-14">
      <SignedOut>
        <div className="mx-auto flex min-h-[65vh] max-w-md items-center justify-center">
          <div className="w-full rounded-[26px] border border-[#e7e9e1] bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf2eb] text-[#426044]">
                <Sprout size={25} />
              </div>

              <h1 className="text-2xl font-semibold tracking-tight">
                Your Eco Impact
              </h1>

              <p className="mt-2 text-xs leading-6 text-[#92998d]">
                Sign in to view your purchase history and
                product sustainability information.
              </p>
            </div>

            <SignIn routing="hash" />
          </div>
        </div>
      </SignedOut>

      <SignedIn>
        <div className="mx-auto max-w-6xl">
          {/* HEADER */}
          <div className="mb-8">
            <Link
              href="/profile"
              className="mb-7 inline-flex items-center gap-2 text-xs font-medium text-[#788675] transition hover:text-[#294633]"
            >
              <ArrowLeft size={15} />
              Back to profile
            </Link>

            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <span className="h-px w-7 bg-[#81917b]" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#778673]">
                    EcoSage / Your journey
                  </span>
                </div>

                <h1 className="text-3xl font-semibold tracking-[-0.05em] sm:text-4xl">
                  My Eco Impact.
                </h1>

                <p className="mt-2 max-w-xl text-sm leading-6 text-[#858d80]">
                  A clear view of your completed purchases and the
                  sustainability information available for those products.
                </p>
              </div>

              <button
                type="button"
                onClick={loadEcoImpact}
                disabled={loading}
                className="inline-flex h-11 items-center justify-center gap-2 self-start rounded-xl border border-[#dfe5da] bg-white px-4 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#526d4e] transition hover:bg-[#edf3e9] disabled:opacity-50 sm:self-auto"
              >
                <Clock3
                  size={14}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh data
              </button>
            </div>
          </div>

          {/* LOADING */}
          {loading && (
            <div className="flex min-h-[330px] flex-col items-center justify-center rounded-[25px] border border-[#e7e9e1] bg-white">
              <Loader2
                size={27}
                className="animate-spin text-[#66815f]"
              />
              <p className="mt-4 text-sm font-medium text-[#52634f]">
                Preparing your Eco Impact...
              </p>
              <p className="mt-1 text-xs text-[#9aa293]">
                Loading your completed purchases.
              </p>
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="rounded-[24px] border border-[#eadbd5] bg-white p-7 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f8eeeb] text-[#a65e50]">
                <AlertCircle size={22} />
              </div>

              <h2 className="mt-4 text-lg font-semibold">
                We couldn't load your dashboard.
              </h2>

              <p className="mt-2 text-xs text-[#92998d]">
                {error}
              </p>

              <button
                type="button"
                onClick={loadEcoImpact}
                className="mt-6 h-11 rounded-xl bg-[#294633] px-6 text-[10px] font-semibold uppercase tracking-[0.1em] text-white transition hover:bg-[#3a5942]"
              >
                Try again
              </button>
            </div>
          )}

          {/* DATA */}
          {!loading && !error && data && (
            <>
              {/* SUMMARY HERO */}
              <section className="relative overflow-hidden rounded-[27px] bg-[#243b2c] p-6 text-white sm:p-9">
                <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border border-white/[0.08]" />
                <div className="pointer-events-none absolute -right-1 -top-12 h-44 w-44 rounded-full border border-white/[0.08]" />

                <div className="relative max-w-2xl">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.08] text-[#c8d8bf]">
                    <Sprout size={24} />
                  </div>

                  <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#bdcbb9]">
                    Your purchase record
                  </p>

                  <h2 className="mt-2 text-2xl font-semibold tracking-[-0.035em] sm:text-3xl">
                    Conscious choices, clearly documented.
                  </h2>

                  <p className="mt-3 max-w-xl text-xs leading-6 text-white/65">
                    This dashboard reflects paid and delivered orders.
                    Product details are shown only where information
                    was recorded and verified.
                  </p>
                </div>

                <div className="relative mt-8 flex flex-wrap gap-3 border-t border-white/15 pt-5">
                  <div className="rounded-xl border border-white/10 bg-white/[0.07] px-4 py-3">
                    <p className="text-[9px] uppercase tracking-[0.15em] text-white/50">
                      Completed orders
                    </p>
                    <p className="mt-1 text-xl font-semibold">
                      {data.summary.completedOrders}
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-white/[0.07] px-4 py-3">
                    <p className="text-[9px] uppercase tracking-[0.15em] text-white/50">
                      Purchased units
                    </p>
                    <p className="mt-1 text-xl font-semibold">
                      {data.summary.totalUnits}
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-white/[0.07] px-4 py-3">
                    <p className="text-[9px] uppercase tracking-[0.15em] text-white/50">
                      Product types
                    </p>
                    <p className="mt-1 text-xl font-semibold">
                      {data.summary.uniqueProducts}
                    </p>
                  </div>
                </div>
              </section>

              {/* METRICS */}
              <section className="mt-7">
                <div className="mb-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#81917b]">
                    Purchase overview
                  </p>
                  <h2 className="mt-1 text-xl font-semibold tracking-tight">
                    Your numbers
                  </h2>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <MetricCard
                    icon={Package}
                    label="Completed orders"
                    value={data.summary.completedOrders}
                    description="Paid orders marked as delivered."
                  />

                  <MetricCard
                    icon={ShoppingBag}
                    label="Total units"
                    value={data.summary.totalUnits}
                    description="Product units across completed orders."
                  />

                  <MetricCard
                    icon={Leaf}
                    label="Products with eco score"
                    value={data.summary.productsWithEcoScore}
                    description="Purchased products with a recorded eco score."
                  />

                  <MetricCard
                    icon={BadgeCheck}
                    label="Verified product details"
                    value={data.summary.productsWithVerifiedDetails}
                    description="Products with at least one verified sustainability detail."
                  />
                </div>
              </section>

              {/* SPENDING */}
              <section className="mt-5 rounded-[22px] border border-[#e7e9e1] bg-white p-5 sm:p-6">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#edf2eb] text-[#426044]">
                    <Wallet size={21} />
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#92998d]">
                      Completed purchase value
                    </p>
                    <p className="mt-1 text-2xl font-semibold tracking-tight text-[#294633]">
                      {formatCurrency(data.summary.totalSpent)}
                    </p>
                  </div>
                </div>
              </section>

              {/* PRODUCTS */}
              <section className="mt-11">
                <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#81917b]">
                      Your purchase history
                    </p>
                    <h2 className="mt-1 text-xl font-semibold tracking-tight">
                      Products you've purchased
                    </h2>
                    <p className="mt-1 text-xs leading-5 text-[#92998d]">
                      Product-level information from your completed orders.
                    </p>
                  </div>

                  <span className="text-xs text-[#899384]">
                    {data.products.length} unique products
                  </span>
                </div>

                {data.products.length === 0 ? (
                  <div className="rounded-[24px] border border-dashed border-[#dce2d7] bg-white px-6 py-14 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf2eb] text-[#66815f]">
                      <ShoppingBag size={24} />
                    </div>

                    <h3 className="mt-5 text-base font-semibold">
                      Your journey starts here.
                    </h3>

                    <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-[#92998d]">
                      Once a paid order is delivered, its products
                      will appear here with available sustainability details.
                    </p>

                    <Link
                      href="/shop"
                      className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-[#294633] px-5 text-[10px] font-semibold uppercase tracking-[0.1em] text-white transition hover:bg-[#3a5942]"
                    >
                      Explore the shop
                      <ArrowUpRight size={14} />
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {data.products.map(product => (
                      <ProductCard
                        key={product.productId}
                        product={product}
                      />
                    ))}
                  </div>
                )}
              </section>

              {/* RECENT ORDERS */}
              <section className="mt-11">
                <div className="mb-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#81917b]">
                    Order activity
                  </p>
                  <h2 className="mt-1 text-xl font-semibold tracking-tight">
                    Recently completed orders
                  </h2>
                </div>

                {data.recentOrders.length === 0 ? (
                  <div className="rounded-[22px] border border-[#e7e9e1] bg-white p-8 text-center">
                    <Truck
                      size={23}
                      className="mx-auto text-[#83947c]"
                    />
                    <p className="mt-3 text-sm font-medium text-[#52634f]">
                      No delivered orders yet.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-hidden rounded-[22px] border border-[#e7e9e1] bg-white">
                    {data.recentOrders.map((order, index) => (
                      <div
                        key={order.orderId}
                        className={`flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between ${
                          index !== 0 ? "border-t border-[#eff0eb]" : ""
                        }`}
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf2eb] text-[#55734f]">
                            <Package size={18} />
                          </div>

                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#405343]">
                              Order #{order.orderId.slice(-8).toUpperCase()}
                            </p>

                            <p className="mt-1 text-[10px] text-[#92998d]">
                              {formatDate(order.date)}
                            </p>

                            <p className="mt-2 text-[10px] leading-5 text-[#7f8b7b]">
                              {order.items
                                .map(
                                  item =>
                                    `${item.name} × ${item.quantity}`
                                )
                                .join(" · ")}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#edf3e9] px-2.5 py-1 text-[9px] font-semibold text-[#55734f]">
                            <CheckCircle2 size={11} />
                            Delivered
                          </span>

                          <p className="text-sm font-semibold text-[#304735]">
                            {formatCurrency(order.total, order.currency)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* TRANSPARENCY NOTE */}
              <section className="mt-9 rounded-[22px] border border-[#e2e7dc] bg-[#f0f4ed] p-5 sm:p-6">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#55734f]">
                    <ShieldCheck size={19} />
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-[#405343]">
                      Transparency matters.
                    </h3>

                    <p className="mt-2 text-xs leading-6 text-[#788675]">
                      EcoSage displays sustainability details only when
                      they are marked as verified in the product record
                      at the time of purchase. An unavailable detail is
                      not treated as proof of an environmental benefit.
                      Eco scores are displayed as recorded product scores,
                      not as measured carbon or resource savings.
                    </p>
                  </div>
                </div>
              </section>

              {/* BOTTOM LINK */}
              <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-[#e5e7df] pt-6 sm:flex-row">
                <p className="text-xs text-[#92998d]">
                  Every purchase has a story. Keep yours transparent.
                </p>

                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#55714f] transition hover:text-[#294633]"
                >
                  Continue exploring
                  <ArrowUpRight size={15} />
                </Link>
              </div>
            </>
          )}
        </div>
      </SignedIn>
    </main>
  );
}
