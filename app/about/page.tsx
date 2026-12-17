
"use client";

import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  Leaf,
  Recycle,
  Sparkles,
  Globe2,
  MoveUpRight,
} from "lucide-react";

const principles = [
  {
    number: "01",
    title: "Choose with intention",
    description:
      "We believe better everyday living begins with being more thoughtful about what we bring into our lives.",
    detail: "MINDFUL EVERYDAY CHOICES",
    icon: Leaf,
  },
  {
    number: "02",
    title: "Make better alternatives accessible",
    description:
      "Discovering more conscious alternatives shouldn't feel complicated. We're here to make the journey simpler.",
    detail: "ACCESSIBLE DISCOVERY",
    icon: Recycle,
  },
  {
    number: "03",
    title: "Let technology help",
    description:
      "We bring thoughtful commerce and intelligent discovery together to help people make more informed choices.",
    detail: "INTELLIGENT EXPERIENCES",
    icon: Sparkles,
  },
];

const founders = [
  { number: "01", name: "Harsh" },
  { number: "02", name: "Shivaansh" },
  { number: "03", name: "Probin" },
];

export default function AboutPage() {
  return (
    <main className="overflow-hidden bg-[#FAF9F6] text-[#263A30]">

      {/* HERO */}
      <section className="relative isolate flex min-h-[650px] items-end bg-[#19382B] sm:min-h-[720px] lg:min-h-[790px]">
        <div className="absolute inset-0 -z-20">
          <img
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=2200&q=90"
            alt="A thoughtfully designed lifestyle space"
            className="h-full w-full object-cover object-center"
          />
        </div>

        <div className="absolute inset-0 -z-10 bg-[#10251B]/55" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#10251B]/90 via-[#10251B]/55 to-[#10251B]/10" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-56 bg-gradient-to-t from-[#10251B]/65 to-transparent" />

        <div className="mx-auto w-full max-w-[1440px] px-6 pb-24 pt-36 sm:px-10 sm:pb-28 lg:px-20 lg:pb-32">
          <div className="max-w-[950px]">
            <div className="mb-9 flex items-center gap-3">
              <span className="h-px w-10 bg-[#C3D0B8]" />
              <span className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#DCE5D7]">
                A little about us
              </span>
            </div>

            <h1 className="font-serif text-[48px] leading-[1.04] tracking-[-0.055em] text-[#FAF9F6] sm:text-7xl lg:text-[100px]">
              A more thoughtful
              <br />
              way to <span className="italic text-[#C4D1B9]">live.</span>
            </h1>

            <div className="mt-9 flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
              <p className="max-w-[490px] text-[14px] leading-[1.95] text-white/75 sm:text-base">
                The things we choose every day shape more than our routines.
                They reflect what matters to us. EcoSage exists to make those
                choices feel more thoughtful, accessible and effortless.
              </p>

              <div className="flex shrink-0 flex-wrap items-center gap-6">
                <Link
                  href="/shop"
                  className="group inline-flex items-center gap-3 border-b border-[#C4D1B9]/70 pb-2 text-[12px] font-medium uppercase tracking-[0.12em] text-white transition hover:border-white"
                >
                  Discover EcoSage
                  <ArrowUpRight
                    size={15}
                    className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                  />
                </Link>

                <a
                  href="#our-story"
                  aria-label="Explore our story"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 text-white transition hover:bg-white hover:text-[#19382B]"
                >
                  <ArrowDown size={17} />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-8 right-8 hidden text-[9px] uppercase tracking-[0.24em] text-white/55 lg:block">
          Thoughtfully, by EcoSage
        </div>
      </section>

      {/* STORY INTRODUCTION */}
      <section
        id="our-story"
        className="px-6 py-24 sm:px-10 sm:py-28 lg:px-20 lg:py-36"
      >
        <div className="mx-auto grid max-w-[1280px] gap-14 lg:grid-cols-[0.75fr_1.25fr] lg:gap-24">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-px w-7 bg-[#82917F]" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#82917F]">
                01 / Our beginning
              </span>
            </div>

            <h2 className="mt-9 font-serif text-[36px] leading-[1.17] tracking-[-0.04em] text-[#304638] sm:text-[46px]">
              Small choices.
              <br />
              <span className="italic text-[#82917F]">
                A bigger perspective.
              </span>
            </h2>

            <div className="mt-12 hidden h-px w-20 bg-[#B6C1AE] lg:block" />
          </div>

          <div className="lg:pt-1">
            <h3 className="max-w-[730px] font-serif text-[32px] leading-[1.2] tracking-[-0.04em] text-[#293D31] sm:text-[42px] lg:text-[52px]">
              Conscious living shouldn't be complicated.
            </h3>

            <div className="mt-8 max-w-[650px] space-y-6 text-[14px] leading-[2] text-[#737D73] sm:text-[15px]">
              <p>
                EcoSage began with a simple idea: making more thoughtful
                everyday choices should be easier. With so many products
                and alternatives to explore, finding what aligns with
                your values can sometimes feel overwhelming.
              </p>

              <p>
                We wanted to create a space where discovering products,
                exploring alternatives and learning about more conscious
                ways of living could come together in one experience.
              </p>

              <p>
                That idea became EcoSage — a place where thoughtful
                discovery meets technology, and where better everyday
                choices can begin with something simple.
              </p>
            </div>

            <div className="mt-11 border-t border-[#E2E4DB] pt-7">
              <p className="max-w-[500px] font-serif text-[21px] italic leading-relaxed text-[#536A55] sm:text-[25px]">
                "A more thoughtful everyday begins with what we choose."
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* VISUAL BRAND STATEMENT */}
      <section className="px-4 sm:px-8 lg:px-12">
        <div className="relative mx-auto h-[420px] max-w-[1600px] overflow-hidden sm:h-[540px] lg:h-[650px]">
          <img
            src="https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=2200&q=90"
            alt="Natural materials and considered everyday living"
            className="h-full w-full object-cover transition-transform duration-[1200ms] hover:scale-[1.025]"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-[#14251D]/80 via-[#14251D]/15 to-transparent" />

          <div className="absolute bottom-9 left-7 right-7 sm:bottom-14 sm:left-12 lg:bottom-16 lg:left-16">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#D0D9C7]" />
              <span className="text-[10px] font-medium uppercase tracking-[0.24em] text-white/75">
                Our perspective
              </span>
            </div>

            <h2 className="mt-6 font-serif text-[35px] leading-[1.12] tracking-[-0.04em] text-white sm:text-5xl lg:text-[66px]">
              Thoughtful by nature.
              <br />
              <span className="italic text-[#D0DBC7]">
                Intentional by choice.
              </span>
            </h2>
          </div>

          <div className="absolute right-7 top-7 hidden text-[9px] uppercase tracking-[0.2em] text-white/65 sm:block lg:right-12 lg:top-12">
            ECO / SAGE — 001
          </div>
        </div>
      </section>

      {/* PHILOSOPHY */}
      <section className="px-6 py-24 sm:px-10 sm:py-28 lg:px-20 lg:py-36">
        <div className="mx-auto max-w-[1280px]">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-end">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-px w-7 bg-[#82917F]" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#82917F]">
                  02 / What guides us
                </span>
              </div>

              <h2 className="mt-8 max-w-[600px] font-serif text-[39px] leading-[1.12] tracking-[-0.045em] sm:text-5xl lg:text-[61px]">
                A philosophy built around
                <span className="italic text-[#82917F]"> doing better.</span>
              </h2>
            </div>

            <p className="max-w-[470px] text-[14px] leading-[2] text-[#737D73] lg:justify-self-end lg:pb-2 sm:text-[15px]">
              We don't believe thoughtful living needs to be perfect.
              It starts with curiosity, grows through awareness and
              becomes part of everyday life through the choices we make.
            </p>
          </div>

          <div className="mt-16 grid gap-4 md:grid-cols-3 lg:mt-20">
            {principles.map((principle) => {
              const Icon = principle.icon;

              return (
                <article
                  key={principle.number}
                  className="group relative flex min-h-[310px] flex-col border border-[#E3E5DC] bg-[#FDFCF9] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#A8B7A1] hover:shadow-[0_18px_45px_rgba(39,62,44,0.07)] sm:p-9 lg:min-h-[350px]"
                >
                  <div className="flex items-start justify-between">
                    <span className="font-serif text-[28px] text-[#A2AE9A]">
                      {principle.number}
                    </span>

                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EEF0E8] text-[#536A55] transition-colors group-hover:bg-[#304638] group-hover:text-white">
                      <Icon size={19} strokeWidth={1.5} />
                    </div>
                  </div>

                  <div className="mt-12">
                    <span className="text-[9px] font-semibold uppercase tracking-[0.17em] text-[#929D8C]">
                      {principle.detail}
                    </span>

                    <h3 className="mt-4 max-w-[260px] font-serif text-[25px] leading-[1.2] tracking-[-0.025em] text-[#304638] sm:text-[28px]">
                      {principle.title}
                    </h3>

                    <p className="mt-4 text-[13px] leading-[1.9] text-[#788277]">
                      {principle.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* TECHNOLOGY */}
      <section className="bg-[#EEF0E9] px-6 py-24 sm:px-10 sm:py-28 lg:px-20 lg:py-36">
        <div className="mx-auto grid max-w-[1280px] items-center gap-14 lg:grid-cols-[1fr_1fr] lg:gap-24">
          <div className="relative">
            <div className="aspect-[4/4.5] overflow-hidden bg-[#DCE2D6]">
              <img
                src="https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=85"
                alt="Technology and thoughtful innovation"
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.035]"
              />
            </div>

            <div className="absolute -bottom-7 -right-3 flex h-[112px] w-[112px] items-center justify-center rounded-full border-[6px] border-[#EEF0E9] bg-[#304638] text-[#F8F7F1] sm:-right-6 sm:h-[145px] sm:w-[145px]">
              <div className="text-center">
                <Sparkles className="mx-auto mb-2 h-5 w-5" strokeWidth={1.4} />
                <span className="text-[9px] uppercase leading-relaxed tracking-[0.16em]">
                  Thoughtful
                  <br />
                  discovery
                </span>
              </div>
            </div>
          </div>

          <div className="pt-4 lg:pl-2">
            <div className="flex items-center gap-3">
              <span className="h-px w-7 bg-[#82917F]" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#82917F]">
                03 / Thought meets technology
              </span>
            </div>

            <h2 className="mt-8 font-serif text-[39px] leading-[1.12] tracking-[-0.045em] sm:text-5xl lg:text-[59px]">
              A little intelligence.
              <br />
              <span className="italic text-[#82917F]">
                A more personal discovery.
              </span>
            </h2>

            <div className="mt-8 max-w-[510px] space-y-6 text-[14px] leading-[2] text-[#737D73] sm:text-[15px]">
              <p>
                Technology should make everyday experiences more useful,
                not more complicated. That's why we're exploring how
                artificial intelligence can make product discovery
                more relevant and intuitive.
              </p>

              <p>
                Our AI Assistant brings another way to explore EcoSage,
                helping you discover products and alternatives based
                on what matters to you.
              </p>
            </div>

            <Link
              href="/ai-assistant"
              className="group mt-10 inline-flex items-center gap-4 border-b border-[#82917F] pb-3 text-[12px] font-semibold uppercase tracking-[0.1em] text-[#304638] transition hover:border-[#304638]"
            >
              Meet our AI Assistant
              <ArrowUpRight
                size={15}
                className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* FOUNDERS */}
      <section className="px-6 py-24 sm:px-10 sm:py-28 lg:px-20 lg:py-36">
        <div className="mx-auto max-w-[1280px]">
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-px w-7 bg-[#82917F]" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#82917F]">
                  04 / The people behind it
                </span>
              </div>

              <h2 className="mt-8 font-serif text-[40px] leading-[1.12] tracking-[-0.045em] sm:text-5xl lg:text-[61px]">
                An idea brought
                <br />
                <span className="italic text-[#82917F]">
                  to life together.
                </span>
              </h2>
            </div>

            <div className="lg:pt-12">
              <p className="max-w-[650px] text-[14px] leading-[2] text-[#737D73] sm:text-[15px]">
                EcoSage is built around a shared belief that everyday
                choices deserve more thought. What began as an idea
                between three people is growing into a platform for
                discovering a more considered way of living.
              </p>

              <div className="mt-12 border-y border-[#E1E4DB]">
                {founders.map((founder) => (
                  <div
                    key={founder.number}
                    className="group flex items-center justify-between border-b border-[#E1E4DB] py-6 last:border-b-0 sm:py-7"
                  >
                    <div className="flex items-center gap-7 sm:gap-12">
                      <span className="text-[10px] tracking-[0.18em] text-[#9AA397]">
                        {founder.number}
                      </span>

                      <h3 className="font-serif text-[25px] tracking-[-0.025em] text-[#304638] transition-transform duration-300 group-hover:translate-x-1 sm:text-[32px]">
                        {founder.name}
                      </h3>
                    </div>

                    <MoveUpRight
                      size={19}
                      strokeWidth={1.3}
                      className="text-[#9AA397] transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#304638]"
                    />
                  </div>
                ))}
              </div>

              <p className="mt-6 text-[10px] uppercase tracking-[0.16em] text-[#929A8F]">
                The people behind EcoSage
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CLOSING CTA */}
      <section className="relative isolate overflow-hidden bg-[#19382B] px-6 py-28 text-center sm:px-10 lg:py-36">
        <div className="pointer-events-none absolute -left-36 -top-44 -z-10 h-[440px] w-[440px] rounded-full border border-white/[0.08]" />
        <div className="pointer-events-none absolute -right-40 -bottom-48 -z-10 h-[520px] w-[520px] rounded-full border border-white/[0.08]" />

        <div className="relative mx-auto max-w-[850px]">
          <div className="flex items-center justify-center gap-3">
            <span className="h-px w-7 bg-[#AFC0A4]" />
            <span className="text-[10px] font-medium uppercase tracking-[0.25em] text-[#C4D0BE]">
              The journey continues
            </span>
            <span className="h-px w-7 bg-[#AFC0A4]" />
          </div>

          <h2 className="mt-9 font-serif text-[42px] leading-[1.1] tracking-[-0.045em] text-[#FAF9F6] sm:text-6xl lg:text-[76px]">
            Make room for
            <br />
            <span className="italic text-[#C4D0BE]">
              better everyday.
            </span>
          </h2>

          <p className="mx-auto mt-7 max-w-[530px] text-[13px] leading-[2] text-white/65 sm:text-[15px]">
            Explore thoughtful finds, discover new possibilities and
            take the next step towards a more intentional everyday.
          </p>

          <Link
            href="/shop"
            className="group mt-10 inline-flex items-center gap-7 bg-[#F5F3EA] px-8 py-[17px] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#304638] transition-all duration-300 hover:bg-white"
          >
            Explore the collection
            <ArrowUpRight
              size={16}
              className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
            />
          </Link>

          <div className="mt-16 flex items-center justify-center gap-3 text-[9px] uppercase tracking-[0.23em] text-white/40">
            <span className="h-px w-8 bg-white/30" />
            EcoSage — Live thoughtfully
            <span className="h-px w-8 bg-white/30" />
          </div>
        </div>
      </section>
    </main>
  );
}
