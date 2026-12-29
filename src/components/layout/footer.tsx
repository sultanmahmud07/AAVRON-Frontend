"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { BRAND, DELIVERY_CONFIG, FOOTER_LINKS } from "@/lib/constants";
import { getStorefrontApiUrl, getStorefrontVendorParams } from "@/lib/api-config";
import type { StorefrontCmsConfig } from "@/lib/services/cms-service";
import type { Category } from "@/types/category";
import { BrandLogo } from "@/components/common/brand-logo";
import {
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";

const TRUST_CARDS = [
  {
    icon: Truck,
    title: "Nationwide Delivery",
    subtitle: `Free shipping on orders of ৳${DELIVERY_CONFIG.freeDeliveryThreshold.toLocaleString()}+`,
  },
  {
    icon: ShieldCheck,
    title: "100% Authentic Quality",
    subtitle: "260 GSM heavy cotton & Egyptian poplin",
  },
  {
    icon: RotateCcw,
    title: "Easy 7-Day Returns",
    subtitle: "Hassle-free size exchange policy",
  },
  {
    icon: Sparkles,
    title: "Cash On Delivery",
    subtitle: "Pay upon receiving your order anywhere",
  },
];

const SOCIAL_ITEMS = [
  { label: "Facebook", href: BRAND.social.facebook },
  { label: "Instagram", href: BRAND.social.instagram },
  { label: "TikTok", href: BRAND.social.tiktok },
  { label: "YouTube", href: BRAND.social.youtube },
  { label: "Pinterest", href: BRAND.social.pinterest },
];

export function Footer({
  cms,
  categories = [],
}: {
  cms?: StorefrontCmsConfig;
  categories?: Category[];
}) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  const brandName = cms?.navbar?.brandName || BRAND.name;
  const tagline = cms?.navbar?.tagline || "WEAR YOUR IDENTITY";
  const customLogo = cms?.navbar?.logo;
  const phoneDisplay = cms?.navbar?.phone || BRAND.contact.phoneDisplay;
  const freeThreshold =
    typeof cms?.announcementBar?.freeDeliveryThreshold === "number" &&
    cms.announcementBar.freeDeliveryThreshold >= 0
      ? cms.announcementBar.freeDeliveryThreshold
      : DELIVERY_CONFIG.freeDeliveryThreshold;

  const trustCards = useMemo(
    () =>
      TRUST_CARDS.map((card, idx) =>
        idx === 0
          ? {
              ...card,
              subtitle: `Free shipping on orders of ৳${freeThreshold.toLocaleString("en-US")}+`,
            }
          : card
      ),
    [freeThreshold]
  );

  const collectionLinks = useMemo(() => {
    if (categories.length > 0) {
      return [
        { name: "All Products", href: "/products" },
        ...categories.slice(0, 5).map((cat) => ({
          name: cat.name,
          href: `/categories/${cat.slug}`,
        })),
        { name: "New Arrivals", href: "/categories/new-arrivals" },
        { name: "Best Sellers", href: "/categories/best-sellers" },
      ];
    }
    return FOOTER_LINKS.shop;
  }, [categories]);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;

    setStatus("loading");
    setFeedback("");
    try {
      const apiUrl = getStorefrontApiUrl();
      const { vendorId: envVendorId, vendorSlug } = getStorefrontVendorParams();
      const resolvedVendorId = cms?.vendorId || envVendorId;
      const resolvedBranchId = cms?.branchId;
      const res = await fetch(`${apiUrl}/newsletter/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmed,
          source: "footer",
          ...(resolvedVendorId ? { vendor: resolvedVendorId } : {}),
          ...(resolvedBranchId ? { branch: resolvedBranchId } : {}),
          ...(vendorSlug ? { vendorSlug } : {}),
        }),
      });

      const json = (await res.json().catch(() => ({}))) as { message?: string };
      if (!res.ok) {
        setStatus("error");
        setFeedback(json.message || "Could not subscribe. Please try again.");
        return;
      }

      setStatus("success");
      setFeedback("Welcome to the Private Club! You are subscribed.");
      setEmail("");
    } catch {
      setStatus("error");
      setFeedback("Network error. Please try again.");
    }
  };

  return (
    <footer className="bg-[#2c0204] text-white pt-10 pb-6 border-t border-white/10 print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Row: 4 Trust Feature Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pb-10 border-b border-white/15">
          {trustCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="rounded-xl border border-white/15 bg-[#3b0305] p-4 flex items-start gap-3.5 shadow-sm transition-colors hover:border-white/30"
              >
                <div className="w-10 h-10 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center text-[#f3dfb6] flex-shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[13px] font-bold text-white leading-snug">
                    {card.title}
                  </h3>
                  <p className="text-[11.5px] text-white/70 leading-relaxed mt-0.5">
                    {card.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Main 4-Column Footer */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 py-12">
          {/* Column 1: Brand & Contact Info */}
          <div className="lg:col-span-4 space-y-5">
            <div>
              <Link href="/" className="inline-flex items-center gap-3" aria-label={`${brandName} Home`}>
                {customLogo ? (
                  <Image
                    src={customLogo}
                    alt={brandName}
                    width={150}
                    height={44}
                    className="h-11 w-auto object-contain"
                  />
                ) : (
                  <BrandLogo size="lg" />
                )}
              </Link>
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#f3dfb6] mt-1.5">
                {tagline.replace(/\.$/, "")}
              </p>
            </div>

            <p className="text-xs sm:text-[13px] text-white/75 leading-relaxed max-w-sm">
              {BRAND.description}
            </p>

            <div className="space-y-2.5 pt-1">
              <h4 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#f3dfb6]">
                CONTACT US
              </h4>

              <div className="space-y-2.5 text-xs text-white/80 leading-relaxed">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-3.5 h-3.5 text-[#f3dfb6] flex-shrink-0 mt-1" />
                  <span>{BRAND.contact.address}</span>
                </div>

                <div className="flex items-center gap-2.5">
                  <Phone className="w-3.5 h-3.5 text-[#f3dfb6] flex-shrink-0" />
                  <a
                    href={`tel:${BRAND.contact.phoneRaw}`}
                    className="hover:text-white transition-colors"
                  >
                    {phoneDisplay}
                  </a>
                </div>

                <div className="flex items-center gap-2.5">
                  <MessageCircle className="w-3.5 h-3.5 text-[#f3dfb6] flex-shrink-0" />
                  <a
                    href={BRAND.contact.whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-white transition-colors"
                  >
                    <span>{BRAND.contact.whatsappDisplay}</span>
                    <span className="px-2 py-0.5 rounded bg-[#166534] text-emerald-100 text-[10px] font-bold tracking-wide">
                      WhatsApp
                    </span>
                  </a>
                </div>

                <div className="flex items-center gap-2.5">
                  <Mail className="w-3.5 h-3.5 text-[#f3dfb6] flex-shrink-0" />
                  <a
                    href={`mailto:${BRAND.contact.email}`}
                    className="hover:text-white transition-colors"
                  >
                    {BRAND.contact.email}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Column 2: COLLECTIONS */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-white">
              COLLECTIONS
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-[13px] text-white/75">
              {collectionLinks.map((item) => (
                <li key={`${item.href}-${item.name}`}>
                  <Link
                    href={item.href}
                    className="hover:text-[#f3dfb6] transition-colors"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: QUICK LINKS */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-white">
              QUICK LINKS
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-[13px] text-white/75">
              {FOOTER_LINKS.quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-[#f3dfb6] transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: PRIVATE CLUB NEWSLETTER + FOLLOW */}
          <div className="lg:col-span-3 space-y-5">
            <div className="space-y-3">
              <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-white">
                PRIVATE CLUB NEWSLETTER
              </h4>
              <p className="text-xs text-white/75 leading-relaxed">
                Subscribe to receive private preview access for limited edition drops and seasonal collections.
              </p>

              <form onSubmit={handleSubscribe} className="space-y-2">
                <div className="flex items-stretch rounded-md overflow-hidden border border-white/20 bg-[#3b0305] focus-within:border-white/50 transition-colors">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    aria-label="Newsletter email address"
                    className="flex-1 min-w-0 bg-transparent px-3.5 py-2.5 text-xs text-white placeholder-white/45 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={status === "loading"}
                    aria-label="Subscribe to newsletter"
                    className="px-3.5 bg-white hover:bg-[#f3dfb6] text-[#3b0305] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-60 flex-shrink-0"
                  >
                    {status === "loading" ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {status === "success" && (
                  <p className="text-[11px] text-emerald-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{feedback}</span>
                  </p>
                )}
                {status === "error" && (
                  <p className="text-[11px] text-rose-300">{feedback}</p>
                )}
              </form>

              <p className="text-[11px] text-white/55 leading-relaxed">
                By subscribing, you agree to our{" "}
                <Link href="/privacy" className="underline hover:text-white">
                  Privacy Policy
                </Link>
                . Zero spam, ever.
              </p>
            </div>

            <div className="space-y-2 pt-1">
              <h5 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#f3dfb6]">
                FOLLOW {brandName.toUpperCase()}
              </h5>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-white/80">
                {SOCIAL_ITEMS.map((social, idx) => (
                  <React.Fragment key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#f3dfb6] transition-colors"
                    >
                      {social.label}
                    </a>
                    {idx < SOCIAL_ITEMS.length - 1 && (
                      <span className="text-[#f3dfb6]/60 text-[10px]" aria-hidden="true">
                        •
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="border-t border-white/15 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-white/60">
          <p>© {new Date().getFullYear()} {brandName}. All Rights Reserved.</p>
          <p className="uppercase tracking-[0.18em] text-[10.5px] text-white/55">
            {tagline.replace(/\.$/, "")} — BANGLADESH &amp; WORLDWIDE
          </p>
        </div>
      </div>
    </footer>
  );
}
