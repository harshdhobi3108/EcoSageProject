"use client";

import {
  Search,
  ShoppingBag,
  Menu,
  X,
  ArrowUpRight,
  Sparkles,
  UserRound,
  Heart,
} from "lucide-react";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { SignedIn, SignedOut } from "@clerk/nextjs";
import { getCart } from "@/lib/cart";
import { useWishlist } from "@/context/wishlist-context";

interface SearchProduct {
  id: string;
  name: string;
  image?: string;
  price?: number;
  description?: string;
}

const navItems = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Our Story", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function Header() {
  const pathname = usePathname();
  const { count: wishlistCount } = useWishlist();

  const [cartItemCount, setCartItemCount] = useState(0);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchProduct[]>([]);
  const [isLoadingSearch, setIsLoadingSearch] = useState(false);

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  useEffect(() => {
    const updateCartCount = () => {
      setCartItemCount(getCart().itemCount);
    };

    updateCartCount();
    window.addEventListener("cart-updated", updateCartCount);

    return () => {
      window.removeEventListener("cart-updated", updateCartCount);
    };
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!showSearch) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowSearch(false);
        setSearchQuery("");
        setSearchResults([]);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => window.removeEventListener("keydown", handleEscape);
  }, [showSearch]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setIsLoadingSearch(false);
      return;
    }

    let isCurrent = true;

    const fetchResults = async () => {
      setIsLoadingSearch(true);

      try {
        const response = await fetch(
          `/api/products?q=${encodeURIComponent(searchQuery)}`
        );

        if (!response.ok) {
          throw new Error("Search request failed");
        }

        const data = await response.json();

        if (isCurrent) {
          setSearchResults(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        console.error("Search error:", error);

        if (isCurrent) {
          setSearchResults([]);
        }
      } finally {
        if (isCurrent) {
          setIsLoadingSearch(false);
        }
      }
    };

    const timeout = window.setTimeout(fetchResults, 350);

    return () => {
      isCurrent = false;
      window.clearTimeout(timeout);
    };
  }, [searchQuery]);

  const closeSearch = () => {
    setShowSearch(false);
    setSearchQuery("");
    setSearchResults([]);
    setIsLoadingSearch(false);
  };

  return (
    <>
      {/* SEARCH PANEL */}
      {showSearch && (
        <div
          className="fixed inset-0 z-[100] flex items-start justify-center px-4 pt-[10vh] sm:pt-[13vh]"
          role="dialog"
          aria-modal="true"
          aria-label="Search products"
        >
          <button
            type="button"
            aria-label="Close search"
            onClick={closeSearch}
            className="absolute inset-0 bg-[#17221B]/45 backdrop-blur-[3px]"
          />

          <div className="relative z-10 w-full max-w-[650px] border border-[#E9E6DC] bg-[#FCFBF8] shadow-[0_25px_90px_rgba(0,0,0,0.16)]">
            <div className="flex items-center gap-4 border-b border-[#EAE8E0] px-5 sm:px-7">
              <Search
                className="h-[19px] w-[19px] shrink-0 text-[#66745E]"
                strokeWidth={1.5}
              />

              <input
                autoFocus
                type="search"
                placeholder="Search products, collections..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                className="h-[70px] w-full bg-transparent text-[14px] text-[#303A30] outline-none placeholder:text-[#A1A195]"
              />

              <button
                type="button"
                onClick={closeSearch}
                aria-label="Close search"
                className="text-[#7B8075] transition hover:text-[#283B2C]"
              >
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>

            <div className="max-h-[55vh] overflow-y-auto p-4 sm:p-6">
              {!searchQuery.trim() ? (
                <div className="py-10 text-center">
                  <p className="font-serif text-[23px] text-[#303D31]">
                    Discover something meaningful.
                  </p>
                  <p className="mt-2 text-[12px] text-[#999B90]">
                    Search our collection by product or keyword.
                  </p>
                </div>
              ) : isLoadingSearch ? (
                <p className="py-10 text-center text-[13px] text-[#82877A]">
                  Searching...
                </p>
              ) : searchResults.length > 0 ? (
                <div>
                  <p className="mb-4 text-[10px] font-medium uppercase tracking-[0.17em] text-[#98998E]">
                    Matching products
                  </p>

                  <div className="space-y-1">
                    {searchResults.map((product) => (
                      <Link
                        key={product.id}
                        href={`/product/${product.id}`}
                        onClick={closeSearch}
                        className="group flex items-center gap-4 p-3 transition-colors hover:bg-[#F2F1EB]"
                      >
                        <img
                          src={product.image || "/placeholder.jpg"}
                          alt={product.name || "Product"}
                          className="h-[65px] w-[65px] shrink-0 bg-[#EFEEE8] object-cover"
                        />

                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-[13px] font-medium text-[#344236]">
                            {product.name}
                          </h3>

                          {product.price != null && (
                            <p className="mt-1 text-[12px] text-[#71816A]">
                              ₹{product.price}
                            </p>
                          )}

                          {product.description && (
                            <p className="mt-1 line-clamp-1 text-[11px] text-[#96978D]">
                              {product.description}
                            </p>
                          )}
                        </div>

                        <ArrowUpRight className="h-4 w-4 shrink-0 text-[#879080] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </Link>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="py-10 text-center">
                  <p className="font-serif text-[22px] text-[#303D31]">
                    No products found.
                  </p>
                  <p className="mt-2 text-[12px] text-[#999B90]">
                    Try another search term.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MAIN HEADER */}
      <header className="sticky top-0 z-50 border-b border-[#EAE8E0] bg-[#FCFBF8]/95 backdrop-blur-md">
        <div className="mx-auto flex h-[76px] max-w-[1500px] items-center justify-between px-5 sm:h-[84px] sm:px-8 lg:px-14 xl:px-[76px]">
          {/* BRAND */}
          <div className="flex min-w-0 flex-1 items-center">
            <Link
              href="/"
              aria-label="EcoSage home"
              className="group inline-flex flex-col"
            >
              <span className="font-serif text-[31px] font-medium leading-none tracking-[-1.25px] text-[#263B2C] transition-colors group-hover:text-[#64775C] sm:text-[35px]">
                EcoSage
              </span>

              <span className="mt-[6px] text-[8px] font-medium uppercase tracking-[0.23em] text-[#96978B]">
                A considered lifestyle
              </span>
            </Link>
          </div>

          {/* DESKTOP NAVIGATION */}
          <nav
            aria-label="Main navigation"
            className="hidden flex-1 items-center justify-center gap-7 lg:flex xl:gap-10"
          >
            {navItems.map((item) => {
              const active = isActive(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative whitespace-nowrap py-3 text-[12px] font-medium transition-colors ${
                    active
                      ? "text-[#263B2C]"
                      : "text-[#77796F] hover:text-[#263B2C]"
                  }`}
                >
                  {item.label}

                  <span
                    className={`absolute bottom-0 left-0 h-px bg-[#566B50] transition-all duration-300 ${
                      active ? "w-full" : "w-0"
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          {/* RIGHT ACTIONS */}
          <div className="flex flex-1 items-center justify-end gap-1 sm:gap-3">
            {/* SEARCH */}
            <button
              type="button"
              onClick={() => setShowSearch(true)}
              aria-label="Search products"
              className="flex h-10 w-10 items-center justify-center text-[#3D4A3D] transition-colors hover:text-[#879779]"
            >
              <Search className="h-[19px] w-[19px]" strokeWidth={1.5} />
            </button>

            {/* WISHLIST */}
            <Link
              href="/wishlist"
              aria-label={`Wishlist, ${wishlistCount} saved items`}
              className={`relative flex h-10 w-10 items-center justify-center transition-colors hover:text-[#879779] ${
                isActive("/wishlist")
                  ? "text-[#526D4E]"
                  : "text-[#3D4A3D]"
              }`}
            >
              <Heart className="h-[19px] w-[19px]" strokeWidth={1.5} />

              {wishlistCount > 0 && (
                <span className="absolute right-[1px] top-[1px] flex h-[15px] min-w-[15px] items-center justify-center rounded-full bg-[#526D4E] px-1 text-[9px] font-medium text-white">
                  {wishlistCount > 99 ? "99+" : wishlistCount}
                </span>
              )}
            </Link>

            {/* SIGNED OUT */}
            <SignedOut>
              <div className="hidden items-center gap-3 sm:flex">
                <Link
                  href="/sign-in"
                  className="whitespace-nowrap px-2 py-2 text-[11px] font-medium text-[#465646] transition-colors hover:text-[#829174]"
                >
                  Sign in
                </Link>

                <Link
                  href="/sign-up"
                  className="whitespace-nowrap border border-[#304B38] bg-[#304B38] px-4 py-[11px] text-[10px] font-medium uppercase tracking-[0.1em] text-white transition-colors hover:border-[#243B2C] hover:bg-[#243B2C]"
                >
                  Join EcoSage
                </Link>
              </div>

              <Link
                href="/sign-in"
                aria-label="Sign in to your account"
                className="flex h-10 w-10 items-center justify-center text-[#3D4A3D] transition-colors hover:text-[#879779] sm:hidden"
              >
                <UserRound
                  className="h-[19px] w-[19px]"
                  strokeWidth={1.5}
                />
              </Link>
            </SignedOut>

            {/* SIGNED IN: DIRECT PROFILE LINK */}
            <SignedIn>
              <Link
                href="/profile"
                aria-label="My profile"
                className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
                  isActive("/profile")
                    ? "bg-[#edf2eb] text-[#294633]"
                    : "text-[#3D4A3D] hover:bg-[#edf2eb] hover:text-[#526D4E]"
                }`}
              >
                <UserRound size={19} strokeWidth={1.5} />
              </Link>
            </SignedIn>

            {/* SHOPPING BAG */}
            <Link
              href="/cart"
              aria-label={`Shopping bag, ${cartItemCount} items`}
              className="relative flex h-10 w-10 items-center justify-center text-[#3D4A3D] transition-colors hover:text-[#879779]"
            >
              <ShoppingBag
                className="h-[19px] w-[19px]"
                strokeWidth={1.5}
              />

              {cartItemCount > 0 && (
                <span className="absolute right-[2px] top-[2px] flex h-[15px] min-w-[15px] items-center justify-center rounded-full bg-[#344B37] px-1 text-[9px] font-medium text-white">
                  {cartItemCount > 99 ? "99+" : cartItemCount}
                </span>
              )}
            </Link>

            {/* AI ASSISTANT */}
            <Link
              href="/ai-assistant"
              aria-label="AI Assistant"
              className="ml-1 hidden h-9 items-center gap-1.5 border-l border-[#E8E6DD] pl-4 text-[11px] font-medium text-[#68765F] transition-colors hover:text-[#263B2C] xl:flex"
            >
              <Sparkles className="h-[14px] w-[14px]" strokeWidth={1.5} />
              <span>Concierge</span>
            </Link>

            {/* MOBILE MENU */}
            <button
              type="button"
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMenuOpen}
              onClick={() => setIsMenuOpen((open) => !open)}
              className="ml-1 flex h-10 w-10 items-center justify-center text-[#344635] lg:hidden"
            >
              {isMenuOpen ? (
                <X className="h-5 w-5" strokeWidth={1.5} />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>

        {/* MOBILE NAVIGATION */}
        {isMenuOpen && (
          <div className="border-t border-[#EAE8E0] bg-[#FCFBF8] lg:hidden">
            <nav
              aria-label="Mobile navigation"
              className="mx-auto max-w-[1500px] px-6 py-5 sm:px-9"
            >
              <div className="mb-5 flex items-center justify-between">
                <span className="text-[9px] font-medium uppercase tracking-[0.2em] text-[#999A8F]">
                  Explore EcoSage
                </span>

                <span className="font-serif text-sm text-[#52644D]">
                  Thoughtfully selected.
                </span>
              </div>

              <div className="divide-y divide-[#EAE8E0]">
                {navItems.map((item) => {
                  const active = isActive(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsMenuOpen(false)}
                      className={`flex items-center justify-between py-[17px] text-[14px] ${
                        active
                          ? "font-medium text-[#263B2C]"
                          : "text-[#72766D]"
                      }`}
                    >
                      {item.label}
                      <ArrowUpRight className="h-4 w-4 text-[#929589]" />
                    </Link>
                  );
                })}

                {/* MOBILE WISHLIST */}
                <Link
                  href="/wishlist"
                  onClick={() => setIsMenuOpen(false)}
                  className={`flex items-center justify-between py-[17px] text-[14px] ${
                    isActive("/wishlist")
                      ? "font-medium text-[#263B2C]"
                      : "text-[#72766D]"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Heart size={16} strokeWidth={1.5} />
                    Wishlist
                  </span>

                  <span className="flex items-center gap-3">
                    {wishlistCount > 0 && (
                      <span className="text-[10px] tabular-nums text-[#71866D]">
                        {wishlistCount} saved
                      </span>
                    )}
                    <ArrowUpRight className="h-4 w-4 text-[#929589]" />
                  </span>
                </Link>

                {/* MOBILE AI */}
                <Link
                  href="/ai-assistant"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center justify-between py-[17px] text-[14px] text-[#72766D]"
                >
                  <span className="flex items-center gap-2">
                    AI Concierge
                    <Sparkles className="h-3.5 w-3.5 text-[#829174]" />
                  </span>

                  <ArrowUpRight className="h-4 w-4 text-[#929589]" />
                </Link>

                {/* MOBILE AUTH */}
                <SignedOut>
                  <Link
                    href="/sign-in"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center justify-between py-[17px] text-[14px] text-[#72766D]"
                  >
                    Sign in
                    <UserRound className="h-4 w-4" />
                  </Link>

                  <Link
                    href="/sign-up"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center justify-between py-[17px] text-[14px] font-medium text-[#304B38]"
                  >
                    Join EcoSage
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </SignedOut>

                <SignedIn>
                  <Link
                    href="/profile"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center justify-between py-[17px] text-[14px] text-[#72766D]"
                  >
                    My Profile
                    <UserRound size={17} />
                  </Link>
                </SignedIn>
              </div>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}