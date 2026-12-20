
"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  CreditCard,
  Download,
  FileText,
  MapPin,
  Package,
  PackageCheck,
  RefreshCw,
  ShieldCheck,
  Truck,
  XCircle,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type OrderItem = {
  productId: string;
  name: string;
  image?: string;
  price: number;
  quantity: number;
};

type OrderAddress = {
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  landmark?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  type?: string;
};

type Order = {
  _id: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string | null;

  // Invoice information
  invoiceNumber?: string | null;
  invoiceIssuedAt?: string | null;

  items: OrderItem[];
  address: OrderAddress;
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
};

type ApiResponse = {
  success: boolean;
  message?: string;
  order?: Order;
};

const ORDER_STEPS = [
  {
    key: "pending",
    label: "Order placed",
    description: "Your order has been successfully placed.",
    icon: Package,
  },
  {
    key: "confirmed",
    label: "Order confirmed",
    description: "Your order has been confirmed.",
    icon: CheckCircle2,
  },
  {
    key: "processing",
    label: "Processing",
    description: "Your items are being prepared.",
    icon: RefreshCw,
  },
  {
    key: "shipped",
    label: "Shipped",
    description: "Your order has been handed over for delivery.",
    icon: Truck,
  },
  {
    key: "delivered",
    label: "Delivered",
    description: "Your order has been delivered.",
    icon: PackageCheck,
  },
] as const;

const STATUS_LABELS: Record<string, string> = {
  pending: "Order placed",
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

function formatCurrency(amount: number, currency = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount || 0);
}

function formatDate(date: string) {
  if (!date) return "Date unavailable";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(parsed);
}

function formatDateTime(date: string) {
  if (!date) return "Date unavailable";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
}

function getStatusStyle(status: string) {
  switch (status) {
    case "delivered":
    case "paid":
      return "bg-[#eaf2e8] text-[#355c3e] border-[#d6e5d2]";

    case "shipped":
    case "processing":
    case "confirmed":
      return "bg-[#edf1e9] text-[#536c4c] border-[#dce5d7]";

    case "cancelled":
    case "failed":
      return "bg-[#f8ece9] text-[#a34d40] border-[#efd8d3]";

    default:
      return "bg-[#f5f1e8] text-[#8b744b] border-[#eae1d0]";
  }
}

