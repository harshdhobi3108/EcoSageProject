
"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Script from "next/script";
import { useAuth } from "@clerk/nextjs";
import { toast } from "sonner";

import {
  getCart,
  updateQuantity,
  removeFromCart,
  clearCart,
  CartItem,
} from "@/lib/cart";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Gift,
  Leaf,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
  MapPin,
  Home,
  BriefcaseBusiness,
  Loader2,
  PlusCircle,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface DeliveryAddress {
  _id: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  landmark?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  type: "Home" | "Work" | "Other";
  isDefault: boolean;
}

interface RazorpayResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, callback: (response: any) => void) => void;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  image?: string;
  order_id: string;
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
  notes?: Record<string, string>;
  theme: { color: string };
  handler: (response: RazorpayResponse) => Promise<void>;
  modal?: {
    ondismiss?: () => void;
  };
}

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

export default function CartPage() {
  const router = useRouter();
  const { getToken, isLoaded, isSignedIn } = useAuth();

  const [cart, setCart] = useState(getCart());
  const [promoCode, setPromoCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [appliedPromo, setAppliedPromo] = useState("");

  const [addresses, setAddresses] = useState<DeliveryAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [addressError, setAddressError] = useState("");

  const [razorpayReady, setRazorpayReady] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [verifyingPayment, setVerifyingPayment] = useState(false);

  const subtotal = cart.total;

  // Display estimate only. The backend calculates the actual checkout total.
  const shipping = subtotal > 50 ? 0 : 5.99;
  const discountAmount = subtotal * discount;
  const finalTotal = subtotal + shipping - discountAmount;

  const totalQuantity = cart.items.reduce(
    (acc, item) => acc + item.quantity,
    0
  );

  const selectedAddress = addresses.find(
    (address) => address._id === selectedAddressId
  );

  const rupeeFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  });

  const updateCartState = useCallback(() => {
    setCart(getCart());
  }, []);

  useEffect(() => {
    const onCartUpdated = () => setCart(getCart());

    setCart(getCart());
    window.addEventListener("cart-updated", onCartUpdated);

    return () => {
      window.removeEventListener("cart-updated", onCartUpdated);
    };
  }, [updateCartState]);

  const apiRequest = useCallback(
    async (path: string, options: RequestInit = {}) => {
      const token = await getToken();

      if (!token) {
        throw new Error("Please sign in to continue.");
      }

      const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          ...options.headers,
        },
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || data.success === false) {
        throw new Error(
          data.message || "Something went wrong. Please try again."
        );
      }

      return data;
    },
    [getToken]
  );

  const loadAddresses = useCallback(async () => {
    if (!isSignedIn) return;

    setLoadingAddresses(true);
    setAddressError("");

    try {
      const data = await apiRequest("/api/customer/me");

      const customer =
        data.customer || data.data?.customer || data.data || data;

      const savedAddresses: DeliveryAddress[] = Array.isArray(
        customer.addresses
      )
        ? customer.addresses
        : [];

      setAddresses(savedAddresses);

      setSelectedAddressId((current) => {
        if (current && savedAddresses.some((item) => item._id === current)) {
          return current;
        }

        return (
          savedAddresses.find((item) => item.isDefault)?._id ||
          savedAddresses[0]?._id ||
          ""
        );
      });
    } catch (error) {
      console.error("Address loading failed:", error);

      const message =
        error instanceof Error
          ? error.message
          : "Unable to load your delivery addresses.";

      setAddressError(message);
      setAddresses([]);
    } finally {
      setLoadingAddresses(false);
    }
  }, [apiRequest, isSignedIn]);

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      loadAddresses();
    }

    if (isLoaded && !isSignedIn) {
      setAddresses([]);
      setSelectedAddressId("");
    }
  }, [isLoaded, isSignedIn, loadAddresses]);

  const handleQuantityChange = (
    productId: string,
    quantity: number
  ) => {
    const updated = updateQuantity(productId, quantity);

    setCart(updated);
    window.dispatchEvent(new CustomEvent("cart-updated"));

    toast.success(
      quantity === 0 ? "Item removed from cart" : "Quantity updated"
    );
  };

  const handleRemoveItem = (
    productId: string,
    name: string
  ) => {
    const updated = removeFromCart(productId);

    setCart(updated);
    window.dispatchEvent(new CustomEvent("cart-updated"));

    toast.success(`${name} removed from cart`);
  };

  const handleApplyPromo = () => {
    const code = promoCode.trim().toUpperCase();

    if (!code) {
      toast.error("Enter a promo code first");
      return;
    }

    const validPromoCodes: Record<string, number> = {
      ECO10: 0.1,
      SAVE15: 0.15,
      GREEN20: 0.2,
    };

    if (validPromoCodes[code]) {
      setDiscount(validPromoCodes[code]);
      setAppliedPromo(code);
      setPromoCode(code);

      toast.success(
        `${code} applied. Final discount will be confirmed at checkout.`
      );
    } else {
      toast.error("Invalid promo code");
    }
  };

  const handleRemovePromo = () => {
    setDiscount(0);
    setAppliedPromo("");
    setPromoCode("");

    toast.success("Promo code removed");
  };

  const verifyPayment = async (
    response: RazorpayResponse,
    internalOrderId: string
  ) => {
    setVerifyingPayment(true);

    try {
      const result = await apiRequest("/api/payment/verify-payment", {
        method: "POST",
        body: JSON.stringify({
          orderId: internalOrderId,
          razorpay_order_id: response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature,
        }),
      });

      if (result.success === false) {
        throw new Error(result.message || "Payment verification failed.");
      }

      clearCart();
      setCart(getCart());
      window.dispatchEvent(new CustomEvent("cart-updated"));

      setPromoCode("");
      setDiscount(0);
      setAppliedPromo("");

      toast.success("Payment verified. Your order is confirmed!");

      router.push("/profile?order=success");
    } catch (error) {
      console.error("Payment verification failed:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Payment verification failed. Please contact support."
      );
    } finally {
      setVerifyingPayment(false);
      setCheckoutLoading(false);
    }
  };

  const handleCheckout = async () => {
    if (checkoutLoading || verifyingPayment) return;

    if (totalQuantity === 0) {
      toast.error("Your cart is empty.");
      return;
    }

    if (!isLoaded) {
      toast.error("Please wait while your account loads.");
      return;
    }

    if (!isSignedIn) {
      toast.error("Please sign in before checkout.");
      router.push("/profile");
      return;
    }

    if (addresses.length === 0) {
      toast.error("Add a delivery address before checkout.");
      router.push("/profile");
      return;
    }

    if (!selectedAddressId || !selectedAddress) {
      toast.error("Please select a delivery address.");
      return;
    }

    if (!razorpayReady || typeof window.Razorpay !== "function") {
      toast.error("Payment gateway is still loading. Please try again.");
      return;
    }

    setCheckoutLoading(true);

    try {
      // Send IDs and quantities only. Never trust browser-side prices.
      const orderData = await apiRequest("/api/payment/create-order", {
        method: "POST",
        body: JSON.stringify({
          items: cart.items.map((item: CartItem) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
          addressId: selectedAddressId,
          promoCode: appliedPromo || "",
        }),
      });

      const order = orderData.order || orderData.data?.order || orderData;

      const razorpayOrderId =
        order.razorpayOrderId || order.razorpay_order_id;

      const internalOrderId = order.orderId || order._id;

      const keyId = order.keyId || order.key_id;
      const amount = Number(order.amount);
      const currency = order.currency || "INR";

      if (
        !razorpayOrderId ||
        !internalOrderId ||
        !keyId ||
        !Number.isFinite(amount) ||
        amount <= 0
      ) {
        throw new Error(
          "The server returned incomplete payment information. Please try again."
        );
      }

      const razorpayOptions: RazorpayOptions = {
        key: keyId,
        amount,
        currency,
        name: "EcoSage",
        description: "Your conscious shopping order",
        image: "/logo.png",
        order_id: razorpayOrderId,

        prefill: {
          name: selectedAddress.fullName,
          email: "",
          contact: selectedAddress.phone,
        },

        notes: {
          deliveryAddress: [
            selectedAddress.addressLine1,
            selectedAddress.city,
            selectedAddress.state,
            selectedAddress.postalCode,
          ].join(", "),
        },

        theme: {
          color: "#304b38",
        },

        handler: async (response) => {
          await verifyPayment(response, internalOrderId);
        },

        modal: {
          ondismiss: () => {
            setCheckoutLoading(false);
            toast.info("Payment window closed. Your cart is unchanged.");
          },
        },
      };

      const razorpay = new window.Razorpay(razorpayOptions);

      razorpay.on("payment.failed", (response: any) => {
        console.error("Razorpay payment failed:", response?.error);

        setCheckoutLoading(false);

        toast.error(
          response?.error?.description ||
            "Payment could not be completed. Please try again."
        );
      });

      razorpay.open();
    } catch (error) {
      console.error("Checkout creation failed:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to start checkout. Please try again."
      );

      setCheckoutLoading(false);
    }
  };

  const addressIcon = (type: DeliveryAddress["type"]) => {
    if (type === "Home") return <Home size={16} />;
    if (type === "Work") return <BriefcaseBusiness size={16} />;
    return <MapPin size={16} />;
  };

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onReady={() => setRazorpayReady(true)}
        onError={() => {
          setRazorpayReady(false);
          toast.error("Unable to load the payment gateway.");
        }}
      />

      <main className="min-h-screen bg-[#faf9f6] text-[#26372b]">
        {/* Cart Hero */}
        <section className="border-b border-[#e8e8e0] bg-[#f3f3ec]">
          <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-16 lg:px-14">
            <div className="flex flex-col justify-between gap-7 sm:flex-row sm:items-end">
              <div>
                <div className="mb-5 flex items-center gap-3">
                  <span className="h-px w-8 bg-[#819477]" />
                  <span className="text-[9px] font-semibold uppercase tracking-[0.23em] text-[#819078]">
                    Your EcoSage selection
                  </span>
                </div>

                <h1 className="text-[43px] font-normal leading-[1.05] tracking-[-0.065em] sm:text-[57px]">
                  Your shopping
                  <span className="ml-3 italic text-[#84947c]">bag.</span>
                </h1>

                <p className="mt-4 text-[12px] text-[#858b80] sm:text-[13px]">
                  Review your selection before making it yours.
                </p>
              </div>

              <div className="flex items-center gap-3 border-t border-[#dedfd6] pt-5 sm:border-l sm:border-t-0 sm:pl-7 sm:pt-0">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#e7ebe2] text-[#526c50]">
                  <ShoppingBag size={19} strokeWidth={1.4} />
                </div>

                <div>
                  <p className="text-[24px] font-normal leading-none tracking-[-0.05em] tabular-nums">
                    {totalQuantity.toString().padStart(2, "0")}
                  </p>
                  <p className="mt-1.5 text-[9px] uppercase tracking-[0.15em] text-[#92978c]">
                    {totalQuantity === 1 ? "Item in bag" : "Items in bag"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {cart.items.length === 0 ? (
          /* Empty Cart */
          <section className="mx-auto flex min-h-[570px] max-w-[1440px] flex-col items-center justify-center px-5 py-24 text-center sm:px-8">
            <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-[#edf0e8] text-[#657c60]">
              <ShoppingBag size={36} strokeWidth={1.1} />
              <span className="absolute -right-1 -top-1 flex h-8 w-8 items-center justify-center rounded-full border-4 border-[#faf9f6] bg-[#304b38] text-white">
                <X size={13} />
              </span>
            </div>

            <p className="mt-9 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#899681]">
              A little room for something good
            </p>

            <h2 className="mt-4 text-[35px] font-normal tracking-[-0.055em] text-[#26372b] sm:text-[43px]">
              Your bag is waiting.
            </h2>

            <p className="mt-4 max-w-[390px] text-[12px] leading-7 text-[#898e84] sm:text-[13px]">
              You haven't added anything just yet. Explore our collection
              and find thoughtful essentials for everyday life.
            </p>

            <button
              type="button"
              onClick={() => router.push("/shop")}
              className="group mt-9 flex h-12 items-center gap-4 bg-[#304b38] px-7 text-[10px] font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-[#405d46]"
            >
              Explore the collection
              <ArrowRight
                size={15}
                className="transition-transform group-hover:translate-x-1"
              />
            </button>

            <div className="mt-12 flex items-center gap-2 text-[10px] text-[#a0a398]">
              <Leaf size={13} />
              <span>Choose with intention.</span>
            </div>
          </section>
        ) : (
          /* Filled Cart */
          <section className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-16 lg:px-14">
            <div className="grid items-start gap-12 lg:grid-cols-[1fr_410px] xl:gap-16">
              {/* Cart Items */}
              <div>
                <div className="mb-7 flex items-center justify-between border-b border-[#e5e6de] pb-5">
                  <div>
                    <h2 className="text-[19px] font-normal tracking-[-0.035em]">
                      Your selection
                    </h2>
                    <p className="mt-1 text-[10px] text-[#92978c]">
                      {cart.items.length} different{" "}
                      {cart.items.length === 1 ? "product" : "products"}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => router.push("/shop")}
                    className="group flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#63765e] transition hover:text-[#26372b]"
                  >
                    Continue shopping
                    <ArrowUpRight
                      size={14}
                      className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </button>
                </div>

                <div className="divide-y divide-[#e8e8e0]">
                  {cart.items.map((item: CartItem) => (
                    <article
                      key={item.productId}
                      className="flex gap-4 py-6 sm:gap-7 sm:py-8"
                    >
                      <div className="relative h-[112px] w-[104px] shrink-0 overflow-hidden bg-[#eeeee7] sm:h-[145px] sm:w-[135px]">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="(max-width: 640px) 104px, 135px"
                          className="object-cover transition-transform duration-500 hover:scale-105"
                        />
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="mb-2 text-[8px] font-medium uppercase tracking-[0.16em] text-[#929b8c]">
                              EcoSage selection
                            </p>

                            <h3 className="text-[14px] font-medium leading-snug tracking-[-0.02em] text-[#293b2e] sm:text-[16px]">
                              {item.name}
                            </h3>

                            <p className="mt-2 text-[12px] font-medium text-[#53694f]">
                              {rupeeFormatter.format(item.price)}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              handleRemoveItem(item.productId, item.name)
                            }
                            aria-label={`Remove ${item.name}`}
                            className="flex h-8 w-8 shrink-0 items-center justify-center text-[#a0a398] transition hover:bg-[#f0eae5] hover:text-[#9c5a4d]"
                          >
                            <Trash2 size={15} strokeWidth={1.4} />
                          </button>
                        </div>

                        <div className="mt-4 flex items-end justify-between gap-3">
                          <div className="flex h-9 items-center border border-[#dedfd6]">
                            <button
                              type="button"
                              onClick={() =>
                                handleQuantityChange(
                                  item.productId,
                                  item.quantity - 1
                                )
                              }
                              disabled={item.quantity <= 1}
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="flex h-full w-9 items-center justify-center text-[#71816e] transition hover:bg-[#eeefe8] disabled:cursor-not-allowed disabled:opacity-30"
                            >
                              <Minus size={13} />
                            </button>

                            <span className="min-w-[28px] text-center text-[11px] tabular-nums">
                              {item.quantity}
                            </span>

                            <button
                              type="button"
                              onClick={() =>
                                handleQuantityChange(
                                  item.productId,
                                  item.quantity + 1
                                )
                              }
                              aria-label={`Increase quantity of ${item.name}`}
                              className="flex h-full w-9 items-center justify-center text-[#71816e] transition hover:bg-[#eeefe8]"
                            >
                              <Plus size={13} />
                            </button>
                          </div>

                          <p className="text-right text-[12px] font-medium tabular-nums text-[#293b2e] sm:text-[14px]">
                            {rupeeFormatter.format(item.price * item.quantity)}
                          </p>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                {/* Promo Code */}
                <div className="mt-8 border border-[#e5e6de] bg-[#f3f3ec] p-5 sm:p-7">
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#e5e9df] text-[#62785c]">
                      <Gift size={18} strokeWidth={1.4} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="text-[14px] font-medium tracking-[-0.02em]">
                        Have a little something extra?
                      </h3>
                      <p className="mt-1 text-[10px] leading-5 text-[#92978c]">
                        Apply a promo code to your order.
                      </p>
                    </div>
                  </div>

                  {appliedPromo ? (
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border border-[#dce4d7] bg-[#edf2e9] px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Check size={15} className="text-[#55734e]" />
                        <div>
                          <p className="text-[10px] font-semibold tracking-[0.08em] text-[#52694d]">
                            {appliedPromo}
                          </p>
                          <p className="mt-0.5 text-[9px] text-[#84927d]">
                            {discount * 100}% estimated discount. Confirmed
                            by server at checkout.
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleRemovePromo}
                        className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#8d756c] transition hover:text-[#9c5145]"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div className="mt-5 flex gap-2">
                      <div className="relative min-w-0 flex-1">
                        <Tag
                          size={14}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-[#929b8c]"
                        />
                        <input
                          type="text"
                          value={promoCode}
                          onChange={(event) =>
                            setPromoCode(event.target.value.toUpperCase())
                          }
                          onKeyDown={(event) => {
                            if (event.key === "Enter") {
                              handleApplyPromo();
                            }
                          }}
                          placeholder="Enter promo code"
                          aria-label="Promo code"
                          className="h-11 w-full border border-[#dedfd6] bg-[#faf9f6] pl-9 pr-3 text-[11px] uppercase tracking-[0.08em] text-[#293b2e] outline-none placeholder:normal-case placeholder:tracking-normal placeholder:text-[#a2a49b] focus:border-[#8fa087]"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={handleApplyPromo}
                        className="h-11 bg-[#304b38] px-5 text-[9px] font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-[#405d46]"
                      >
                        Apply
                      </button>
                    </div>
                  )}
                </div>

                {/* Delivery Address */}
                <section className="mt-9">
                  <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                    <div>
                      <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#81917b]">
                        Where should we deliver?
                      </p>
                      <h2 className="mt-2 text-[20px] font-medium tracking-[-0.04em]">
                        Delivery address
                      </h2>
                      <p className="mt-1 text-[10px] text-[#92978c]">
                        Choose one of your saved delivery addresses.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => router.push("/profile")}
                      className="inline-flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.1em] text-[#62775c] transition hover:text-[#26372b]"
                    >
                      <PlusCircle size={14} />
                      Manage addresses
                    </button>
                  </div>

                  {!isLoaded || loadingAddresses ? (
                    <div className="flex items-center justify-center gap-3 border border-[#e5e6de] bg-[#f3f3ec] px-5 py-10 text-xs text-[#858b80]">
                      <Loader2 size={17} className="animate-spin" />
                      Loading your saved addresses...
                    </div>
                  ) : !isSignedIn ? (
                    <div className="border border-[#e5e6de] bg-[#f3f3ec] p-6">
                      <p className="text-sm font-medium">
                        Sign in to continue
                      </p>
                      <p className="mt-2 text-xs leading-6 text-[#858b80]">
                        Your saved delivery addresses are linked to your
                        EcoSage account.
                      </p>
                      <button
                        type="button"
                        onClick={() => router.push("/profile")}
                        className="mt-4 h-10 bg-[#304b38] px-5 text-[9px] font-semibold uppercase tracking-[0.1em] text-white"
                      >
                        Sign in to your account
                      </button>
                    </div>
                  ) : addressError ? (
                    <div className="border border-[#eadbd4] bg-[#fbf1ed] p-5">
                      <p className="text-xs text-[#995b4d]">{addressError}</p>
                      <button
                        type="button"
                        onClick={loadAddresses}
                        className="mt-3 text-[9px] font-semibold uppercase tracking-[0.1em] text-[#995b4d] underline underline-offset-4"
                      >
                        Try again
                      </button>
                    </div>
                  ) : addresses.length === 0 ? (
                    <div className="border border-dashed border-[#d9dfd4] bg-[#f3f3ec] px-5 py-9 text-center">
                      <MapPin
                        size={23}
                        className="mx-auto text-[#81917b]"
                      />
                      <p className="mt-3 text-sm font-medium">
                        No delivery address saved
                      </p>
                      <p className="mt-2 text-[10px] leading-5 text-[#92978c]">
                        Add an address to your account before proceeding
                        with checkout.
                      </p>
                      <button
                        type="button"
                        onClick={() => router.push("/profile")}
                        className="mt-5 h-11 bg-[#304b38] px-6 text-[9px] font-semibold uppercase tracking-[0.12em] text-white"
                      >
                        Add delivery address
                      </button>
                    </div>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {addresses.map((address) => {
                        const isSelected =
                          selectedAddressId === address._id;

                        return (
                          <button
                            type="button"
                            key={address._id}
                            onClick={() =>
                              setSelectedAddressId(address._id)
                            }
                            className={`relative w-full border p-4 text-left transition ${
                              isSelected
                                ? "border-[#718c69] bg-[#edf2e9] shadow-[0_5px_18px_rgba(44,74,48,0.05)]"
                                : "border-[#e5e6de] bg-[#f3f3ec] hover:border-[#c4d0be]"
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <div
                                className={`flex h-9 w-9 shrink-0 items-center justify-center ${
                                  isSelected
                                    ? "bg-white text-[#526d4e]"
                                    : "bg-[#e8ebe3] text-[#71816e]"
                                }`}
                              >
                                {addressIcon(address.type)}
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="text-[12px] font-semibold">
                                    {address.type}
                                  </p>
                                  {address.isDefault && (
                                    <span className="bg-[#e0e9dc] px-2 py-1 text-[8px] font-semibold uppercase tracking-[0.08em] text-[#607957]">
                                      Default
                                    </span>
                                  )}
                                </div>

                                <p className="mt-2 text-[11px] font-medium text-[#354a38]">
                                  {address.fullName}
                                </p>
                                <p className="mt-1 text-[10px] leading-5 text-[#858b80]">
                                  {address.addressLine1}
                                  {address.addressLine2 &&
                                    `, ${address.addressLine2}`}
                                  {address.landmark &&
                                    `, ${address.landmark}`}
                                  <br />
                                  {address.city}, {address.state} -{" "}
                                  {address.postalCode}
                                  <br />
                                  {address.country}
                                </p>
                                <p className="mt-2 text-[10px] text-[#71816e]">
                                  {address.phone}
                                </p>
                              </div>

                              <span
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                                  isSelected
                                    ? "border-[#607b58] bg-[#607b58] text-white"
                                    : "border-[#cfd5c9] text-transparent"
                                }`}
                              >
                                <Check size={12} />
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* Shopping reassurance */}
                <div className="mt-8 grid grid-cols-2 gap-4 border-t border-[#e5e6de] pt-7">
                  <div className="flex items-start gap-3">
                    <Leaf
                      size={17}
                      strokeWidth={1.4}
                      className="mt-0.5 shrink-0 text-[#84947c]"
                    />
                    <div>
                      <p className="text-[10px] font-medium text-[#52614e]">
                        Thoughtful choices
                      </p>
                      <p className="mt-1 text-[9px] leading-5 text-[#969a90]">
                        Explore products selected for everyday living.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <ShieldCheck
                      size={17}
                      strokeWidth={1.4}
                      className="mt-0.5 shrink-0 text-[#84947c]"
                    />
                    <div>
                      <p className="text-[10px] font-medium text-[#52614e]">
                        Verified payment
                      </p>
                      <p className="mt-1 text-[9px] leading-5 text-[#969a90]">
                        Payment confirmation is checked by our server.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Summary */}
              <aside className="lg:sticky lg:top-28">
                <div className="border border-[#e4e5dc] bg-[#f3f3ec] p-6 sm:p-8">
                  <div className="mb-7 flex items-center justify-between">
                    <div>
                      <p className="text-[9px] font-semibold uppercase tracking-[0.19em] text-[#84917c]">
                        Your order
                      </p>
                      <h2 className="mt-2 text-[23px] font-normal tracking-[-0.045em]">
                        Summary
                      </h2>
                    </div>

                    <ShoppingBag
                      size={21}
                      strokeWidth={1.3}
                      className="text-[#84947c]"
                    />
                  </div>

                  <div className="space-y-5 border-b border-[#dfe1d7] pb-6">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[11px] text-[#858b80]">
                        Subtotal
                        <span className="ml-1 text-[#a0a398]">
                          ({totalQuantity} items)
                        </span>
                      </span>
                      <span className="text-[12px] font-medium tabular-nums">
                        {rupeeFormatter.format(subtotal)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-[11px] text-[#858b80]">
                        <Truck size={14} />
                        Estimated shipping
                      </span>
                      <span className="text-[11px] font-medium">
                        {shipping === 0
                          ? "FREE"
                          : rupeeFormatter.format(shipping)}
                      </span>
                    </div>

                    {discount > 0 && (
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-2 text-[11px] text-[#627b59]">
                          <Tag size={13} />
                          Estimated discount ({discount * 100}%)
                        </span>
                        <span className="text-[11px] font-medium tabular-nums text-[#627b59]">
                          -{rupeeFormatter.format(discountAmount)}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-end justify-between gap-3 py-6">
                    <div>
                      <p className="text-[12px] font-medium text-[#293b2e]">
                        Estimated total
                      </p>
                      <p className="mt-1 text-[9px] leading-4 text-[#989b91]">
                        Final amount confirmed by server.
                      </p>
                    </div>

                    <p className="text-[23px] font-medium tracking-[-0.045em] tabular-nums text-[#26372b] sm:text-[26px]">
                      {rupeeFormatter.format(finalTotal)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleCheckout}
                    disabled={
                      checkoutLoading ||
                      verifyingPayment ||
                      loadingAddresses ||
                      !isLoaded
                    }
                    className="group flex min-h-[54px] w-full items-center justify-between bg-[#304b38] px-5 text-white transition hover:bg-[#405d46] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.13em]">
                      {checkoutLoading || verifyingPayment ? (
                        <>
                          <Loader2 size={15} className="animate-spin" />
                          {verifyingPayment
                            ? "Verifying payment..."
                            : "Preparing checkout..."}
                        </>
                      ) : (
                        "Proceed to checkout"
                      )}
                    </span>

                    {!checkoutLoading && !verifyingPayment && (
                      <ArrowRight
                        size={17}
                        className="transition-transform group-hover:translate-x-1"
                      />
                    )}
                  </button>

                  <div className="mt-5 flex items-center justify-center gap-2 text-[9px] text-[#92978c]">
                    <ShieldCheck size={13} />
                    Server-verified Razorpay checkout
                  </div>

                  {selectedAddress && (
                    <div className="mt-7 border-t border-[#dfe1d7] pt-6">
                      <div className="flex items-start gap-3">
                        <MapPin
                          size={17}
                          strokeWidth={1.4}
                          className="mt-0.5 shrink-0 text-[#84947c]"
                        />
                        <div className="min-w-0">
                          <p className="text-[10px] font-medium text-[#52614e]">
                            Delivering to
                          </p>
                          <p className="mt-1 text-[10px] font-semibold text-[#354a38]">
                            {selectedAddress.fullName}
                          </p>
                          <p className="mt-1 text-[9px] leading-5 text-[#92978c]">
                            {selectedAddress.city},{" "}
                            {selectedAddress.state} -{" "}
                            {selectedAddress.postalCode}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => router.push("/shop")}
                  className="group mt-5 flex items-center justify-center gap-2 text-[10px] font-medium text-[#71816e] transition hover:text-[#26372b]"
                >
                  <ArrowLeft
                    size={13}
                    className="transition-transform group-hover:-translate-x-1"
                  />
                  Continue exploring
                </button>
              </aside>
            </div>
          </section>
        )}
      </main>
    </>
  );
}
