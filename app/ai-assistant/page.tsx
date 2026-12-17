
"use client";

import { useState } from "react";
import Link from "next/link";
import { AIAssistant } from "@/components/ai-assistant";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  ShoppingBag,
  Recycle,
  Compass,
  MessageCircle,
} from "lucide-react";

const sampleQueries = [
  {
    number: "01",
    category: "Everyday essentials",
    title: "Help me make my kitchen more sustainable",
    description:
      "Discover thoughtful alternatives for everyday kitchen essentials.",
    icon: ShoppingBag,
    query: "I need eco-friendly products for my kitchen",
  },
  {
    number: "02",
    category: "Smarter alternatives",
    title: "What can I use instead of plastic bags?",
    description:
      "Explore reusable alternatives for shopping and everyday storage.",
    icon: Recycle,
    query: "Show me reusable alternatives to plastic bags",
  },
  {
    number: "03",
    category: "Personal discovery",
    title: "Find a sustainable water bottle for hiking",
    description:
      "Discover durable drinkware suited to your outdoor lifestyle.",
    icon: Compass,
    query: "What's the most sustainable water bottle for hiking?",
  },
];

const steps = [
  {
    number: "01",
    title: "Tell us what you need",
    description:
      "Describe your preferences, lifestyle or the product you're looking for.",
  },
  {
    number: "02",
    title: "Explore thoughtful options",
    description:
      "Let the assistant help you discover relevant products and alternatives.",
  },
  {
    number: "03",
    title: "Choose what works for you",
    description:
      "Review your options and make a choice that fits your everyday needs.",
  },
];