export default function OrderDetailsPage() {
  const params = useParams<{ orderId: string }>();
  const router = useRouter();
  const { getToken, isLoaded, isSignedIn } = useAuth();

  const orderId = params.orderId;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Invoice download state
  const [downloadingInvoice, setDownloadingInvoice] = useState(false);
  const [invoiceError, setInvoiceError] = useState("");

  const fetchOrder = useCallback(async () => {
    if (!isLoaded) return;

    if (!isSignedIn) {
      setLoading(false);
      setError("Please sign in to view your order details.");
      return;
    }

    if (!orderId) {
      setLoading(false);
      setError("Invalid order reference.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const token = await getToken();

      if (!token) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      const response = await fetch(
        `${API_URL}/api/orders/${encodeURIComponent(orderId)}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          cache: "no-store",
        }
      );

      const data: ApiResponse = await response.json().catch(() => ({
        success: false,
        message: "Unable to read the server response.",
      }));

      if (!response.ok || !data.success || !data.order) {
        throw new Error(
          data.message || "Unable to load this order. Please try again."
        );
      }

      setOrder(data.order);
      setInvoiceError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading your order."
      );
    } finally {
      setLoading(false);
    }
  }, [getToken, isLoaded, isSignedIn, orderId]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  // Download the invoice PDF from the authenticated backend route.
  const handleDownloadInvoice = useCallback(async () => {
    if (!order) return;

    if (order.paymentStatus !== "paid") {
      setInvoiceError("An invoice is available only after successful payment.");
      return;
    }

    if (!order.invoiceNumber || !order.invoiceIssuedAt) {
      setInvoiceError(
        "Invoice details have not been issued for this order yet. Please refresh the order."
      );
      return;
    }

    try {
      setDownloadingInvoice(true);
      setInvoiceError("");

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
          data.message || "Unable to download your invoice. Please try again."
        );
      }

      const pdfBlob = await response.blob();

      if (!pdfBlob.size) {
        throw new Error("The invoice PDF appears to be empty. Please try again.");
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
      setInvoiceError(
        err instanceof Error
          ? err.message
          : "Something went wrong while downloading your invoice."
      );
    } finally {
      setDownloadingInvoice(false);
    }
  }, [getToken, order]);

  const handleBack = () => {
    router.push("/orders");
  };

  if (loading || !isLoaded) {
    return (
      <main className="min-h-screen bg-[#faf9f6] px-5 py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 h-5 w-32 animate-pulse rounded bg-[#e9e8df]" />
          <div className="mb-8 h-12 w-72 max-w-full animate-pulse rounded bg-[#e9e8df]" />

          <div className="grid gap-6 lg:grid-cols-[1fr_350px]">
            <div className="space-y-5">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-36 animate-pulse rounded-2xl border border-[#eeece5] bg-white"
                />
              ))}
            </div>
            <div className="h-72 animate-pulse rounded-2xl bg-[#e9e8df]" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="flex min-h-[75vh] items-center justify-center bg-[#faf9f6] px-5 py-20">
        <div className="w-full max-w-md rounded-3xl border border-[#eeece5] bg-white p-8 text-center shadow-[0_12px_50px_rgba(38,58,45,0.04)] sm:p-10">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#f2f0e9]">
            <Package className="h-7 w-7 text-[#526b50]" />
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-[#263a2d]">
            Order unavailable
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#777b70]">
            {error || "We couldn't find this order."}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={fetchOrder}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#294633] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#1d3527]"
            >
              <RefreshCw className="h-4 w-4" />
              Try again
            </button>

            <Link
              href="/orders"
              className="flex flex-1 items-center justify-center rounded-full border border-[#e8e7df] px-5 py-3 text-sm font-medium text-[#294633] transition hover:bg-[#f7f7f1]"
            >
              My orders
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const currentStepIndex = ORDER_STEPS.findIndex(
    (step) => step.key === order.orderStatus
  );

  const isCancelled = order.orderStatus === "cancelled";
  const isPaid = order.paymentStatus === "paid";
  const hasInvoice = Boolean(
    isPaid && order.invoiceNumber && order.invoiceIssuedAt
  );

  return (
    <main className="min-h-screen bg-[#faf9f6] pb-20 pt-28 text-[#263a2d]">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
        {/* Breadcrumb */}
        <button
          onClick={handleBack}
          className="group mb-8 inline-flex items-center gap-2 text-sm font-medium text-[#777b70] transition hover:text-[#294633]"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          Back to my orders
        </button>

        {/* Page heading */}
        <div className="mb-9 flex flex-col justify-between gap-5 border-b border-[#e9e7df] pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#84947c]">
              Your EcoSage purchase
            </p>

            <h1 className="text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
              Order details
            </h1>

            <p className="mt-3 text-sm text-[#85877d]">
              Placed on {formatDateTime(order.createdAt)}
            </p>
          </div>

          <div className="sm:text-right">
            <p className="text-xs uppercase tracking-[0.14em] text-[#85877d]">
              Order reference
            </p>
            <p className="mt-2 break-all font-mono text-sm font-medium text-[#294633]">
              #{order._id}
            </p>
          </div>
        </div>

        {/* Status overview */}
        <section className="mb-7 overflow-hidden rounded-3xl border border-[#e9e8df] bg-white">
          <div className="flex flex-col justify-between gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="flex items-start gap-4">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                  isCancelled
                    ? "bg-[#f8ece9] text-[#a34d40]"
                    : "bg-[#edf2e9] text-[#496649]"
                }`}
              >
                {isCancelled ? (
                  <XCircle className="h-6 w-6" />
                ) : order.orderStatus === "delivered" ? (
                  <PackageCheck className="h-6 w-6" />
                ) : (
                  <Truck className="h-6 w-6" />
                )}
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#85877d]">
                  Current order status
                </p>
                <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#294633]">
                  {STATUS_LABELS[order.orderStatus] || order.orderStatus}
                </h2>
                <p className="mt-1 text-sm text-[#85877d]">
                  {isCancelled
                    ? "This order is currently marked as cancelled."
                    : order.orderStatus === "delivered"
                    ? "Your order has reached its destination."
                    : "You can follow the latest available order status below."}
                </p>
              </div>
            </div>

            <span
              className={`inline-flex w-fit items-center rounded-full border px-4 py-2 text-xs font-semibold capitalize ${getStatusStyle(
                order.orderStatus
              )}`}
            >
              {STATUS_LABELS[order.orderStatus] || order.orderStatus}
            </span>
          </div>

          {/* Tracking timeline */}
          <div className="border-t border-[#eeece5] bg-[#fdfdfb] px-6 py-8 sm:px-8">
            <div className="mb-7 flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-[#294633]">
                Order progress
              </h3>
              <span className="text-xs text-[#99998e]">
                Based on latest order status
              </span>
            </div>

            {isCancelled ? (
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#efd8d3] bg-[#f8ece9] text-[#a34d40]">
                  <XCircle className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#a34d40]">
                    Order cancelled
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[#85877d]">
                    The order is marked as cancelled in our system.
                  </p>
                </div>
              </div>
            ) : (
              <div className="relative">
                {ORDER_STEPS.map((step, index) => {
                  const completed = index < currentStepIndex;
                  const active = index === currentStepIndex;
                  const Icon = step.icon;

                  return (
                    <div
                      key={step.key}
                      className="relative flex min-h-[76px] gap-4 last:min-h-0"
                    >
                      {index !== ORDER_STEPS.length - 1 && (
                        <div
                          className={`absolute left-[19px] top-10 h-[calc(100%-24px)] w-px ${
                            completed
                              ? "bg-[#819779]"
                              : "bg-[#e6e6dc]"
                          }`}
                        />
                      )}

                      <div
                        className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border ${
                          completed
                            ? "border-[#71866d] bg-[#71866d] text-white"
                            : active
                            ? "border-[#294633] bg-[#294633] text-white shadow-[0_0_0_5px_rgba(41,70,51,0.08)]"
                            : "border-[#e6e6dc] bg-white text-[#a5a69b]"
                        }`}
                      >
                        {completed ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <Icon className="h-4 w-4" />
                        )}
                      </div>

                      <div className="pb-7 pt-1">
                        <p
                          className={`text-sm font-semibold ${
                            completed || active
                              ? "text-[#294633]"
                              : "text-[#a0a095]"
                          }`}
                        >
                          {step.label}
                          {active && (
                            <span className="ml-2 rounded-full bg-[#edf2e9] px-2 py-1 text-[10px] font-semibold text-[#526b50]">
                              Current
                            </span>
                          )}
                        </p>

                        <p className="mt-1 text-xs leading-5 text-[#929387]">
                          {step.description}
                        </p>

                        {active && (
                          <p className="mt-2 text-[11px] font-medium text-[#71866d]">
                            Last updated: {formatDateTime(order.updatedAt)}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Main content */}
        <div className="grid items-start gap-7 lg:grid-cols-[1fr_350px]">
          <div className="space-y-7">
            {/* Products */}
            <section className="rounded-3xl border border-[#e9e8df] bg-white p-6 sm:p-8">
              <div className="mb-6 flex items-center justify-between gap-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#84947c]">
                    Your purchase
                  </p>
                  <h2 className="mt-2 text-xl font-semibold tracking-tight">
                    Items ordered
                  </h2>
                </div>

                <span className="rounded-full bg-[#f3f4ed] px-3 py-1.5 text-xs font-medium text-[#63745d]">
                  {order.items.length}{" "}
                  {order.items.length === 1 ? "item" : "items"}
                </span>
              </div>

              <div className="divide-y divide-[#eeece5]">
                {order.items.map((item, index) => (
                  <div
                    key={`${item.productId}-${index}`}
                    className="flex gap-4 py-5 first:pt-0 last:pb-0"
                  >
                    <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-[#f4f3ed] sm:h-28 sm:w-24">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="96px"
                          className="object-cover"
                          unoptimized
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <Package className="h-7 w-7 text-[#9ca694]" />
                        </div>
                      )}
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 py-1 sm:flex-row sm:items-center">
                      <div className="min-w-0">
                        <h3 className="line-clamp-2 text-sm font-semibold leading-6 text-[#294633] sm:text-base">
                          {item.name}
                        </h3>
                        <p className="mt-2 text-xs text-[#8c8e82]">
                          Quantity: {item.quantity}
                        </p>
                        <p className="mt-1 text-xs text-[#8c8e82]">
                          Unit price:{" "}
                          {formatCurrency(item.price, order.currency)}
                        </p>
                      </div>

                      <p className="shrink-0 text-sm font-semibold text-[#294633]">
                        {formatCurrency(
                          item.price * item.quantity,
                          order.currency
                        )}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Delivery address */}
            <section className="rounded-3xl border border-[#e9e8df] bg-white p-6 sm:p-8">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f0f2e9] text-[#526b50]">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold tracking-tight">
                    Delivery address
                  </h2>
                  <p className="mt-1 text-xs text-[#8c8e82]">
                    Address saved with this order
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#eeece5] bg-[#fdfdfb] p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-[#294633]">
                    {order.address.fullName}
                  </p>

                  {order.address.type && (
                    <span className="rounded-full bg-[#edf2e9] px-3 py-1 text-[10px] font-semibold text-[#61765b]">
                      {order.address.type}
                    </span>
                  )}
                </div>

                <div className="mt-3 space-y-1.5 text-sm leading-6 text-[#777b70]">
                  <p>{order.address.addressLine1}</p>

                  {order.address.addressLine2 && (
                    <p>{order.address.addressLine2}</p>
                  )}

                  {order.address.landmark && (
                    <p>Near {order.address.landmark}</p>
                  )}

                  <p>
                    {order.address.city}, {order.address.state} -{" "}
                    {order.address.postalCode}
                  </p>

                  <p>{order.address.country}</p>
                </div>

                <div className="mt-4 border-t border-[#eeece5] pt-4">
                  <p className="text-xs text-[#929387]">Contact number</p>
                  <p className="mt-1 text-sm font-medium text-[#294633]">
                    {order.address.phone}
                  </p>
                </div>
              </div>
            </section>

            {/* Payment information */}
            <section className="rounded-3xl border border-[#e9e8df] bg-white p-6 sm:p-8">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f0f2e9] text-[#526b50]">
                  <CreditCard className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold tracking-tight">
                    Payment information
                  </h2>
                  <p className="mt-1 text-xs text-[#8c8e82]">
                    Razorpay payment details
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-sm text-[#85877d]">
                    Payment status
                  </span>

                  <span
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(
                      order.paymentStatus
                    )}`}
                  >
                    {order.paymentStatus}
                  </span>
                </div>

                <div className="flex flex-wrap items-start justify-between gap-3">
                  <span className="text-sm text-[#85877d]">
                    Payment method
                  </span>
                  <span className="text-sm font-medium text-[#294633]">
                    Razorpay
                  </span>
                </div>

                <div className="flex flex-col gap-2 border-t border-[#eeece5] pt-4">
                  <span className="text-xs text-[#85877d]">
                    Razorpay order ID
                  </span>
                  <span className="break-all font-mono text-xs text-[#526b50]">
                    {order.razorpayOrderId}
                  </span>
                </div>

                {order.razorpayPaymentId && (
                  <div className="flex flex-col gap-2">
                    <span className="text-xs text-[#85877d]">
                      Razorpay payment ID
                    </span>
                    <span className="break-all font-mono text-xs text-[#526b50]">
                      {order.razorpayPaymentId}
                    </span>
                  </div>
                )}

                {isPaid && (
                  <div className="flex items-start gap-3 rounded-xl bg-[#f0f4ed] p-4">
                    <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#597653]" />
                    <p className="text-xs leading-5 text-[#5e7358]">
                      Payment has been successfully verified and recorded for
                      this order.
                    </p>
                  </div>
                )}

                {order.paymentStatus === "pending" && (
                  <div className="flex items-start gap-3 rounded-xl bg-[#f7f3e9] p-4">
                    <Clock3 className="mt-0.5 h-5 w-5 shrink-0 text-[#92774a]" />
                    <p className="text-xs leading-5 text-[#8b744b]">
                      Payment is currently marked as pending. Check your order
                      status again for updates.
                    </p>
                  </div>
                )}

                {order.paymentStatus === "failed" && (
                  <div className="flex items-start gap-3 rounded-xl bg-[#f8ece9] p-4">
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#a34d40]" />
                    <p className="text-xs leading-5 text-[#a34d40]">
                      Payment is marked as failed. If money was deducted,
                      please contact support with your order reference.
                    </p>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Order summary */}
          <aside className="space-y-6 lg:sticky lg:top-28">
            <section className="rounded-3xl border border-[#e9e8df] bg-white p-6 sm:p-7">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#84947c]">
                Payment breakdown
              </p>

              <h2 className="mt-2 text-xl font-semibold tracking-tight">
                Order summary
              </h2>

              <div className="mt-7 space-y-4 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[#85877d]">Subtotal</span>
                  <span className="font-medium text-[#294633]">
                    {formatCurrency(order.subtotal, order.currency)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-[#85877d]">Shipping</span>
                  <span className="font-medium text-[#294633]">
                    {order.shipping === 0
                      ? "Free"
                      : formatCurrency(order.shipping, order.currency)}
                  </span>
                </div>

                {order.discount > 0 && (
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <span className="text-[#85877d]">Discount</span>
                      {order.promoCode && (
                        <p className="mt-1 text-[10px] font-medium uppercase tracking-wider text-[#71866d]">
                          {order.promoCode}
                        </p>
                      )}
                    </div>
                    <span className="font-medium text-[#617b56]">
                      -{formatCurrency(order.discount, order.currency)}
                    </span>
                  </div>
                )}
              </div>

              <div className="my-6 border-t border-dashed border-[#deded3]" />

              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[#294633]">
                    Total paid
                  </p>
                  <p className="mt-1 text-[11px] text-[#99998e]">
                    {isPaid ? "Payment confirmed" : "Payment not confirmed"}
                  </p>
                </div>

                <p className="text-2xl font-semibold tracking-tight text-[#294633]">
                  {formatCurrency(order.total, order.currency)}
                </p>
              </div>

              <div className="mt-7 rounded-2xl bg-[#f5f5ef] p-4">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#71866d]" />
                  <p className="text-xs font-semibold text-[#526b50]">
                    Secure checkout
                  </p>
                </div>
                <p className="mt-2 text-[11px] leading-5 text-[#85877d]">
                  Your payment details are securely processed through
                  Razorpay.
                </p>
              </div>
            </section>

            {/* Invoice download */}
            {isPaid && (
              <section className="overflow-hidden rounded-3xl border border-[#e3e8dd] bg-white p-6 sm:p-7">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#edf2e9] text-[#496649]">
                    <FileText className="h-5 w-5" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#84947c]">
                      Your document
                    </p>
                    <h3 className="mt-1 text-lg font-semibold tracking-tight text-[#294633]">
                      Order invoice
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-[#85877d]">
                      Your payment receipt and purchase summary in PDF format.
                    </p>
                  </div>
                </div>

                {hasInvoice ? (
                  <>
                    <div className="mt-5 rounded-xl border border-[#eeece5] bg-[#fdfdfb] p-4">
                      <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#929387]">
                        Invoice number
                      </p>
                      <p className="mt-1 break-all font-mono text-sm font-semibold text-[#294633]">
                        {order.invoiceNumber}
                      </p>

                      <div className="mt-3 border-t border-[#eeece5] pt-3">
                        <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#929387]">
                          Invoice date
                        </p>
                        <p className="mt-1 text-sm font-medium text-[#526b50]">
                          {formatDate(order.invoiceIssuedAt!)}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleDownloadInvoice}
                      disabled={downloadingInvoice}
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#294633] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1d3527] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {downloadingInvoice ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin" />
                          Preparing invoice...
                        </>
                      ) : (
                        <>
                          <Download className="h-4 w-4" />
                          Download invoice PDF
                        </>
                      )}
                    </button>
                  </>
                ) : (
                  <div className="mt-5 rounded-xl bg-[#f7f3e9] p-4">
                    <p className="text-xs leading-5 text-[#8b744b]">
                      Your payment is confirmed, but invoice details have not
                      been issued yet. Please refresh your order details.
                    </p>
                    <button
                      type="button"
                      onClick={fetchOrder}
                      className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-[#526b50] transition hover:text-[#294633]"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Refresh order
                    </button>
                  </div>
                )}

                {invoiceError && (
                  <div
                    role="alert"
                    className="mt-4 rounded-xl border border-[#efd8d3] bg-[#f8ece9] p-3 text-xs leading-5 text-[#a34d40]"
                  >
                    {invoiceError}
                  </div>
                )}

                <p className="mt-4 text-center text-[10px] leading-5 text-[#99998e]">
                  Keep your invoice for your purchase records.
                </p>
              </section>
            )}

            <section className="rounded-3xl bg-[#294633] p-6 text-white sm:p-7">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#c2d0bb]">
                Need assistance?
              </p>

              <h3 className="mt-3 text-xl font-semibold tracking-tight">
                We're here to help.
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#d1d9ce]">
                Have a question about your purchase? Get in touch with our
                support team.
              </p>

              <Link
                href="/contact"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#f8f7f0] px-5 py-3 text-xs font-semibold text-[#294633] transition hover:bg-white"
              >
                Contact support
                <ArrowRight className="h-4 w-4" />
              </Link>
            </section>

            <Link
              href="/orders"
              className="flex items-center justify-center gap-2 rounded-full border border-[#e5e4db] bg-white px-5 py-3.5 text-sm font-medium text-[#526b50] transition hover:border-[#71866d] hover:bg-[#f5f6f0]"
            >
              <ArrowLeft className="h-4 w-4" />
              View all orders
            </Link>
          </aside>
        </div>

        {/* Footer reference */}
        <div className="mt-10 border-t border-[#e9e7df] pt-6 text-center">
          <p className="text-[11px] leading-5 text-[#99998e]">
            Keep your order reference handy if you contact EcoSage support.
          </p>
        </div>
      </div>
    </main>
  );
}
