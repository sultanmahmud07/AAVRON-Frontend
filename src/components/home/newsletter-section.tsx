"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2, Send, Sparkles } from "lucide-react";
import { BRAND } from "@/lib/constants";
import { getStorefrontApiUrl, getStorefrontVendorParams } from "@/lib/api-config";
import type { StorefrontCmsHomeSection } from "@/lib/services/cms-service";

interface NewsletterSectionProps {
  brandName?: string;
  vendorId?: string;
  branchId?: string;
  config?: StorefrontCmsHomeSection;
}

export function NewsletterSection({
  brandName,
  vendorId,
  branchId,
  config,
}: NewsletterSectionProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  const displayBrand = (brandName || BRAND.name || "ARVYNO").toUpperCase();
  const eyebrow = config?.subtitle?.trim() || "Private Members Club";
  const headline = config?.title?.trim() || `Join the ${displayBrand} Society`;
  const description =
    config?.description?.trim() ||
    "Be the first to access limited-quantity drops, private trunk shows, and styling editorials. Enjoy complimentary express delivery on your first order.";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;

    setStatus("loading");
    setFeedback("");
    try {
      const apiUrl = getStorefrontApiUrl();
      const { vendorId: envVendorId, vendorSlug } = getStorefrontVendorParams();
      const resolvedVendorId = vendorId || envVendorId;
      const res = await fetch(`${apiUrl}/newsletter/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmed,
          source: "society_club",
          ...(resolvedVendorId ? { vendor: resolvedVendorId } : {}),
          ...(branchId ? { branch: branchId } : {}),
          ...(vendorSlug ? { vendorSlug } : {}),
        }),
      });

      const json = (await res.json().catch(() => ({}))) as { message?: string };
      if (!res.ok) {
        setStatus("error");
        setFeedback(json.message || "Could not process your request. Please try again.");
        return;
      }

      setStatus("success");
      setFeedback(`Welcome to the ${displayBrand} Society. You're on the private list!`);
      setEmail("");
    } catch {
      setStatus("error");
      setFeedback("Network error. Please try again.");
    }
  };

  return (
    <section
      aria-label="Private Members Club"
      className="print:hidden w-full py-12 sm:py-16 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-5xl mx-auto relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-8 left-10 h-52 w-52 rounded-full bg-[#3b0305]/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-8 right-10 h-56 w-56 rounded-full bg-[#d4af37]/15 blur-3xl"
        />

        <div className="relative overflow-hidden rounded-3xl bg-[#3b0305]/[0.04] backdrop-blur-2xl border border-[#3b0305]/15 px-6 py-12 sm:px-12 sm:py-16 text-center shadow-[0_12px_40px_rgba(59,3,5,0.06)]">
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#3b0305]/[0.07] border border-[#3b0305]/20 px-4 py-1.5 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] text-[#3b0305]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{eyebrow}</span>
            </div>

            <h2 className="mt-6 font-serif text-2xl sm:text-4xl md:text-[42px] font-semibold uppercase tracking-[0.06em] text-neutral-900 leading-tight">
              {headline}
            </h2>

            <p className="mt-4 max-w-xl mx-auto text-xs sm:text-sm leading-relaxed text-neutral-600">
              {description}
            </p>

            {status === "success" ? (
              <div className="mt-8 max-w-md mx-auto rounded-xl bg-[#3b0305]/[0.08] border border-[#3b0305]/20 px-5 py-4 text-[#3b0305] flex items-center justify-center gap-2.5 text-xs sm:text-sm font-medium">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{feedback}</span>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="mt-8 max-w-lg mx-auto"
              >
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={status === "loading"}
                    placeholder="Enter your private email"
                    aria-label="Enter your private email"
                    className="flex-1 rounded-xl bg-white/75 backdrop-blur-md border border-[#3b0305]/20 px-4 py-3.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-[#3b0305] focus:ring-2 focus:ring-[#3b0305]/15 transition-all disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#3b0305] hover:bg-[#520508] text-white font-bold text-xs uppercase tracking-[0.14em] px-6 py-3.5 shadow-md transition-colors duration-200 flex-shrink-0 cursor-pointer disabled:opacity-60"
                  >
                    <span>{status === "loading" ? "Sending..." : "Request Access"}</span>
                    {status === "loading" ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Send className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {status === "error" && feedback && (
                  <p className="mt-3 text-xs text-red-600">{feedback}</p>
                )}
              </form>
            )}

            <p className="mt-5 text-[11px] sm:text-xs text-neutral-500">
              We value your privacy. Unsubscribe anytime with one click.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default NewsletterSection;