export default function AIAssistantPage() {
  const [selectedQuery, setSelectedQuery] = useState("");

  const handleSampleQuery = (query: string) => {
    setSelectedQuery(query);

    document.getElementById("ai-workspace")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <main className="overflow-hidden bg-[#FAF9F6] text-[#293D31]">

      {/* HERO */}
      <section className="relative overflow-hidden bg-[#253D30]">
        <div className="pointer-events-none absolute -right-32 -top-48 h-[600px] w-[600px] rounded-full border border-white/[0.07]" />
        <div className="pointer-events-none absolute -right-12 -top-28 h-[420px] w-[420px] rounded-full border border-white/[0.07]" />
        <div className="pointer-events-none absolute -bottom-48 -left-32 h-[500px] w-[500px] rounded-full border border-white/[0.06]" />

        <div className="relative mx-auto max-w-[1440px] px-6 pb-24 pt-24 sm:px-10 sm:pb-32 lg:px-20 lg:pt-32">
          <div className="grid items-end gap-14 lg:grid-cols-[1.3fr_0.7fr]">
            <div>
              <div className="mb-9 flex items-center gap-3">
                <Sparkles className="h-4 w-4 text-[#C4D0BE]" strokeWidth={1.5} />
                <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#C4D0BE]">
                  The EcoSage Intelligence
                </span>
              </div>

              <h1 className="max-w-4xl font-serif text-5xl leading-[1.08] tracking-[-0.045em] text-[#FAF9F6] sm:text-6xl lg:text-[82px]">
                Better discoveries.
                <br />
                <span className="italic text-[#C4D0BE]">
                  More thoughtful choices.
                </span>
              </h1>

              <p className="mt-8 max-w-xl text-base leading-8 text-white/65 sm:text-lg">
                Meet your personal EcoSage assistant. Tell us what
                you're looking for, explore alternatives and discover
                products that fit the way you want to live.
              </p>

              <a
                href="#ai-workspace"
                className="group mt-10 inline-flex items-center gap-4 border-b border-[#C4D0BE]/50 pb-3 text-sm font-medium text-white transition hover:border-white"
              >
                Start a conversation
                <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-1" />
              </a>
            </div>

            <div className="hidden pb-2 lg:block">
              <div className="border-l border-white/15 pl-8">
                <span className="text-[10px] uppercase tracking-[0.25em] text-white/40">
                  A different way to discover
                </span>
                <p className="mt-5 max-w-xs font-serif text-2xl leading-relaxed text-[#E9EDE4]">
                  Ask naturally. Explore thoughtfully. Choose confidently.
                </p>
                <div className="mt-8 flex items-center gap-3 text-xs text-[#C4D0BE]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#A9C29F]" />
                  Your discovery starts here
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 h-px w-full bg-white/10" />
      </section>

      {/* AI WORKSPACE */}
      <section
        id="ai-workspace"
        className="scroll-mt-8 px-4 py-16 sm:px-8 lg:px-12 lg:py-24"
      >
        <div className="mx-auto max-w-[1240px]">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#82917F]">
                Your personal discovery space
              </span>
              <h2 className="mt-3 font-serif text-3xl tracking-tight text-[#304638] sm:text-4xl">
                What can we help you find?
              </h2>
            </div>

            <div className="flex items-center gap-2 text-xs text-[#849082]">
              <Sparkles className="h-3.5 w-3.5" />
              EcoSage AI Assistant
            </div>
          </div>

          <div className="overflow-hidden rounded-[18px] border border-[#E6E5DC] bg-white shadow-[0_20px_70px_rgba(39,57,43,0.055)]">
            <div className="flex items-center justify-between border-b border-[#ECEBE4] bg-[#FDFCF9] px-5 py-4 sm:px-7">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#304638] text-white">
                  <Sparkles className="h-5 w-5" strokeWidth={1.5} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#304638]">
                    EcoSage Assistant
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#92998F]">
                    Your thoughtful shopping companion
                  </p>
                </div>
              </div>

              <div className="hidden items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-[#8A9687] sm:flex">
                <span className="h-1.5 w-1.5 rounded-full bg-[#91A989]" />
                Ready to explore
              </div>
            </div>

            <div className="p-3 sm:p-6 lg:p-8">
              <AIAssistant prefillMessage={selectedQuery} />
            </div>

            <div className="border-t border-[#ECEBE4] bg-[#FDFCF9] px-5 py-3 sm:px-7">
              <p className="text-center text-[10px] leading-5 text-[#9A9F96]">
                AI-generated suggestions may not always be accurate.
                Review product details before making a purchase.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SAMPLE PROMPTS */}
      <section className="bg-[#F0F1E9] px-6 py-24 sm:px-10 lg:px-20 lg:py-32">
        <div className="mx-auto max-w-[1280px]">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#82917F]">
                A little inspiration
              </span>

              <h2 className="mt-6 max-w-xl font-serif text-4xl leading-tight tracking-[-0.04em] text-[#304638] sm:text-5xl">
                Not sure where to begin?
                <span className="italic text-[#82917F]">
                  {" "}Start here.
                </span>
              </h2>
            </div>

            <p className="max-w-sm text-sm leading-7 text-[#798376]">
              Every good discovery starts with a question.
              Try one of these ideas or ask something entirely your own.
            </p>
          </div>

          <div className="mt-16 grid gap-5 md:grid-cols-3">
            {sampleQueries.map((sample) => {
              const Icon = sample.icon;

              return (
                <button
                  key={sample.number}
                  type="button"
                  onClick={() => handleSampleQuery(sample.query)}
                  className="group flex h-full flex-col border border-[#E0E3D9] bg-[#FAF9F6] p-7 text-left transition-all duration-300 hover:-translate-y-1 hover:border-[#9BAA95] hover:shadow-[0_16px_45px_rgba(39,57,43,0.07)] sm:p-8"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] tracking-[0.2em] text-[#A1A99C]">
                      {sample.number}
                    </span>

                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E2E5DC] text-[#647B65] transition group-hover:border-[#304638] group-hover:bg-[#304638] group-hover:text-white">
                      <Icon className="h-4 w-4" strokeWidth={1.5} />
                    </div>
                  </div>

                  <span className="mt-9 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#91A08B]">
                    {sample.category}
                  </span>

                  <h3 className="mt-4 font-serif text-2xl leading-snug text-[#304638]">
                    {sample.title}
                  </h3>

                  <p className="mt-4 flex-1 text-sm leading-7 text-[#858C80]">
                    {sample.description}
                  </p>

                  <div className="mt-9 flex items-center justify-between border-t border-[#E7E8E0] pt-5 text-xs font-medium text-[#536A55]">
                    Ask EcoSage
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="px-6 py-24 sm:px-10 lg:px-20 lg:py-32">
        <div className="mx-auto max-w-[1280px]">
          <div className="text-center">
            <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#82917F]">
              Simple by design
            </span>

            <h2 className="mt-6 font-serif text-4xl tracking-[-0.04em] text-[#304638] sm:text-5xl">
              From question to discovery.
            </h2>

            <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-[#858C80]">
              A simple experience designed to make discovering
              thoughtful alternatives feel natural.
            </p>
          </div>

          <div className="mt-20 grid gap-12 md:grid-cols-3 md:gap-8">
            {steps.map((step, index) => (
              <div
                key={step.number}
                className="relative border-t border-[#DDE1D7] pt-8"
              >
                <span className="font-serif text-4xl italic text-[#A3B09C]">
                  {step.number}
                </span>

                <h3 className="mt-7 font-serif text-2xl text-[#304638]">
                  {step.title}
                </h3>

                <p className="mt-4 max-w-sm text-sm leading-7 text-[#858C80]">
                  {step.description}
                </p>

                {index !== 2 && (
                  <div className="absolute right-0 top-10 hidden text-[#B2BBAE] md:block">
                    <ArrowRight className="h-5 w-5" strokeWidth={1.2} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CLOSING */}
      <section className="bg-[#253D30] px-6 py-24 text-center sm:px-10 lg:py-32">
        <div className="mx-auto max-w-3xl">
          <MessageCircle className="mx-auto h-6 w-6 text-[#C4D0BE]" strokeWidth={1.4} />

          <h2 className="mt-8 font-serif text-4xl leading-tight tracking-[-0.04em] text-[#FAF9F6] sm:text-6xl">
            Your next thoughtful
            <br />
            discovery starts with
            <span className="italic text-[#C4D0BE]"> a question.</span>
          </h2>

          <p className="mx-auto mt-7 max-w-lg text-sm leading-8 text-white/60">
            Explore the EcoSage collection and find products
            that make sense for your everyday.
          </p>

          <Link
            href="/shop"
            className="group mt-10 inline-flex items-center gap-4 bg-[#F5F3EA] px-8 py-4 text-sm font-medium text-[#304638] transition hover:bg-white"
          >
            Explore the shop
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
          </Link>
        </div>
      </section>
    </main>
  );
}
