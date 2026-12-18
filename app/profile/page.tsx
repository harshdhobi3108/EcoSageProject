
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  SignedIn,
  SignedOut,
  SignIn,
  useAuth,
  useClerk,
  useUser,
  UserButton,
} from "@clerk/nextjs";
import { toast } from "sonner";
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Home,
  BriefcaseBusiness,
  MapPin,
  Mail,
  Phone,
  Plus,
  ShieldCheck,
  Trash2,
  UserRound,
  Leaf,
  Loader2,
  X,
  Save,
  Package,
  MapPinned,
  Heart,
  Sprout,
  LogOut,
} from "lucide-react";

const GreenCalendar = dynamic(() => import("@/components/EcoCalendar"), {
  ssr: false,
});

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type AddressType = "Home" | "Work" | "Other";

interface Address {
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
  type: AddressType;
  isDefault: boolean;
}

interface Customer {
  _id?: string;
  clerkUserId?: string;
  name: string;
  email: string;
  phone: string;
  addresses: Address[];
}

interface AddressForm {
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  landmark: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  type: AddressType;
}

const emptyAddress: AddressForm = {
  fullName: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  landmark: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
  type: "Home",
};

const inputClass =
  "mt-2 h-12 w-full rounded-xl border border-[#e4e8df] bg-[#fbfcf9] px-4 text-[13px] text-[#304735] outline-none transition placeholder:text-[#a6ada2] focus:border-[#82977b] focus:bg-white";

const labelClass =
  "text-[10px] font-semibold uppercase tracking-[0.13em] text-[#788675]";

