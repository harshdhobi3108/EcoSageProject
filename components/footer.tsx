
import Link from "next/link";
import {
  ArrowUpRight,
  Leaf,
  Mail,
} from "lucide-react";

const footerGroups = [
  {
    title: "Explore",
    links: [
      { label: "Shop all", href: "/shop" },
      { label: "Categories", href: "/categories" },
      { label: "Our story", href: "/about" },
      { label: "Contact us", href: "/contact" },
    ],
  },
  {
    title: "Discover",
    links: [
      { label: "AI Assistant", href: "/ai-assistant" },
      { label: "Eco Calendar", href: "/eco-calendar" },
    ],
  },
  {
    title: "Your account",
    links: [
      { label: "My profile", href: "/profile" },
      { label: "Shopping bag", href: "/cart" },
      { label: "My orders", href: "/orders" },
      { label: "My wishlist", href: "/wishlist" },
      { label: "My eco-impact", href: "/eco-impact" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-[#19382B] text-[#F4F2E9]">
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-16">

        {/* Main footer */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-12 py-14 sm:grid-cols-2 lg:grid-cols-[1.65fr_1fr_1fr_1fr] lg:gap-14 lg:py-[76px]">

          {/* Brand */}
          <div className="col-span-2 max-w-[360px] lg:col-span-1">
            <Link
              href="/"
              aria-label="EcoSage home"
              className="group inline-flex items-center gap-3"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#A9B99F]/35 transition-colors group-hover:bg-white/10">
                <Leaf
                  size={19}
                  strokeWidth={1.5}
                  className="text-[#C2D0B8]"
                />
              </span>

              <span className="font-serif text-[32px] leading-none tracking-[-0.055em]">
                EcoSage
              </span>
            </Link>

            <p className="mt-6 max-w-[310px] text-[13px] leading-[1.9] text-[#BBC8BB]">
              Thoughtfully chosen essentials for a more conscious,
              considered and sustainable way of living.
            </p>

            <Link
              href="/shop"
              className="group mt-7 inline-flex items-center gap-2 border-b border-[#A9B99F]/50 pb-1.5 text-[11px] font-medium uppercase tracking-[0.13em] text-[#E5E9DE] transition-colors hover:border-white hover:text-white"
            >
              Discover EcoSage
              <ArrowUpRight
                size={14}
                className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>

            <Link
              href="/contact"
              className="mt-8 flex w-fit items-center gap-2 text-[12px] text-[#AEBEAF] transition-colors hover:text-white"
            >
              <Mail size={14} strokeWidth={1.6} />
              Get in touch
            </Link>
          </div>

          {/* Link groups */}
          {footerGroups.map((group) => (
            <div key={group.title}>
              <h3 className="text-[10px] font-semibold uppercase tracking-[0.19em] text-[#E0E6DA]">
                {group.title}
              </h3>

              <ul className="mt-7 space-y-[18px]">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-1.5 text-[13px] text-[#B6C3B6] transition-colors duration-200 hover:text-white"
                    >
                      {link.label}

                      <ArrowUpRight
                        size={12}
                        strokeWidth={1.6}
                        className="opacity-0 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col gap-5 border-t border-white/[0.14] py-6 sm:flex-row sm:items-center sm:justify-between">

          <p className="text-[11px] tracking-wide text-[#AEBBAE]">
            © {new Date().getFullYear()} EcoSage. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              href="/about"
              className="text-[11px] text-[#AEBBAE] transition-colors hover:text-white"
            >
              About us
            </Link>

            <Link
              href="/contact"
              className="text-[11px] text-[#AEBBAE] transition-colors hover:text-white"
            >
              Contact
            </Link>

            <span className="hidden h-3 w-px bg-white/20 sm:block" />

            <span className="text-[11px] tracking-wide text-[#B8C7AC]">
              Live thoughtfully.
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
