
"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  ArrowLeft,
  ArrowRight,
  Package,
  ShoppingBag,
  Search,
  SlidersHorizontal,
  CalendarDays,
  CreditCard,
  Truck,
  CheckCircle2,
  Clock3,
  XCircle,
  Leaf,
  RefreshCw,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Receipt,
  Download,
  FileText,
  X,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface OrderItem {
  productId: string;
  name: string;
  image?: string;
  price: number;
  quantity: number;
}

interface Order {
  _id: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string | null;

  // Invoice information
  invoiceNumber?: string | null;
  invoiceIssuedAt?: string | null;

  items: OrderItem[];
  subtotal: number;
  shipping: number;
  discount: number;
  promoCode?: string;
  total: number;
  currency: string;
  paymentStatus: "pending" | "paid" | "failed";
  orderStatus:
    | "pending"
    | "confirmed"
    | "processing"
    | "shipped"
    | "delivered"
    | "cancelled";
  createdAt: string;
  updatedAt: string;
}

interface Pagination {
  currentPage: number;
  limit: number;
  totalOrders: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

const EMPTY_PAGINATION: Pagination = {
  currentPage: 1,
  limit: 10,
  totalOrders: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

const currencyFormat = (amount: number, currency = "INR") =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(amount || 0);

const dateFormat = (date: string) => {
  if (!date) return "Date unavailable";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
};

const statusDetails = {
  pending: {
    label: "Awaiting confirmation",
    className: "bg-amber-50 text-amber-700 border-amber-200",
    icon: Clock3,
  },
  confirmed: {
    label: "Confirmed",
    className: "bg-blue-50 text-blue-700 border-blue-200",
    icon: CheckCircle2,
  },
  processing: {
    label: "Processing",
    className: "bg-indigo-50 text-indigo-700 border-indigo-200",
    icon: Package,
  },
  shipped: {
    label: "Shipped",
    className: "bg-violet-50 text-violet-700 border-violet-200",
    icon: Truck,
  },
  delivered: {
    label: "Delivered",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    icon: CheckCircle2,
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-red-50 text-red-700 border-red-200",
    icon: XCircle,
  },
};

const paymentDetails = {
  pending: {
    label: "Payment pending",
    className: "text-amber-700",
  },
  paid: {
    label: "Paid",
    className: "text-emerald-700",
  },
  failed: {
    label: "Payment failed",
    className: "text-red-700",
  },
};

function OrderSkeleton() {
  return (
    <div className="animate-pulse border border-[#e6e7df] bg-white p-5 sm:p-7">
      <div className="flex justify-between gap-4">
        <div className="space-y-3">
          <div className="h-3 w-28 bg-[#eceee8]" />
          <div className="h-5 w-40 bg-[#eceee8]" />
        </div>
        <div className="h-7 w-24 bg-[#eceee8]" />
      </div>

      <div className="mt-7 flex gap-3">
        <div className="h-16 w-16 bg-[#eceee8]" />
        <div className="h-16 w-16 bg-[#eceee8]" />
        <div className="h-16 w-16 bg-[#eceee8]" />
      </div>

      <div className="mt-7 h-px bg-[#eceee8]" />
      <div className="mt-5 h-4 w-32 bg-[#eceee8]" />
    </div>
  );
}

export default function OrdersPage() {
  const router = useRouter();
  const { getToken, isLoaded, isSignedIn } = useAuth();

  const [orders, setOrders] = useState<Order[]>([]);
  const [pagination, setPagination] =
    useState<Pagination>(EMPTY_PAGINATION);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [orderStatus, setOrderStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [page, setPage] = useState(1);

  // Invoice download states
  const [downloadingOrderId, setDownloadingOrderId] = useState<string | null>(
    null
  );
  const [invoiceErrors, setInvoiceErrors] = useState<
    Record<string, string>
  >({});

  const fetchOrders = useCallback(async () => {
    if (!isLoaded) return;

    if (!isSignedIn) {
      setOrders([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const token = await getToken();

      if (!token) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });

      if (orderStatus) {
        params.set("orderStatus", orderStatus);
      }

      if (paymentStatus) {
        params.set("paymentStatus", paymentStatus);
      }

      if (search.trim()) {
        params.set("search", search.trim());
      }

      const response = await fetch(
        `${API_URL}/api/orders?${params.toString()}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          cache: "no-store",
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to load your orders."
        );
      }

      setOrders(Array.isArray(data.orders) ? data.orders : []);
      setPagination(data.pagination || EMPTY_PAGINATION);
    } catch (err) {
      console.error("Order history error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading your orders."
      );

      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [
    getToken,
    isLoaded,
    isSignedIn,
    page,
    orderStatus,
    paymentStatus,
    search,
  ]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Download a customer's invoice PDF.
  const handleDownloadInvoice = useCallback(
    async (order: Order) => {
      if (order.paymentStatus !== "paid") {
        return;
      }

      if (!order.invoiceNumber || !order.invoiceIssuedAt) {
        setInvoiceErrors((previous) => ({
          ...previous,
          [order._id]:
            "Invoice details are not available yet. Refresh your orders.",
        }));
        return;
      }

      try {
        setDownloadingOrderId(order._id);

        setInvoiceErrors((previous) => {
          const next = { ...previous };
          delete next[order._id];
          return next;
        });

        const token = await getToken();

        if (!token) {
          throw new Error("Your session has expired. Please sign in again.");
        }

        const response = await fetch(
          `${API_URL}/api/invoices/${encodeURIComponent(order._id)}/pdf`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          }
        );

        if (!response.ok) {
          const data = await response.json().catch(() => ({
            message: "Unable to generate your invoice.",
          }));

          throw new Error(
            data.message || "Unable to download your invoice."
          );
        }

        const pdfBlob = await response.blob();

        if (!pdfBlob.size) {
          throw new Error("The invoice PDF is empty. Please try again.");
        }

        const downloadUrl = window.URL.createObjectURL(pdfBlob);
        const link = document.createElement("a");

        const safeInvoiceNumber = order.invoiceNumber.replace(
          /[^a-zA-Z0-9-_]/g,
          "-"
        );

        link.href = downloadUrl;
        link.download = `${safeInvoiceNumber}.pdf`;

        document.body.appendChild(link);
        link.click();
        link.remove();

        window.setTimeout(() => {
          window.URL.revokeObjectURL(downloadUrl);
        }, 1000);
      } catch (err) {
        console.error("Invoice download error:", err);

        setInvoiceErrors((previous) => ({
          ...previous,
          [order._id]:
            err instanceof Error
              ? err.message
              : "Something went wrong while downloading your invoice.",
        }));
      } finally {
        setDownloadingOrderId(null);
      }
    },
    [getToken]
  );

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const clearFilters = () => {
    setOrderStatus("");
    setPaymentStatus("");
    setSearch("");
    setSearchInput("");
    setPage(1);
  };

  const hasFilters = Boolean(
    orderStatus || paymentStatus || search
  );

  const totalPaid = orders
    .filter((order) => order.paymentStatus === "paid")
    .reduce((sum, order) => sum + order.total, 0);

  if (!isLoaded) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#faf9f6]">
        <Loader2 className="animate-spin text-[#526d4e]" size={28} />
      </main>
    );
  }

  if (!isSignedIn) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf9f6] px-5">
        <div className="max-w-md text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#edf0e8] text-[#536e50]">
            <ShoppingBag size={30} strokeWidth={1.3} />
          </div>

          <p className="mt-7 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#82927a]">
            Your EcoSage account
          </p>

          <h1 className="mt-3 text-3xl tracking-[-0.05em]">
            Your orders await.
          </h1>

          <p className="mt-4 text-sm leading-7 text-[#898e84]">
            Sign in to view your purchases, payment information
            and delivery updates.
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
      {/* Page heading */}
      <section className="border-b border-[#e8e8e0] bg-[#f3f3ec]">
        <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-16 lg:px-14">
          <Link
            href="/profile"
            className="mb-8 inline-flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.13em] text-[#83917c] transition hover:text-[#304b38]"
          >
            <ArrowLeft size={13} />
            My account
          </Link>

          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div>
              <div className="mb-5 flex items-center gap-3">
                <span className="h-px w-8 bg-[#819477]" />
                <span className="text-[9px] font-semibold uppercase tracking-[0.23em] text-[#819078]">
                  Your EcoSage journey
                </span>
              </div>

              <h1 className="text-[43px] font-normal leading-[1.05] tracking-[-0.065em] sm:text-[58px]">
                Your orders
                <span className="ml-3 italic text-[#84947c]">history.</span>
              </h1>

              <p className="mt-4 max-w-lg text-[12px] leading-6 text-[#858b80] sm:text-[13px]">
                Every thoughtful purchase, together in one place.
                Follow your orders from confirmation to delivery.
              </p>
            </div>

            <Link
              href="/shop"
              className="group inline-flex h-12 items-center justify-center gap-4 self-start bg-[#304b38] px-6 text-[9px] font-semibold uppercase tracking-[0.13em] text-white transition hover:bg-[#405d46] md:self-auto"
            >
              Continue shopping
              <ArrowRight
                size={15}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 sm:py-14 lg:px-14">
        {/* Overview */}
        <div className="mb-9 grid grid-cols-2 gap-px border border-[#e6e7df] bg-[#e6e7df] lg:grid-cols-3">
          <div className="bg-[#faf9f6] p-5 sm:p-7">
            <div className="flex items-center gap-2 text-[#84947c]">
              <Package size={16} />
              <span className="text-[9px] font-semibold uppercase tracking-[0.13em]">
                Total orders
              </span>
            </div>
            <p className="mt-4 text-[29px] font-normal tracking-[-0.05em] tabular-nums">
              {loading ? "—" : pagination.totalOrders}
            </p>
            <p className="mt-1 text-[10px] text-[#92978c]">
              All your purchases
            </p>
          </div>

          <div className="bg-[#faf9f6] p-5 sm:p-7">
            <div className="flex items-center gap-2 text-[#84947c]">
              <CreditCard size={16} />
              <span className="text-[9px] font-semibold uppercase tracking-[0.13em]">
                Paid on this page
              </span>
            </div>
            <p className="mt-4 text-[25px] font-normal tracking-[-0.05em] tabular-nums sm:text-[29px]">
              {loading ? "—" : currencyFormat(totalPaid)}
            </p>
            <p className="mt-1 text-[10px] text-[#92978c]">
              Successfully paid orders
            </p>
          </div>

          <div className="col-span-2 bg-[#faf9f6] p-5 sm:p-7 lg:col-span-1">
            <div className="flex items-center gap-2 text-[#84947c]">
              <Leaf size={16} />
              <span className="text-[9px] font-semibold uppercase tracking-[0.13em]">
                Shop thoughtfully
              </span>
            </div>
            <p className="mt-4 text-[18px] font-normal tracking-[-0.035em]">
              Made for conscious living.
            </p>
            <p className="mt-2 text-[10px] leading-5 text-[#92978c]">
              Thank you for choosing more considered everyday essentials.
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-7 border border-[#e5e6de] bg-[#f3f3ec] p-4 sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <SlidersHorizontal size={15} className="text-[#71816e]" />
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.12em]">
              Find an order
            </h2>
          </div>

          <form
            onSubmit={handleSearch}
            className="grid gap-3 md:grid-cols-[1fr_190px_190px_auto]"
          >
            <div className="relative">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#92978c]"
              />
              <input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search by order ID..."
                className="h-11 w-full border border-[#dedfd6] bg-[#faf9f6] pl-10 pr-3 text-[11px] outline-none transition focus:border-[#8fa087]"
              />
            </div>

            <select
              value={orderStatus}
              onChange={(event) => {
                setOrderStatus(event.target.value);
                setPage(1);
              }}
              className="h-11 border border-[#dedfd6] bg-[#faf9f6] px-3 text-[11px] outline-none focus:border-[#8fa087]"
            >
              <option value="">All order statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>

            <select
              value={paymentStatus}
              onChange={(event) => {
                setPaymentStatus(event.target.value);
                setPage(1);
              }}
              className="h-11 border border-[#dedfd6] bg-[#faf9f6] px-3 text-[11px] outline-none focus:border-[#8fa087]"
            >
              <option value="">All payment statuses</option>
              <option value="pending">Payment pending</option>
              <option value="paid">Paid</option>
              <option value="failed">Payment failed</option>
            </select>

            <button
              type="submit"
              className="flex h-11 items-center justify-center gap-2 bg-[#304b38] px-6 text-[9px] font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-[#405d46]"
            >
              <Search size={14} />
              Search
            </button>
          </form>

          {hasFilters && (
            <button
              onClick={clearFilters}
              className="mt-4 inline-flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.1em] text-[#8b756c] transition hover:text-[#9c5145]"
            >
              <X size={13} />
              Clear all filters
            </button>
          )}
        </div>

        {/* Orders heading */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-[21px] font-normal tracking-[-0.04em]">
              Order history
            </h2>
            <p className="mt-1 text-[10px] text-[#92978c]">
              {loading
                ? "Loading your purchases..."
                : `${pagination.totalOrders} order${pagination.totalOrders === 1 ? "" : "s"} found`}
            </p>
          </div>

          <button
            onClick={fetchOrders}
            disabled={loading}
            className="inline-flex h-10 items-center gap-2 border border-[#dedfd6] px-4 text-[9px] font-semibold uppercase tracking-[0.1em] text-[#65765e] transition hover:bg-[#edf0e8] disabled:opacity-50"
          >
            <RefreshCw
              size={13}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div className="space-y-4">
            <OrderSkeleton />
            <OrderSkeleton />
            <OrderSkeleton />
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="border border-[#eadbd4] bg-[#fbf1ed] px-6 py-10 text-center">
            <XCircle size={27} className="mx-auto text-[#a66b5c]" />
            <h3 className="mt-4 text-[17px] font-medium">
              We couldn't load your orders.
            </h3>
            <p className="mt-2 text-[11px] text-[#956f65]">
              {error}
            </p>
            <button
              onClick={fetchOrders}
              className="mt-6 bg-[#304b38] px-6 py-3 text-[9px] font-semibold uppercase tracking-[0.12em] text-white hover:bg-[#405d46]"
            >
              Try again
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && orders.length === 0 && (
          <div className="border border-[#e5e6de] bg-[#f3f3ec] px-6 py-16 text-center sm:py-20">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#e7ebe2] text-[#657c60]">
              {hasFilters ? (
                <Search size={29} strokeWidth={1.3} />
              ) : (
                <ShoppingBag size={29} strokeWidth={1.3} />
              )}
            </div>

            <p className="mt-7 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#82927a]">
              {hasFilters ? "No matching purchases" : "A fresh beginning"}
            </p>

            <h3 className="mt-3 text-[28px] font-normal tracking-[-0.05em]">
              {hasFilters
                ? "No orders found."
                : "Your story starts here."}
            </h3>

            <p className="mx-auto mt-3 max-w-sm text-[11px] leading-6 text-[#92978c]">
              {hasFilters
                ? "Try another search or clear your filters to see your orders."
                : "You haven't placed an order yet. Discover thoughtful essentials made for everyday living."}
            </p>

            {hasFilters ? (
              <button
                onClick={clearFilters}
                className="mt-7 border border-[#cfd7ca] px-7 py-3 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#536d4e] transition hover:bg-[#e7ebe2]"
              >
                Clear filters
              </button>
            ) : (
              <Link
                href="/shop"
                className="mt-7 inline-flex h-12 items-center gap-3 bg-[#304b38] px-7 text-[9px] font-semibold uppercase tracking-[0.13em] text-white transition hover:bg-[#405d46]"
              >
                Explore the collection
                <ArrowRight size={15} />
              </Link>
            )}
          </div>
        )}

        {/* Order cards */}
        {!loading && !error && orders.length > 0 && (
          <div className="space-y-5">
            {orders.map((order) => {
              const status =
                statusDetails[order.orderStatus] ||
                statusDetails.pending;

              const payment =
                paymentDetails[order.paymentStatus] ||
                paymentDetails.pending;

              const StatusIcon = status.icon;

              const hasInvoice = Boolean(
                order.paymentStatus === "paid" &&
                  order.invoiceNumber &&
                  order.invoiceIssuedAt
              );

              const isDownloading =
                downloadingOrderId === order._id;

              const invoiceError = invoiceErrors[order._id];

              return (
                <article
                  key={order._id}
                  className="border border-[#e5e6de] bg-white transition hover:border-[#cbd5c5]"
                >
                  <div className="flex flex-col justify-between gap-5 border-b border-[#e9eae4] bg-[#f7f7f2] p-5 sm:flex-row sm:items-center sm:px-7">
                    <div className="grid grid-cols-2 gap-x-8 gap-y-4 sm:flex sm:flex-wrap sm:gap-10">
                      <div>
                        <p className="text-[8px] font-semibold uppercase tracking-[0.14em] text-[#969b91]">
                          Order placed
                        </p>
                        <div className="mt-2 flex items-center gap-2 text-[11px] font-medium">
                          <CalendarDays size={13} className="text-[#81917b]" />
                          {dateFormat(order.createdAt)}
                        </div>
                      </div>

                      <div>
                        <p className="text-[8px] font-semibold uppercase tracking-[0.14em] text-[#969b91]">
                          Order reference
                        </p>
                        <p className="mt-2 max-w-[190px] truncate text-[10px] font-medium text-[#52694d]">
                          {order.razorpayOrderId}
                        </p>
                      </div>

                      <div>
                        <p className="text-[8px] font-semibold uppercase tracking-[0.14em] text-[#969b91]">
                          Total amount
                        </p>
                        <p className="mt-2 text-[12px] font-semibold tabular-nums">
                          {currencyFormat(order.total, order.currency)}
                        </p>
                      </div>
                    </div>

                    <div
                      className={`inline-flex w-fit items-center gap-2 border px-3 py-2 text-[9px] font-semibold ${status.className}`}
                    >
                      <StatusIcon size={13} />
                      {status.label}
                    </div>
                  </div>

                  <div className="p-5 sm:p-7">
                    <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                      <div className="min-w-0 flex-1">
                        <div className="mb-4 flex items-center justify-between gap-3">
                          <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#899581]">
                            Products in this order
                          </p>
                          <p className="text-[9px] text-[#92978c]">
                            {order.items.length} product
                            {order.items.length === 1 ? "" : "s"}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          {order.items.slice(0, 4).map((item, index) => (
                            <div
                              key={`${item.productId}-${index}`}
                              className="group relative h-[67px] w-[67px] overflow-hidden border border-[#e8e9e2] bg-[#f3f3ec]"
                              title={`${item.name} × ${item.quantity}`}
                            >
                              {item.image ? (
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="h-full w-full object-cover"
                                  loading="lazy"
                                />
                              ) : (
                                <div className="flex h-full items-center justify-center text-[#82927a]">
                                  <Package size={22} />
                                </div>
                              )}

                              <span className="absolute bottom-0 right-0 bg-[#304b38] px-1.5 py-0.5 text-[8px] text-white">
                                ×{item.quantity}
                              </span>
                            </div>
                          ))}

                          {order.items.length > 4 && (
                            <div className="flex h-[67px] w-[67px] items-center justify-center border border-dashed border-[#cfd7ca] bg-[#f3f3ec] text-[11px] font-medium text-[#65765e]">
                              +{order.items.length - 4}
                            </div>
                          )}
                        </div>

                        <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1">
                          {order.items.slice(0, 2).map((item, index) => (
                            <span
                              key={`${item.productId}-${index}`}
                              className="max-w-[210px] truncate text-[10px] text-[#737e70]"
                            >
                              {item.name}
                            </span>
                          ))}

                          {order.items.length > 2 && (
                            <span className="text-[10px] text-[#92978c]">
                              and {order.items.length - 2} more
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col gap-4 border-t border-[#e9eae4] pt-5 lg:min-w-[230px] lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
                        <div>
                          <p className="text-[8px] font-semibold uppercase tracking-[0.13em] text-[#969b91]">
                            Payment
                          </p>
                          <p className={`mt-2 flex items-center gap-2 text-[11px] font-medium ${payment.className}`}>
                            <CreditCard size={14} />
                            {payment.label}
                          </p>
                        </div>

                        <Link
                          href={`/orders/${order._id}`}
                          className="group flex h-11 items-center justify-between gap-4 bg-[#304b38] px-4 text-[9px] font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-[#405d46]"
                        >
                          View order details
                          <ArrowRight
                            size={14}
                            className="transition-transform group-hover:translate-x-1"
                          />
                        </Link>
                      </div>
                    </div>

                    {/* Invoice section: only paid orders */}
                    {order.paymentStatus === "paid" && (
                      <div className="mt-6 border-t border-[#e9eae4] pt-5">
                        {hasInvoice ? (
                          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex min-w-0 items-start gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf2e9] text-[#526d4e]">
                                <Receipt size={18} />
                              </div>

                              <div className="min-w-0">
                                <p className="text-[9px] font-semibold uppercase tracking-[0.13em] text-[#82927a]">
                                  Invoice available
                                </p>
                                <p className="mt-1 break-all font-mono text-[11px] font-semibold text-[#304b38]">
                                  {order.invoiceNumber}
                                </p>
                                <p className="mt-1 text-[10px] text-[#92978c]">
                                  Issued on {dateFormat(order.invoiceIssuedAt!)}
                                </p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleDownloadInvoice(order)}
                              disabled={isDownloading}
                              className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 border border-[#304b38] bg-[#304b38] px-5 text-[9px] font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-[#405d46] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                            >
                              {isDownloading ? (
                                <>
                                  <Loader2
                                    size={14}
                                    className="animate-spin"
                                  />
                                  Preparing PDF...
                                </>
                              ) : (
                                <>
                                  <Download size={14} />
                                  Download invoice
                                </>
                              )}
                            </button>
                          </div>
                        ) : (
                          <div className="flex flex-col gap-3 rounded-xl border border-[#e8e9df] bg-[#f7f7f2] p-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-start gap-3">
                              <FileText
                                size={18}
                                className="mt-0.5 shrink-0 text-[#82927a]"
                              />
                              <div>
                                <p className="text-[11px] font-semibold text-[#52694d]">
                                  Invoice is being prepared
                                </p>
                                <p className="mt-1 text-[10px] leading-5 text-[#92978c]">
                                  Your payment is confirmed. Invoice details
                                  are not available yet.
                                </p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={fetchOrders}
                              disabled={loading}
                              className="inline-flex h-9 shrink-0 items-center justify-center gap-2 border border-[#d9ded3] px-4 text-[9px] font-semibold uppercase tracking-[0.1em] text-[#62775c] transition hover:bg-[#edf0e8] disabled:opacity-50"
                            >
                              <RefreshCw size={12} />
                              Refresh
                            </button>
                          </div>
                        )}

                        {invoiceError && (
                          <div
                            role="alert"
                            className="mt-3 flex items-start gap-2 rounded-lg border border-[#eadbd4] bg-[#fbf1ed] p-3 text-[10px] leading-5 text-[#956f65]"
                          >
                            <XCircle
                              size={14}
                              className="mt-0.5 shrink-0"
                            />
                            <span>{invoiceError}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {!loading && !error && pagination.totalPages > 1 && (
          <div className="mt-9 flex flex-col justify-between gap-4 border-t border-[#e5e6de] pt-6 sm:flex-row sm:items-center">
            <p className="text-[10px] text-[#92978c]">
              Page {pagination.currentPage} of {pagination.totalPages}
              <span className="mx-2">·</span>
              {pagination.totalOrders} total orders
            </p>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((current) => current - 1)}
                disabled={!pagination.hasPreviousPage}
                className="flex h-10 items-center gap-2 border border-[#dedfd6] px-4 text-[9px] font-semibold uppercase tracking-[0.1em] text-[#62775c] transition hover:bg-[#edf0e8] disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronLeft size={14} />
                Previous
              </button>

              <button
                onClick={() => setPage((current) => current + 1)}
                disabled={!pagination.hasNextPage}
                className="flex h-10 items-center gap-2 border border-[#dedfd6] px-4 text-[9px] font-semibold uppercase tracking-[0.1em] text-[#62775c] transition hover:bg-[#edf0e8] disabled:cursor-not-allowed disabled:opacity-30"
              >
                Next
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Footer reassurance */}
      <section className="border-t border-[#e5e6de] bg-[#f3f3ec]">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-4 px-5 py-7 text-center sm:flex-row sm:px-8 sm:text-left lg:px-14">
          <div className="flex items-center gap-3 text-[#71816e]">
            <Leaf size={17} strokeWidth={1.4} />
            <span className="text-[10px] tracking-[0.04em]">
              Thank you for making thoughtful choices.
            </span>
          </div>

          <Link
            href="/shop"
            className="text-[9px] font-semibold uppercase tracking-[0.13em] text-[#62775c] transition hover:text-[#26372b]"
          >
            Discover more <span className="ml-1">→</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