export default function ProfilePage() {
  const { user, isLoaded } = useUser();
  const { getToken } = useAuth();
  const { signOut } = useClerk();

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);
  const [addressAction, setAddressAction] = useState<string | null>(null);

  const [showAddressForm, setShowAddressForm] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [addressForm, setAddressForm] = useState<AddressForm>(emptyAddress);

  const email = user?.primaryEmailAddress?.emailAddress || "";

  const handleSignOut = async () => {
    const confirmed = window.confirm("Are you sure you want to sign out of EcoSage?");

    if (!confirmed) return;

    try {
      await signOut({ redirectUrl: "/" });
    } catch (error) {
      console.error("Sign out failed:", error);
      toast.error("Unable to sign out. Please try again.");
    }
  };

  const joinedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Not available";

  const addresses = customer?.addresses || [];

  const defaultAddress = useMemo(
    () => addresses.find((address) => address.isDefault),
    [addresses]
  );

  const request = useCallback(
    async (path: string, options: RequestInit = {}) => {
      const token = await getToken();

      if (!token) {
        throw new Error("Your session has expired. Please sign in again.");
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

  const loadCustomer = useCallback(async () => {
    if (!user) return;

    setLoading(true);

    try {
      const data = await request("/api/customer/me");

      const result: Customer =
        data.customer || data.data?.customer || data.data || data;

      const normalized: Customer = {
        name: result.name || user.fullName || "",
        email: result.email || email,
        phone: result.phone || "",
        addresses: Array.isArray(result.addresses) ? result.addresses : [],
      };

      setCustomer(normalized);
      setName(normalized.name);
      setPhone(normalized.phone);
    } catch (error) {
      console.error("Customer profile load failed:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to load your profile."
      );
    } finally {
      setLoading(false);
    }
  }, [user, email, request]);

  useEffect(() => {
    if (isLoaded && user) {
      loadCustomer();
    }
  }, [isLoaded, user, loadCustomer]);

  const saveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (name.trim().length < 2) {
      toast.error("Please enter your full name.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      toast.error("Enter a valid 10-digit Indian mobile number.");
      return;
    }

    setSavingProfile(true);

    try {
      const data = await request("/api/customer/me", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          email,
          phone: phone.trim(),
        }),
      });

      const saved = data.customer || data.data?.customer;

      setCustomer((previous) => ({
        name: saved?.name || name.trim(),
        email: saved?.email || email,
        phone: saved?.phone || phone.trim(),
        addresses: saved?.addresses || previous?.addresses || [],
      }));

      toast.success("Your personal details have been saved.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to save your profile."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const updateAddressField = (
    field: keyof AddressForm,
    value: string
  ) => {
    setAddressForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const addAddress = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const requiredFields = [
      addressForm.fullName,
      addressForm.phone,
      addressForm.addressLine1,
      addressForm.city,
      addressForm.state,
      addressForm.postalCode,
      addressForm.country,
    ];

    if (requiredFields.some((field) => !field.trim())) {
      toast.error("Please complete all required address fields.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(addressForm.phone.trim())) {
      toast.error("Enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (!/^\d{6}$/.test(addressForm.postalCode.trim())) {
      toast.error("Enter a valid 6-digit PIN code.");
      return;
    }

    setSavingAddress(true);

    try {
      const data = await request("/api/customer/addresses", {
        method: "POST",
        body: JSON.stringify({
          ...addressForm,
          fullName: addressForm.fullName.trim(),
          phone: addressForm.phone.trim(),
          addressLine1: addressForm.addressLine1.trim(),
          addressLine2: addressForm.addressLine2.trim(),
          landmark: addressForm.landmark.trim(),
          city: addressForm.city.trim(),
          state: addressForm.state.trim(),
          postalCode: addressForm.postalCode.trim(),
          country: addressForm.country.trim(),
        }),
      });

      const updatedCustomer =
        data.customer || data.data?.customer;

      if (updatedCustomer?.addresses) {
        setCustomer((previous) => ({
          name: updatedCustomer.name || previous?.name || name,
          email: updatedCustomer.email || previous?.email || email,
          phone: updatedCustomer.phone || previous?.phone || phone,
          addresses: updatedCustomer.addresses,
        }));
      } else {
        await loadCustomer();
      }

      setAddressForm(emptyAddress);
      setShowAddressForm(false);
      toast.success("Delivery address added successfully.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to save address."
      );
    } finally {
      setSavingAddress(false);
    }
  };

  const setDefaultAddress = async (addressId: string) => {
    setAddressAction(addressId);

    try {
      const data = await request(
        `/api/customer/addresses/${addressId}/default`,
        { method: "PATCH" }
      );

      const updatedCustomer =
        data.customer || data.data?.customer;

      if (updatedCustomer?.addresses) {
        setCustomer((previous) => ({
          name: updatedCustomer.name || previous?.name || name,
          email: updatedCustomer.email || previous?.email || email,
          phone: updatedCustomer.phone || previous?.phone || phone,
          addresses: updatedCustomer.addresses,
        }));
      } else {
        await loadCustomer();
      }

      toast.success("Default delivery address updated.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to update address."
      );
    } finally {
      setAddressAction(null);
    }
  };

  const deleteAddress = async (addressId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this delivery address?"
    );

    if (!confirmed) return;

    setAddressAction(addressId);

    try {
      const data = await request(
        `/api/customer/addresses/${addressId}`,
        { method: "DELETE" }
      );

      const updatedCustomer =
        data.customer || data.data?.customer;

      if (updatedCustomer?.addresses) {
        setCustomer((previous) => ({
          name: updatedCustomer.name || previous?.name || name,
          email: updatedCustomer.email || previous?.email || email,
          phone: updatedCustomer.phone || previous?.phone || phone,
          addresses: updatedCustomer.addresses,
        }));
      } else {
        await loadCustomer();
      }

      toast.success("Address removed.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to remove address."
      );
    } finally {
      setAddressAction(null);
    }
  };

  const addressIcon = (type: AddressType) => {
    if (type === "Home") return <Home size={17} />;
    if (type === "Work") return <BriefcaseBusiness size={17} />;
    return <MapPin size={17} />;
  };

  if (!isLoaded) {
    return (
      <main className="min-h-screen bg-[#f8f8f4] px-5 py-16">
        <div className="mx-auto max-w-5xl animate-pulse">
          <div className="mb-8 h-4 w-28 rounded bg-[#e7e9e2]" />
          <div className="h-64 rounded-[28px] bg-[#e7e9e2]" />
          <div className="mt-6 h-52 rounded-[28px] bg-[#e7e9e2]" />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f8f4] px-4 py-10 text-[#263d2e] sm:px-6 sm:py-14">
      <SignedOut>
        <div className="mx-auto flex min-h-[65vh] max-w-md items-center justify-center">
          <div className="w-full rounded-[28px] border border-[#e8e9e1] bg-white p-6 shadow-[0_15px_50px_rgba(28,48,35,0.06)] sm:p-8">
            <div className="mb-7 text-center">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eaf0e8] text-[#294633]">
                <Leaf size={25} />
              </div>

              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#788675]">
                Your EcoSage account
              </p>

              <h1 className="text-2xl font-semibold tracking-tight">
                Welcome back.
              </h1>

              <p className="mt-2 text-sm leading-6 text-[#858a80]">
                Sign in to manage your personal details and delivery addresses.
              </p>
            </div>

            <SignIn routing="hash" />
          </div>
        </div>
      </SignedOut>

      <SignedIn>
        {user && (
          <div className="mx-auto max-w-5xl">
            {/* PAGE HEADER */}
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <span className="h-px w-7 bg-[#81917b]" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#778673]">
                    EcoSage / My account
                  </span>
                </div>

                <h1 className="text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
                  Your profile.
                </h1>

                <p className="mt-2 text-sm leading-6 text-[#858a80]">
                  Your personal details, delivery preferences and account.
                </p>
              </div>

              <div className="flex items-center gap-2 self-start rounded-full border border-[#e2e7df] bg-white px-4 py-2 sm:self-auto">
                <span className="h-2 w-2 rounded-full bg-[#78916f]" />
                <span className="text-xs font-medium text-[#52634f]">
                  Account active
                </span>
              </div>
            </div>

            {/* PROFILE HERO */}
            <section className="relative overflow-hidden rounded-[28px] bg-[#243b2c] p-6 text-white shadow-[0_18px_50px_rgba(32,56,40,0.10)] sm:p-9">
              <div className="pointer-events-none absolute -right-16 -top-28 h-72 w-72 rounded-full border border-white/[0.08]" />
              <div className="pointer-events-none absolute -right-4 -top-16 h-52 w-52 rounded-full border border-white/[0.08]" />

              <div className="relative flex flex-col gap-7 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 flex-col gap-5 sm:flex-row sm:items-center sm:gap-6">
                  <div className="h-24 w-24 shrink-0 rounded-[25px] border border-white/20 bg-white/10 p-1">
                    <img
                      src={user.imageUrl}
                      alt={user.fullName || "Profile"}
                      className="h-full w-full rounded-[21px] object-cover"
                    />
                  </div>

                  <div className="min-w-0">
                    <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#bdcbb9]">
                      Welcome to your space
                    </p>

                    <h2 className="break-words text-2xl font-semibold tracking-[-0.035em] sm:text-3xl">
                      {customer?.name || user.fullName || "EcoSage Member"}
                    </h2>

                    <p className="mt-2 break-all text-sm text-white/65">
                      {email}
                    </p>

                    <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1.5">
                      <Leaf size={13} className="text-[#c2d5b8]" />
                      <span className="text-[11px] font-medium text-[#e1e9dc]">
                        Part of a more conscious lifestyle
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-start rounded-2xl border border-white/15 bg-white/[0.08] p-3 sm:self-center">
                  <div className="text-right">
                    <p className="text-[10px] uppercase tracking-[0.16em] text-white/50">
                      Account settings
                    </p>
                    <p className="mt-1 text-xs font-medium text-white/90">
                      Manage account
                    </p>
                  </div>

                  <UserButton
                    appearance={{
                      elements: {
                        userButtonAvatarBox: {
                          width: "44px",
                          height: "44px",
                          borderRadius: "14px",
                          border: "2px solid rgba(255,255,255,0.35)",
                        },
                      },
                    }}
                  />

                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/[0.08] px-4 text-[10px] font-semibold uppercase tracking-[0.1em] text-white/90 transition hover:border-white/35 hover:bg-white/[0.15] focus:outline-none focus:ring-2 focus:ring-white/50"
                    aria-label="Sign out of your EcoSage account"
                  >
                    <LogOut size={15} />
                    <span>Sign out</span>
                  </button>
                </div>
              </div>

              <div className="relative mt-8 grid grid-cols-1 gap-5 border-t border-white/15 pt-6 sm:grid-cols-3">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-white/45">
                    Member since
                  </p>
                  <p className="mt-2 text-sm font-medium text-white/90">
                    {joinedDate}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-white/45">
                    Saved addresses
                  </p>
                  <p className="mt-2 text-sm font-medium text-white/90">
                    {addresses.length.toString().padStart(2, "0")}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-white/45">
                    Membership
                  </p>
                  <p className="mt-2 text-sm font-medium text-white/90">
                    EcoSage Community
                  </p>
                </div>
              </div>
            </section>

            {/* LOADING */}
            {loading ? (
              <div className="mt-8 flex items-center justify-center gap-3 rounded-2xl border border-[#e8e9e1] bg-white py-16 text-sm text-[#788675]">
                <Loader2 size={18} className="animate-spin" />
                Loading your account information...
              </div>
            ) : (
              <>
                {/* PERSONAL DETAILS */}
                <section className="mt-10">
                  <div className="mb-5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#81917b]">
                      Your information
                    </p>

                    <h3 className="mt-1 text-xl font-semibold tracking-tight">
                      Personal details
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-[#92968d]">
                      Keep your contact information up to date for a smoother
                      checkout experience.
                    </p>
                  </div>

                  <form
                    onSubmit={saveProfile}
                    className="rounded-[24px] border border-[#e8e9e1] bg-white p-5 shadow-[0_8px_30px_rgba(35,59,44,0.025)] sm:p-7"
                  >
                    <div className="grid gap-5 sm:grid-cols-2">
                      <label className="block">
                        <span className={labelClass}>Full name</span>

                        <div className="relative">
                          <UserRound
                            size={16}
                            className="absolute left-4 top-[27px] text-[#8b9a85]"
                          />

                          <input
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            placeholder="Your full name"
                            autoComplete="name"
                            className={`${inputClass} pl-11`}
                            required
                            minLength={2}
                          />
                        </div>
                      </label>

                      <label className="block">
                        <span className={labelClass}>Email address</span>

                        <div className="relative">
                          <Mail
                            size={16}
                            className="absolute left-4 top-[27px] text-[#8b9a85]"
                          />

                          <input
                            value={email}
                            readOnly
                            className={`${inputClass} cursor-not-allowed bg-[#f1f3ee] pl-11 text-[#788675]`}
                          />
                        </div>

                        <span className="mt-2 block text-[10px] text-[#9ba196]">
                          Managed through your verified sign-in account.
                        </span>
                      </label>

                      <label className="block sm:col-span-2">
                        <span className={labelClass}>Mobile number</span>

                        <div className="relative">
                          <Phone
                            size={16}
                            className="absolute left-4 top-[27px] text-[#8b9a85]"
                          />

                          <input
                            type="tel"
                            inputMode="numeric"
                            value={phone}
                            onChange={(event) =>
                              setPhone(
                                event.target.value.replace(/\D/g, "").slice(0, 10)
                              )
                            }
                            placeholder="10-digit mobile number"
                            autoComplete="tel-national"
                            className={`${inputClass} pl-11`}
                            required
                            maxLength={10}
                          />
                        </div>
                      </label>
                    </div>

                    <div className="mt-7 flex flex-col gap-3 border-t border-[#eff0eb] pt-5 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-[10px] leading-5 text-[#969d91]">
                        Your profile information is stored in your EcoSage
                        customer account.
                      </p>

                      <button
                        type="submit"
                        disabled={savingProfile}
                        className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#294633] px-6 text-[10px] font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-[#3a5942] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {savingProfile ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          <Save size={15} />
                        )}

                        {savingProfile ? "Saving..." : "Save details"}
                      </button>
                    </div>
                  </form>
                </section>

                {/* ADDRESS BOOK */}
                <section className="mt-11">
                  <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#81917b]">
                        Delivery preferences
                      </p>

                      <h3 className="mt-1 text-xl font-semibold tracking-tight">
                        Your address book
                      </h3>

                      <p className="mt-1 text-xs leading-5 text-[#92968d]">
                        Save addresses for a quicker and more convenient
                        checkout.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowAddressForm((value) => !value)}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#294633] px-5 text-[10px] font-semibold uppercase tracking-[0.11em] text-white transition hover:bg-[#3a5942]"
                    >
                      {showAddressForm ? <X size={15} /> : <Plus size={15} />}
                      {showAddressForm ? "Close form" : "Add new address"}
                    </button>
                  </div>

                  {defaultAddress && (
                    <div className="mb-5 flex items-start gap-3 rounded-2xl border border-[#dce6d7] bg-[#edf3e9] p-4">
                      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#54724e]">
                        <MapPinned size={17} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#70856a]">
                          Your default delivery address
                        </p>

                        <p className="mt-1 text-sm font-semibold text-[#304735]">
                          {defaultAddress.fullName}
                        </p>

                        <p className="mt-1 text-xs leading-5 text-[#71816e]">
                          {defaultAddress.addressLine1}, {defaultAddress.city},{" "}
                          {defaultAddress.state} - {defaultAddress.postalCode}
                        </p>
                      </div>

                      <CheckCircle2
                        size={18}
                        className="ml-auto shrink-0 text-[#66835d]"
                      />
                    </div>
                  )}

                  {/* ADD ADDRESS FORM */}
                  {showAddressForm && (
                    <form
                      onSubmit={addAddress}
                      className="mb-6 rounded-[24px] border border-[#dfe6da] bg-white p-5 shadow-[0_8px_30px_rgba(35,59,44,0.035)] sm:p-7"
                    >
                      <div className="mb-6 flex items-start justify-between gap-4">
                        <div>
                          <h4 className="text-base font-semibold">
                            Add a delivery address
                          </h4>

                          <p className="mt-1 text-xs text-[#92968d]">
                            Enter the address exactly as it should appear on
                            your delivery.
                          </p>
                        </div>

                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf2eb] text-[#526d4e]">
                          <MapPin size={19} />
                        </div>
                      </div>

                      <div className="mb-6">
                        <span className={labelClass}>Address type</span>

                        <div className="mt-3 grid grid-cols-3 gap-2">
                          {(["Home", "Work", "Other"] as AddressType[]).map(
                            (type) => (
                              <button
                                key={type}
                                type="button"
                                onClick={() =>
                                  updateAddressField("type", type)
                                }
                                className={`flex h-11 items-center justify-center gap-2 rounded-xl border text-xs font-medium transition ${
                                  addressForm.type === type
                                    ? "border-[#718c69] bg-[#edf3e9] text-[#38563a]"
                                    : "border-[#e8eae3] bg-[#fbfcf9] text-[#858d81] hover:border-[#cbd5c6]"
                                }`}
                              >
                                {addressIcon(type)}
                                {type}
                              </button>
                            )
                          )}
                        </div>
                      </div>

                      <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
                        <label className="block">
                          <span className={labelClass}>Recipient name *</span>

                          <input
                            value={addressForm.fullName}
                            onChange={(e) =>
                              updateAddressField("fullName", e.target.value)
                            }
                            placeholder="Full name"
                            autoComplete="name"
                            className={inputClass}
                            required
                          />
                        </label>

                        <label className="block">
                          <span className={labelClass}>Mobile number *</span>

                          <input
                            value={addressForm.phone}
                            onChange={(e) =>
                              updateAddressField(
                                "phone",
                                e.target.value.replace(/\D/g, "").slice(0, 10)
                              )
                            }
                            placeholder="10-digit mobile number"
                            inputMode="numeric"
                            autoComplete="tel"
                            maxLength={10}
                            className={inputClass}
                            required
                          />
                        </label>

                        <label className="block sm:col-span-2">
                          <span className={labelClass}>Address line 1 *</span>

                          <input
                            value={addressForm.addressLine1}
                            onChange={(e) =>
                              updateAddressField("addressLine1", e.target.value)
                            }
                            placeholder="House / flat number, building, street"
                            autoComplete="address-line1"
                            className={inputClass}
                            required
                          />
                        </label>

                        <label className="block sm:col-span-2">
                          <span className={labelClass}>
                            Address line 2 (optional)
                          </span>

                          <input
                            value={addressForm.addressLine2}
                            onChange={(e) =>
                              updateAddressField("addressLine2", e.target.value)
                            }
                            placeholder="Apartment, area, locality"
                            autoComplete="address-line2"
                            className={inputClass}
                          />
                        </label>

                        <label className="block">
                          <span className={labelClass}>Landmark</span>

                          <input
                            value={addressForm.landmark}
                            onChange={(e) =>
                              updateAddressField("landmark", e.target.value)
                            }
                            placeholder="Nearby landmark"
                            className={inputClass}
                          />
                        </label>

                        <label className="block">
                          <span className={labelClass}>City *</span>

                          <input
                            value={addressForm.city}
                            onChange={(e) =>
                              updateAddressField("city", e.target.value)
                            }
                            placeholder="City"
                            autoComplete="address-level2"
                            className={inputClass}
                            required
                          />
                        </label>

                        <label className="block">
                          <span className={labelClass}>State *</span>

                          <input
                            value={addressForm.state}
                            onChange={(e) =>
                              updateAddressField("state", e.target.value)
                            }
                            placeholder="State"
                            autoComplete="address-level1"
                            className={inputClass}
                            required
                          />
                        </label>

                        <label className="block">
                          <span className={labelClass}>PIN code *</span>

                          <input
                            value={addressForm.postalCode}
                            onChange={(e) =>
                              updateAddressField(
                                "postalCode",
                                e.target.value.replace(/\D/g, "").slice(0, 6)
                              )
                            }
                            placeholder="6-digit PIN code"
                            inputMode="numeric"
                            autoComplete="postal-code"
                            maxLength={6}
                            className={inputClass}
                            required
                          />
                        </label>

                        <label className="block sm:col-span-2">
                          <span className={labelClass}>Country *</span>

                          <input
                            value={addressForm.country}
                            onChange={(e) =>
                              updateAddressField("country", e.target.value)
                            }
                            autoComplete="country-name"
                            className={inputClass}
                            required
                          />
                        </label>
                      </div>

                      <div className="mt-7 flex flex-col-reverse gap-3 border-t border-[#eff0eb] pt-5 sm:flex-row sm:justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            setShowAddressForm(false);
                            setAddressForm(emptyAddress);
                          }}
                          className="h-12 rounded-xl border border-[#e5e8e0] px-6 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#788675] transition hover:bg-[#f6f7f3]"
                        >
                          Cancel
                        </button>

                        <button
                          type="submit"
                          disabled={savingAddress}
                          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#294633] px-6 text-[10px] font-semibold uppercase tracking-[0.1em] text-white transition hover:bg-[#3a5942] disabled:opacity-60"
                        >
                          {savingAddress ? (
                            <Loader2 size={15} className="animate-spin" />
                          ) : (
                            <Check size={15} />
                          )}

                          {savingAddress
                            ? "Saving address..."
                            : "Save address"}
                        </button>
                      </div>
                    </form>
                  )}

                  {/* ADDRESS LIST */}
                  {addresses.length === 0 ? (
                    <div className="rounded-[24px] border border-dashed border-[#dce2d7] bg-white px-6 py-14 text-center">
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf2eb] text-[#66815f]">
                        <MapPinned size={24} />
                      </div>

                      <h4 className="mt-5 text-base font-semibold">
                        No saved addresses yet
                      </h4>

                      <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-[#92968d]">
                        Add your home or work address to make your next
                        EcoSage checkout easier.
                      </p>

                      {!showAddressForm && (
                        <button
                          type="button"
                          onClick={() => setShowAddressForm(true)}
                          className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-[#294633] px-5 text-[10px] font-semibold uppercase tracking-[0.1em] text-white"
                        >
                          <Plus size={15} />
                          Add your first address
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="grid gap-4 md:grid-cols-2">
                      {addresses.map((address) => (
                        <article
                          key={address._id}
                          className={`relative rounded-[22px] border bg-white p-5 transition ${
                            address.isDefault
                              ? "border-[#b9cbb2] shadow-[0_8px_25px_rgba(44,74,48,0.05)]"
                              : "border-[#e8e9e1]"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf2eb] text-[#526d4e]">
                                {addressIcon(address.type)}
                              </div>

                              <div>
                                <p className="text-sm font-semibold">
                                  {address.type} address
                                </p>

                                {address.isDefault && (
                                  <span className="mt-1 inline-flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-[#64815c]">
                                    <CheckCircle2 size={11} />
                                    Default address
                                  </span>
                                )}
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => deleteAddress(address._id)}
                              disabled={addressAction === address._id}
                              aria-label="Delete address"
                              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#a0a398] transition hover:bg-[#f8eeeb] hover:text-[#a35449] disabled:opacity-50"
                            >
                              {addressAction === address._id ? (
                                <Loader2 size={15} className="animate-spin" />
                              ) : (
                                <Trash2 size={15} />
                              )}
                            </button>
                          </div>

                          <div className="mt-5 border-t border-[#eff0eb] pt-4">
                            <p className="text-sm font-semibold text-[#304735]">
                              {address.fullName}
                            </p>

                            <p className="mt-1 text-xs text-[#7d8879]">
                              {address.phone}
                            </p>

                            <p className="mt-3 text-xs leading-6 text-[#7d8879]">
                              {address.addressLine1}
                              {address.addressLine2 &&
                                `, ${address.addressLine2}`}
                              {address.landmark && `, ${address.landmark}`}
                              <br />
                              {address.city}, {address.state} -{" "}
                              {address.postalCode}
                              <br />
                              {address.country}
                            </p>
                          </div>

                          {!address.isDefault && (
                            <button
                              type="button"
                              onClick={() => setDefaultAddress(address._id)}
                              disabled={addressAction === address._id}
                              className="mt-5 flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#dfe6da] text-[9px] font-semibold uppercase tracking-[0.11em] text-[#55714f] transition hover:bg-[#edf3e9] disabled:opacity-50"
                            >
                              {addressAction === address._id ? (
                                <Loader2 size={13} className="animate-spin" />
                              ) : (
                                <Check size={13} />
                              )}

                              Set as default
                            </button>
                          )}
                        </article>
                      ))}
                    </div>
                  )}
                </section>

                {/* ACCOUNT TOOLS */}
                <section className="mt-10">
                  <div className="mb-5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#81917b]">
                      Your EcoSage
                    </p>

                    <h3 className="mt-1 text-xl font-semibold tracking-tight">
                      Account tools
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-[#92968d]">
                      Manage your purchases, saved products and preferences.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {/* MY ORDERS */}
                    <Link
                      href="/orders"
                      className="group flex items-center gap-4 rounded-[22px] border border-[#e8e9e1] bg-white p-5 text-left transition hover:-translate-y-0.5 hover:border-[#bdcbb9] hover:shadow-[0_12px_30px_rgba(35,59,44,0.06)]"
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#edf2eb] text-[#426044] transition-colors group-hover:bg-[#e1eadf]">
                        <Package size={21} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h4 className="text-sm font-semibold">My Orders</h4>
                        <p className="mt-1 text-xs leading-5 text-[#92968d]">
                          Track deliveries and view your order history.
                        </p>
                      </div>

                      <ArrowUpRight
                        size={18}
                        className="shrink-0 text-[#879681] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    </Link>

                    {/* MY WISHLIST */}
                    <Link
                      href="/wishlist"
                      className="group flex items-center gap-4 rounded-[22px] border border-[#e8e9e1] bg-white p-5 text-left transition hover:-translate-y-0.5 hover:border-[#bdcbb9] hover:shadow-[0_12px_30px_rgba(35,59,44,0.06)]"
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#edf2eb] text-[#426044] transition-colors group-hover:bg-[#e1eadf]">
                        <Heart size={21} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h4 className="text-sm font-semibold">My Wishlist</h4>
                        <p className="mt-1 text-xs leading-5 text-[#92968d]">
                          Revisit your saved sustainable products.
                        </p>
                      </div>

                      <ArrowUpRight
                        size={18}
                        className="shrink-0 text-[#879681] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    </Link>

                    {/* MY ECO IMPACT */}
                    <Link
                      href="/eco-impact"
                      className="group relative flex items-center gap-4 overflow-hidden rounded-[22px] border border-[#dce5d8] bg-[#f0f4ed] p-5 text-left transition hover:-translate-y-0.5 hover:border-[#aebfa7] hover:shadow-[0_12px_30px_rgba(35,59,44,0.07)]"
                    >
                      <div className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full border border-[#78916f]/10 transition-transform duration-500 group-hover:scale-125" />

                      <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#294633] text-white transition-colors group-hover:bg-[#3a5942]">
                        <Sprout size={22} />
                      </div>

                      <div className="relative min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm font-semibold text-[#294633]">
                            My Eco Impact
                          </h4>

                          <span className="rounded-full border border-[#d2dfcc] bg-white/70 px-2 py-0.5 text-[8px] font-semibold uppercase tracking-[0.12em] text-[#67815f]">
                            Explore
                          </span>
                        </div>

                        <p className="mt-1 text-xs leading-5 text-[#778675]">
                          Discover your purchases and their sustainability
                          details.
                        </p>
                      </div>

                      <ArrowUpRight
                        size={18}
                        className="relative shrink-0 text-[#66815f] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    </Link>

                    {/* ECO CALENDAR */}
                    <button
                      type="button"
                      onClick={() => setShowCalendar(true)}
                      className="group flex items-center gap-4 rounded-[22px] border border-[#e8e9e1] bg-white p-5 text-left transition hover:-translate-y-0.5 hover:border-[#bdcbb9] hover:shadow-[0_12px_30px_rgba(35,59,44,0.06)]"
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#edf2eb] text-[#426044] transition-colors group-hover:bg-[#e1eadf]">
                        <CalendarDays size={21} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h4 className="text-sm font-semibold">Eco Calendar</h4>
                        <p className="mt-1 text-xs leading-5 text-[#92968d]">
                          Explore important environmental dates.
                        </p>
                      </div>

                      <ArrowUpRight
                        size={18}
                        className="shrink-0 text-[#879681] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    </button>

                    {/* ACCOUNT SECURITY */}
                    <div className="flex items-center gap-4 rounded-[22px] border border-[#e8e9e1] bg-white p-5 sm:col-span-2">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#edf2eb] text-[#426044]">
                        <ShieldCheck size={21} />
                      </div>

                      <div className="min-w-0">
                        <h4 className="text-sm font-semibold">
                          Account security
                        </h4>

                        <p className="mt-1 text-xs leading-5 text-[#92968d]">
                          Your sign-in and account settings are managed
                          securely through Clerk.
                        </p>
                      </div>
                    </div>
                  </div>
                </section>
              </>
            )}

            {/* FOOTER */}
            <div className="mt-9 flex flex-col items-center justify-between gap-3 border-t border-[#e5e7df] pt-6 text-center sm:flex-row sm:text-left">
              <p className="text-xs text-[#92968d]">
                A more thoughtful way to shop and live.
              </p>

              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#82907d]">
                EcoSage · Conscious living
              </p>
            </div>

            {/* CALENDAR */}
            {showCalendar && (
              <GreenCalendar
                onClose={() => setShowCalendar(false)}
                events={[]}
              />
            )}
          </div>
        )}
      </SignedIn>
    </main>
  );
}
