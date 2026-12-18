
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Leaf,
  MoveUpRight,
  Sparkles,
} from "lucide-react";

import { ProductGrid } from "@/components/product-grid";
import { Product } from "@/lib/products";

const editorialCards = [
  {
    number: "01",
    eyebrow: "THE CONSIDERED HOME",
    title: "Make room for what matters.",
    description:
      "Thoughtful details. Natural textures. Spaces that feel like you.",
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1100&q=85",
  },
  {
    number: "02",
    eyebrow: "EVERYDAY RITUALS",
    title: "Find beauty in the everyday.",
    description:
      "Discover simple essentials that bring intention to daily routines.",
    image:
      "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=1100&q=85",
  },
  {
    number: "03",
    eyebrow: "A NATURAL PERSPECTIVE",
    title: "Come back to simplicity.",
    description:
      "A fresh perspective inspired by nature, balance and mindful living.",
    image:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1100&q=85",
  },
];

const principles = [
  {
    number: "01",
    title: "Choose with intention",
    description:
      "Look beyond the ordinary. Make room for products and decisions that feel considered.",
  },
  {
    number: "02",
    title: "Keep it meaningful",
    description:
      "A more thoughtful lifestyle is built through everyday decisions, not overnight changes.",
  },
  {
    number: "03",
    title: "Live a little lighter",
    description:
      "Find your own balance through simplicity, awareness and a closer connection with nature.",
  },
];

function SectionEyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="h-px w-8 bg-[#83947B]" />
      <span className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#7B8C73]">
        {children}
      </span>
    </div>
  );
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    const fetchProducts = async () => {
      try {
        const response = await fetch("/api/products", {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await response.json();

        if (Array.isArray(data)) {
          const featuredProducts = data
            .filter(
              (product) =>
                typeof product.ecoScore === "number" &&
                Number.isFinite(product.ecoScore)
            )
            .sort((a, b) => b.ecoScore - a.ecoScore)
            .slice(0, 12);

          setProducts(featuredProducts);
        } else {
          setProducts([]);
        }
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        console.error("Failed to fetch homepage products:", error);
        setProducts([]);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => controller.abort();
  }, []);

  return (
    <main className="overflow-hidden bg-[#F8F7F2] text-[#263A2D]">

      {/* HERO */}

      <section className="relative bg-[#F3F2EB]">
        <div className="mx-auto grid max-w-[1800px] lg:min-h-[690px] lg:grid-cols-[0.88fr_1.12fr] xl:min-h-[760px]">

          <div className="relative z-10 flex flex-col justify-center px-6 py-16 sm:px-12 sm:py-20 lg:px-14 lg:py-24 xl:px-20 2xl:px-24">
            <SectionEyebrow>
              A MORE CONSIDERED WAY OF LIVING
            </SectionEyebrow>

            <h1 className="mt-8 max-w-[620px] font-serif text-[clamp(3.35rem,6vw,6.15rem)] font-normal leading-[0.94] tracking-[-0.067em] text-[#243A2C]">
              Less, but
              <span className="block italic text-[#82947A]">
                better.
              </span>
              <span className="block">By nature.</span>
            </h1>

            <p className="mt-7 max-w-[390px] text-[13px] leading-[1.95] text-[#727B70] sm:text-[14px]">
              Discover a thoughtfully curated collection for
              everyday living. Products, details and ideas that
              invite you to make more intentional choices.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-5">
              <Link
                href="/shop"
                className="group inline-flex h-[56px] items-center gap-9 bg-[#294633] px-7 text-[10px] font-semibold uppercase tracking-[0.15em] text-white shadow-[0_12px_30px_rgba(35,62,43,0.12)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1D3325] hover:shadow-[0_16px_34px_rgba(35,62,43,0.18)]"
              >
                Explore the collection
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" />
              </Link>

              <Link
                href="/about"
                className="group inline-flex items-center gap-2 text-[11px] font-semibold text-[#425B46]"
              >
                Our philosophy
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>

            <div className="mt-12 flex items-center gap-4 border-t border-[#D9DDD3] pt-5 sm:mt-16">
              <Leaf className="h-4 w-4 text-[#819478]" />
              <span className="text-[9px] uppercase tracking-[0.19em] text-[#858E80]">
                Thoughtful choices. Everyday living.
              </span>
            </div>
          </div>

          <div className="relative min-h-[430px] overflow-hidden bg-[#D9DDD2] sm:min-h-[560px] lg:min-h-[690px] xl:min-h-[760px]">
            <img
              src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=2000&q=90"
              alt="Beautifully considered contemporary living space"
              fetchPriority="high"
              className="absolute inset-0 h-full w-full object-cover object-[52%_center] transition-transform duration-[1800ms] hover:scale-[1.035]"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#17291F]/65 via-[#17291F]/[0.04] to-[#17291F]/10" />

            <div className="absolute bottom-7 left-6 right-6 sm:bottom-11 sm:left-10 sm:right-10 lg:left-12 lg:right-12">
              <div className="flex items-end justify-between gap-4 border-t border-white/40 pt-5">
                <div>
                  <span className="text-[9px] font-medium uppercase tracking-[0.22em] text-white/75">
                    THE ECOSAGE EDIT
                  </span>
                  <p className="mt-3 font-serif text-[27px] leading-tight text-white sm:text-[38px]">
                    Objects for a more considered life.
                  </p>
                </div>

                <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/60 text-white sm:flex">
                  <ArrowUpRight className="h-5 w-5" />
                </span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* BRAND POSITIONING STRIP */}

      <section className="border-y border-[#E5E5DC] bg-[#FBFAF6]">
        <div className="mx-auto grid max-w-[1500px] grid-cols-1 divide-y divide-[#E5E5DC] px-6 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-10 lg:px-16">

          <div className="flex items-center gap-4 py-7 sm:justify-center sm:py-9">
            <Leaf className="h-[19px] w-[19px] shrink-0 text-[#82947A]" />
            <div>
              <p className="font-serif text-[16px] text-[#304936]">
                Thoughtful selection
              </p>
              <p className="mt-1 text-[10px] text-[#8B9286]">
                Discover with intention
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 py-7 sm:justify-center sm:py-9">
            <Sparkles className="h-[19px] w-[19px] shrink-0 text-[#82947A]" />
            <div>
              <p className="font-serif text-[16px] text-[#304936]">
                Everyday inspiration
              </p>
              <p className="mt-1 text-[10px] text-[#8B9286]">
                Beauty in the little things
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 py-7 sm:justify-center sm:py-9">
            <span className="font-serif text-[25px] italic text-[#82947A]">
              III
            </span>
            <div>
              <p className="font-serif text-[16px] text-[#304936]">
                Conscious living
              </p>
              <p className="mt-1 text-[10px] text-[#8B9286]">
                Small steps, meaningful habits
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* FEATURED COLLECTION */}

      <section className="bg-[#FBFAF6] py-20 sm:py-24 lg:py-28">
        <div className="mx-auto max-w-[1600px] px-5 sm:px-10 lg:px-16 xl:px-24">

          <div className="mb-11 flex flex-col justify-between gap-7 sm:mb-14 sm:flex-row sm:items-end">
            <div>
              <SectionEyebrow>
                SELECTED WITH INTENTION
              </SectionEyebrow>

              <h2 className="mt-6 font-serif text-[clamp(2.6rem,4.8vw,4.3rem)] leading-[1.05] tracking-[-0.055em] text-[#294633]">
                The everyday
                <span className="italic text-[#87977E]">
                  {" "}edit.
                </span>
              </h2>

              <p className="mt-4 max-w-[390px] text-[12px] leading-[1.9] text-[#82897D]">
                A selection of products to bring a little more
                thoughtfulness into your everyday.
              </p>
            </div>

            <Link
              href="/shop"
              className="group inline-flex w-fit items-center gap-3 border-b border-[#AAB7A1] pb-2 text-[10px] font-semibold uppercase tracking-[0.13em] text-[#36523C] transition-colors hover:border-[#294633]"
            >
              View all products
              <MoveUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" />
            </Link>
          </div>

          <ProductGrid
            products={products}
            loading={loading}
            showFilters={false}
          />

          {!loading && products.length === 0 && (
            <div className="mt-8 border border-[#E5E7DE] bg-white/50 px-6 py-12 text-center">
              <p className="font-serif text-2xl text-[#304936]">
                Something thoughtful is on its way.
              </p>
              <p className="mt-3 text-[11px] text-[#858D80]">
                Explore the complete collection to discover available products.
              </p>
              <Link
                href="/shop"
                className="mt-6 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.13em] text-[#36523C]"
              >
                Visit the shop
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          )}

          <div className="mt-12 flex justify-center sm:mt-16">
            <Link
              href="/shop"
              className="group inline-flex h-[50px] items-center gap-8 border border-[#D6DDD2] px-7 text-[10px] font-semibold uppercase tracking-[0.13em] text-[#36523C] transition-all duration-300 hover:border-[#294633] hover:bg-[#294633] hover:text-white"
            >
              Discover everything
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" />
            </Link>
          </div>

        </div>
      </section>

      {/* EDITORIAL DISCOVERY */}

      <section className="bg-[#ECEFE7] py-20 sm:py-24 lg:py-28">
        <div className="mx-auto max-w-[1600px] px-5 sm:px-10 lg:px-16 xl:px-24">

          <div className="mb-12 grid gap-7 md:grid-cols-[1fr_0.65fr] md:items-end lg:mb-16">
            <div>
              <SectionEyebrow>
                THE ART OF EVERYDAY LIVING
              </SectionEyebrow>

              <h2 className="mt-6 max-w-[650px] font-serif text-[clamp(2.7rem,5vw,4.5rem)] leading-[1.04] tracking-[-0.055em] text-[#294633]">
                Find your own
                <span className="italic text-[#87977E]">
                  {" "}kind of balance.
                </span>
              </h2>
            </div>

            <p className="max-w-[350px] text-[12px] leading-[2] text-[#788477] md:justify-self-end">
              The way we live is shaped by little things.
              Explore inspiration for spaces, rituals and
              choices that make everyday life meaningful.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3 md:gap-5 lg:gap-6">
            {editorialCards.map((card) => (
              <Link
                key={card.number}
                href="/shop"
                className="group relative block"
              >
                <div className="relative aspect-[4/4.9] overflow-hidden bg-[#DDE0D5] shadow-[0_16px_45px_rgba(35,55,39,0.07)]">
                  <img
                    src={card.image}
                    alt={card.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.055]"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-[#17291F]/80 via-[#17291F]/5 to-transparent transition-opacity duration-500 group-hover:from-[#17291F]/90" />

                  <div className="absolute left-6 right-6 top-6 flex items-center gap-3">
                    <span className="font-serif text-lg italic text-white">
                      {card.number}
                    </span>
                    <span className="h-px w-6 bg-white/70" />
                    <span className="text-[8px] font-semibold uppercase tracking-[0.18em] text-white">
                      {card.eyebrow}
                    </span>
                  </div>

                  <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-7 lg:p-8">
                    <h3 className="max-w-[290px] font-serif text-[29px] leading-[1.12] text-white lg:text-[32px]">
                      {card.title}
                    </h3>

                    <p className="mt-3 max-w-[270px] text-[10px] leading-[1.9] text-white/75">
                      {card.description}
                    </p>

                    <div className="mt-6 flex items-center justify-between border-t border-white/30 pt-4">
                      <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-white">
                        Explore
                      </span>

                      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/60 text-white transition-all duration-300 group-hover:border-white group-hover:bg-white group-hover:text-[#294633]">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

        </div>
      </section>

      {/* BRAND STORY */}

      <section className="bg-[#F8F7F1]">
        <div className="mx-auto grid max-w-[1600px] lg:grid-cols-[1fr_1fr]">

          <div className="flex flex-col justify-center px-6 py-20 sm:px-12 sm:py-24 lg:px-16 lg:py-28 xl:px-24">
            <SectionEyebrow>
              THE ECOSAGE PHILOSOPHY
            </SectionEyebrow>

            <h2 className="mt-8 max-w-[650px] font-serif text-[clamp(2.9rem,5.2vw,5.4rem)] leading-[1.04] tracking-[-0.06em] text-[#294633]">
              A better way to
              <span className="block italic text-[#829477]">
                think about
              </span>
              everyday living.
            </h2>

            <p className="mt-8 max-w-[450px] text-[13px] leading-[2.1] text-[#788174]">
              EcoSage is built around a simple idea: the things
              we bring into our lives deserve consideration.
              We believe conscious living starts with awareness,
              thoughtful decisions and an appreciation for
              simplicity.
            </p>

            <Link
              href="/about"
              className="group mt-9 inline-flex w-fit items-center gap-4 border-b border-[#A5B29B] pb-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#34533D] transition-colors hover:border-[#294633]"
            >
              Get to know EcoSage
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="relative min-h-[420px] overflow-hidden bg-[#DDE0D5] sm:min-h-[560px] lg:min-h-[680px]">
            <img
              src="https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1400&q=90"
              alt="Sunlight filtering through a natural forest landscape"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 hover:scale-[1.035]"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#17291F]/40 via-transparent to-transparent" />

            <div className="absolute bottom-8 left-8 right-8 sm:bottom-12 sm:left-12 sm:right-12">
              <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-white/75">
                OUR POINT OF VIEW
              </span>
              <p className="mt-3 max-w-[400px] font-serif text-3xl leading-[1.15] text-white sm:text-4xl">
                A philosophy to live by. Not a trend to follow.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* PRINCIPLES */}

      <section className="bg-[#E9ECE3]">
        <div className="mx-auto max-w-[1500px] px-6 py-20 sm:px-10 sm:py-24 lg:px-16 lg:py-24">

          <div className="flex flex-col justify-between gap-5 border-b border-[#D3D9CE] pb-7 sm:flex-row sm:items-end">
            <div>
              <SectionEyebrow>
                WHAT GUIDES US
              </SectionEyebrow>
              <h2 className="mt-5 font-serif text-3xl tracking-[-0.04em] text-[#294633] sm:text-4xl">
                The principles behind the brand.
              </h2>
            </div>

            <span className="text-[9px] uppercase tracking-[0.17em] text-[#899385]">
              The EcoSage perspective
            </span>
          </div>

          <div className="grid gap-9 pt-10 sm:grid-cols-3 sm:gap-7 lg:gap-12">
            {principles.map((principle, index) => (
              <div
                key={principle.number}
                className={
                  index === 1
                    ? "border-[#D3D9CE] sm:border-x sm:px-7 lg:px-10"
                    : ""
                }
              >
                <span className="font-serif text-xl italic text-[#8B9B81]">
                  {principle.number}
                </span>

                <h3 className="mt-5 font-serif text-[23px] text-[#294633]">
                  {principle.title}
                </h3>

                <p className="mt-4 max-w-[310px] text-[11px] leading-[2] text-[#7B8679]">
                  {principle.description}
                </p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* FINAL CTA */}

      <section className="relative overflow-hidden bg-[#233D2D] px-6 py-24 text-center sm:px-10 sm:py-28 lg:py-32">

        <div className="pointer-events-none absolute -left-24 -top-32 h-[350px] w-[350px] rounded-full border border-white/[0.07]" />
        <div className="pointer-events-none absolute -right-28 -bottom-40 h-[440px] w-[440px] rounded-full border border-white/[0.07]" />

        <div className="relative mx-auto max-w-[850px]">
          <div className="mb-8 flex items-center justify-center gap-3">
            <span className="h-px w-7 bg-[#A5B59A]" />
            <span className="text-[9px] font-semibold uppercase tracking-[0.23em] text-[#B3C1A8]">
              A little more intention
            </span>
            <span className="h-px w-7 bg-[#A5B59A]" />
          </div>

          <h2 className="font-serif text-[clamp(2.8rem,6.2vw,5.6rem)] leading-[1.03] tracking-[-0.055em] text-[#F8F7F0]">
            Make everyday
            <span className="block italic text-[#B3C3A7]">
              a little more meaningful.
            </span>
          </h2>

          <p className="mx-auto mt-7 max-w-[430px] text-[12px] leading-[2] text-white/65">
            Explore the EcoSage collection and discover
            thoughtful ideas for the way you live.
          </p>

          <Link
            href="/shop"
            className="group mt-10 inline-flex h-[54px] items-center gap-8 bg-[#F8F7F0] px-8 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#294633] transition-all duration-300 hover:bg-white"
          >
            Explore EcoSage
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" />
          </Link>

          <div className="mt-14 flex items-center justify-center gap-3 text-white/45">
            <span className="h-px w-7 bg-white/25" />
            <Leaf className="h-3.5 w-3.5" />
            <span className="text-[8px] font-medium uppercase tracking-[0.22em]">
              Live a little lighter
            </span>
            <span className="h-px w-7 bg-white/25" />
          </div>
        </div>
      </section>

    </main>
  );
}
