
"use client";

import { FormEvent, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Leaf,
  Mail,
  MessageCircle,
  Package,
  Send,
  ShieldCheck,
} from "lucide-react";

const initialForm = {
  name: "",
  email: "",
  subject: "General enquiry",
  orderId: "",
  message: "",
  website: "",
};

const subjects = [
  "General enquiry",
  "Order support",
  "Shipping and delivery",
  "Returns and refunds",
  "Product information",
  "Payment issue",
  "Other",
];

export default function ContactPage() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const updateField = (
    field: keyof typeof initialForm,
    value: string
  ) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    if (status) setStatus(null);
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);

    if (form.message.trim().length < 10) {
      setStatus({
        type: "error",
        message: "Please provide a little more detail in your message.",
      });
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          name: form.name.trim(),
          email: form.email.trim(),
          orderId: form.orderId.trim(),
          message: form.message.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to send your message.");
      }

      setStatus({
        type: "success",
        message: "Thank you! Your message has been sent. Our team will get back to you.",
      });

      setForm(initialForm);
    } catch (error) {
      setStatus({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#faf9f6] pb-20 pt-28 text-[#263a2d]">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[#eae8df]">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#e9eee3] blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 left-0 h-80 w-80 rounded-full bg-[#f0eee3] blur-3xl" />

        <div className="relative mx-auto max-w-6xl px-5 pb-16 pt-12 sm:px-8 sm:pb-20 lg:px-10 lg:pt-16">
          <div className="max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#dfe5d9] bg-white/70 px-4 py-2">
              <Leaf className="h-3.5 w-3.5 text-[#71866d]" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.19em] text-[#64765e]">
                We're here to help
              </span>
            </div>

            <h1 className="max-w-3xl text-4xl font-semibold leading-[1.12] tracking-[-0.055em] text-[#263a2d] sm:text-5xl lg:text-6xl">
              Good things start
              <br />
              with a <span className="font-serif font-normal italic text-[#71866d]">conversation.</span>
            </h1>

            <p className="mt-6 max-w-xl text-sm leading-7 text-[#777b70] sm:text-base">
              Have a question about an order, a product, or your EcoSage
              experience? Send us a message. We'd love to hear from you.
            </p>
          </div>

          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-4 text-xs text-[#777b70]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#71866d]" />
              Personal customer support
            </div>
            <div className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4 text-[#71866d]" />
              Real enquiries, real responses
            </div>
          </div>
        </div>
      </section>

      {/* Contact content */}
      <section className="mx-auto grid max-w-6xl items-start gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16 lg:px-10 lg:py-20">
        {/* Left information */}
        <aside className="lg:sticky lg:top-28">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#84947c]">
            Contact EcoSage
          </p>

          <h2 className="mt-3 text-2xl font-semibold tracking-[-0.04em] sm:text-3xl">
            How can we help?
          </h2>

          <p className="mt-4 max-w-sm text-sm leading-7 text-[#85877d]">
            Whether you're looking for an update or need help with something
            else, tell us what's on your mind.
          </p>

          <div className="mt-9 space-y-7">
            <div className="flex gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#edf1e8] text-[#536c4c]">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold">Email support</h3>
                <p className="mt-1 max-w-xs text-xs leading-5 text-[#85877d]">
                  Send us your enquiry through the contact form. Our team will
                  respond to your email.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#edf1e8] text-[#536c4c]">
                <Package className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold">Order assistance</h3>
                <p className="mt-1 max-w-xs text-xs leading-5 text-[#85877d]">
                  Include your order reference so we can understand your
                  request more quickly.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#edf1e8] text-[#536c4c]">
                <Clock3 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold">Response time</h3>
                <p className="mt-1 max-w-xs text-xs leading-5 text-[#85877d]">
                  We aim to respond as soon as possible during our support
                  hours.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10 overflow-hidden rounded-3xl bg-[#294633] p-7 text-white">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10">
              <Leaf className="h-5 w-5 text-[#d3dfcb]" />
            </div>

            <h3 className="mt-5 text-xl font-semibold tracking-tight">
              Thoughtful choices. Better living.
            </h3>

            <p className="mt-3 text-xs leading-6 text-[#d1d9ce]">
              Thank you for being part of the EcoSage journey. Every
              conversation helps us improve.
            </p>
          </div>
        </aside>

        {/* Form */}
        <div className="rounded-3xl border border-[#e9e8df] bg-white p-6 shadow-[0_15px_60px_rgba(38,58,45,0.035)] sm:p-9 lg:p-10">
          <div className="mb-8">
            <p className="text-[10px] font-semibold uppercase tracking-[0.19em] text-[#84947c]">
              Send a message
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em]">
              We'd love to hear from you.
            </h2>
            <p className="mt-2 text-sm text-[#85877d]">
              Fill in the details below and our team will receive your message.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Honeypot: intentionally hidden from genuine visitors */}
            <div
              aria-hidden="true"
              className="absolute -left-[10000px] h-px w-px overflow-hidden"
            >
              <label htmlFor="website">Website</label>
              <input
                id="website"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={(event) =>
                  updateField("website", event.target.value)
                }
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-xs font-semibold text-[#526052]"
                >
                  Full name <span className="text-[#9b6656]">*</span>
                </label>
                <input
                  id="name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  placeholder="Your name"
                  value={form.name}
                  onChange={(event) =>
                    updateField("name", event.target.value)
                  }
                  className="w-full rounded-xl border border-[#e7e7df] bg-[#fdfdfb] px-4 py-3.5 text-sm text-[#294633] outline-none transition placeholder:text-[#b1b2a8] focus:border-[#71866d] focus:ring-2 focus:ring-[#71866d]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-xs font-semibold text-[#526052]"
                >
                  Email address <span className="text-[#9b6656]">*</span>
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  maxLength={254}
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(event) =>
                    updateField("email", event.target.value)
                  }
                  className="w-full rounded-xl border border-[#e7e7df] bg-[#fdfdfb] px-4 py-3.5 text-sm text-[#294633] outline-none transition placeholder:text-[#b1b2a8] focus:border-[#71866d] focus:ring-2 focus:ring-[#71866d]/10"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="subject"
                className="mb-2 block text-xs font-semibold text-[#526052]"
              >
                What can we help you with?{" "}
                <span className="text-[#9b6656]">*</span>
              </label>
              <select
                id="subject"
                required
                value={form.subject}
                onChange={(event) =>
                  updateField("subject", event.target.value)
                }
                className="w-full appearance-none rounded-xl border border-[#e7e7df] bg-[#fdfdfb] px-4 py-3.5 text-sm text-[#294633] outline-none transition focus:border-[#71866d] focus:ring-2 focus:ring-[#71866d]/10"
              >
                {subjects.map((subject) => (
                  <option key={subject} value={subject}>
                    {subject}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="orderId"
                className="mb-2 block text-xs font-semibold text-[#526052]"
              >
                Order reference{" "}
                <span className="font-normal text-[#a3a398]">
                  (Optional)
                </span>
              </label>
              <input
                id="orderId"
                type="text"
                maxLength={100}
                placeholder="Enter your order ID if relevant"
                value={form.orderId}
                onChange={(event) =>
                  updateField("orderId", event.target.value)
                }
                className="w-full rounded-xl border border-[#e7e7df] bg-[#fdfdfb] px-4 py-3.5 text-sm text-[#294633] outline-none transition placeholder:text-[#b1b2a8] focus:border-[#71866d] focus:ring-2 focus:ring-[#71866d]/10"
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label
                  htmlFor="message"
                  className="block text-xs font-semibold text-[#526052]"
                >
                  Your message <span className="text-[#9b6656]">*</span>
                </label>
                <span className="text-[10px] text-[#a3a398]">
                  {form.message.length}/5000
                </span>
              </div>

              <textarea
                id="message"
                required
                minLength={10}
                maxLength={5000}
                rows={6}
                placeholder="Tell us how we can help..."
                value={form.message}
                onChange={(event) =>
                  updateField("message", event.target.value)
                }
                className="w-full resize-y rounded-xl border border-[#e7e7df] bg-[#fdfdfb] px-4 py-3.5 text-sm leading-6 text-[#294633] outline-none transition placeholder:text-[#b1b2a8] focus:border-[#71866d] focus:ring-2 focus:ring-[#71866d]/10"
              />
            </div>

            {status && (
              <div
                role="status"
                aria-live="polite"
                className={`flex items-start gap-3 rounded-xl border p-4 ${
                  status.type === "success"
                    ? "border-[#dce8d8] bg-[#f0f5ed] text-[#496649]"
                    : "border-[#efd8d3] bg-[#fbf0ed] text-[#a34d40]"
                }`}
              >
                {status.type === "success" ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                ) : (
                  <MessageCircle className="mt-0.5 h-5 w-5 shrink-0" />
                )}
                <p className="text-xs leading-5">{status.message}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="group flex w-full items-center justify-center gap-3 rounded-full bg-[#294633] px-7 py-4 text-sm font-semibold text-white transition duration-300 hover:bg-[#1d3527] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Sending your message...
                </>
              ) : (
                <>
                  Send message
                  <Send className="h-4 w-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-0.5" />
                </>
              )}
            </button>

            <p className="text-center text-[11px] leading-5 text-[#a0a095]">
              By submitting this form, you agree that EcoSage may use your
              details to respond to your enquiry.
            </p>
          </form>
        </div>
      </section>

      {/* Closing section */}
      <section className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col items-start justify-between gap-5 rounded-3xl border border-[#e9e8df] bg-[#f3f3ec] p-7 sm:flex-row sm:items-center sm:p-9">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.19em] text-[#84947c]">
              Thank you for reaching out
            </p>
            <h2 className="mt-2 text-xl font-semibold tracking-tight">
              Your experience matters to us.
            </h2>
            <p className="mt-2 text-xs leading-6 text-[#85877d]">
              We're always working to make your EcoSage experience better.
            </p>
          </div>

          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-[#71866d]">
            <Leaf className="h-5 w-5" />
          </div>
        </div>
      </section>
    </main>
  );
}
