
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Leaf,
  ShieldCheck,
} from "lucide-react";

interface AuthLayoutProps {
  children: React.ReactNode;
  eyebrow: string;
  title: string;
  description: string;
  panelEyebrow: string;
  panelTitle: React.ReactNode;
  panelDescription: string;
  footerText: string;
}

export function AuthLayout({
  children,
  eyebrow,
  title,
  description,
  panelEyebrow,
  panelTitle,
  panelDescription,
  footerText,
}: AuthLayoutProps) {
  return (
    <main className="min-h-screen bg-[#FAF9F6]">
      <div className="grid min-h-screen lg:grid-cols-[0.92fr_1.08fr]">
        {/* BRAND PANEL */}
        <section className="relative hidden min-h-screen overflow-hidden bg-[#243B2C] px-12 py-12 text-[#FAF9F6] lg:flex lg:flex-col lg:justify-between xl:px-[76px]">
          {/* Background details */}
          <div className="pointer-events-none absolute -right-40 top-[15%] h-[540px] w-[540px] rounded-full border border-white/[0.08]" />
          <div className="pointer-events-none absolute -right-20 top-[23%] h-[380px] w-[380px] rounded-full border border-white/[0.08]" />
          <div className="pointer-events-none absolute -right-5 top-[31%] h-[220px] w-[220px] rounded-full border border-white/[0.08]" />

          <div className="pointer-events-none absolute bottom-0 left-0 h-[1px] w-full bg-gradient-to-r from-transparent via-white/20 to-transparent" />

          {/* Brand */}
          <Link
            href="/"
            className="relative z-10 inline-flex w-fit flex-col"
          >
            <span className="font-serif text-[38px] font-medium tracking-[-1.8px]">
              EcoSage
            </span>

            <span className="mt-1.5 text-[9px] font-medium uppercase tracking-[0.26em] text-white/45">
              A considered lifestyle
            </span>
          </Link>

          {/* Editorial content */}
          <div className="relative z-10 max-w-[520px] py-16">
            <div className="mb-9 flex items-center gap-3">
              <span className="h-px w-8 bg-[#B7C6AC]" />

              <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#C3D0B9]">
                {panelEyebrow}
              </span>
            </div>

            <h1 className="font-serif text-[54px] font-normal leading-[1.12] tracking-[-1.8px] xl:text-[68px]">
              {panelTitle}
            </h1>

            <p className="mt-8 max-w-[390px] text-[14px] leading-[2] text-white/55">
              {panelDescription}
            </p>

            <div className="mt-12 flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15">
                <Leaf
                  className="h-[18px] w-[18px] text-[#C3D0B9]"
                  strokeWidth={1.4}
                />
              </div>

              <div>
                <p className="text-[11px] font-medium text-white/85">
                  Thoughtfully selected.
                </p>
                <p className="mt-1 text-[10px] text-white/40">
                  A simpler way to shop consciously.
                </p>
              </div>
            </div>
          </div>

          {/* Bottom */}
          <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 text-[#B7C6AC]" strokeWidth={1.4} />

              <span className="text-[10px] tracking-wide text-white/45">
                Secure account experience
              </span>
            </div>

            <span className="text-[10px] tracking-wider text-white/35">
              EST. WITH INTENTION
            </span>
          </div>
        </section>

        {/* AUTHENTICATION WORKSPACE */}
        <section className="relative flex min-h-screen flex-col justify-center px-5 py-10 sm:px-10 lg:px-14 xl:px-20">
          {/* Mobile brand */}
          <div className="mb-12 flex items-center justify-between lg:hidden">
            <Link href="/" className="inline-flex flex-col">
              <span className="font-serif text-[32px] tracking-[-1.5px] text-[#263B2C]">
                EcoSage
              </span>

              <span className="mt-1 text-[8px] uppercase tracking-[0.22em] text-[#929589]">
                A considered lifestyle
              </span>
            </Link>

            <Leaf className="h-5 w-5 text-[#71836B]" strokeWidth={1.4} />
          </div>

          <div className="mx-auto w-full max-w-[430px]">
            {/* Back link */}
            <Link
              href="/"
              className="mb-12 inline-flex items-center gap-2 text-[11px] font-medium text-[#898B80] transition-colors hover:text-[#304B38]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to EcoSage
            </Link>

            {/* Heading */}
            <div className="mb-9">
              <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#84917B]">
                {eyebrow}
              </p>

              <h2 className="font-serif text-[38px] font-medium leading-[1.15] tracking-[-1.3px] text-[#263B2C] sm:text-[43px]">
                {title}
              </h2>

              <p className="mt-4 max-w-[360px] text-[13px] leading-7 text-[#85877C]">
                {description}
              </p>
            </div>

            {/* Clerk form */}
            <div className="w-full">
              {children}
            </div>

            {/* Bottom note */}
            <div className="mt-10 border-t border-[#E9E7DF] pt-6">
              <p className="text-center text-[10px] leading-6 text-[#999A90]">
                {footerText}
              </p>
            </div>

            {/* Brand signature */}
            <div className="mt-9 flex items-center justify-center gap-2">
              <span className="h-px w-7 bg-[#DADDD3]" />

              <span className="font-serif text-[12px] italic text-[#84917B]">
                Live thoughtfully.
              </span>

              <span className="h-px w-7 bg-[#DADDD3]" />
            </div>
          </div>

          {/* Mobile bottom link */}
          <Link
            href="/"
            className="absolute bottom-5 right-6 hidden items-center gap-1 text-[10px] text-[#929589] transition hover:text-[#304B38] sm:flex lg:hidden"
          >
            Explore EcoSage
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        </section>
      </div>
    </main>
  );
}
