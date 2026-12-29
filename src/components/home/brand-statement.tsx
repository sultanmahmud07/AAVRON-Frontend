import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, ArrowRight } from "lucide-react";
import { BRAND } from "@/lib/constants";
import type { StorefrontCmsHomeSection } from "@/lib/services/cms-service";

interface BrandStatementProps {
  brandName?: string;
  config?: StorefrontCmsHomeSection;
}

function splitManifestoHeadline(text: string): { leading: string; accent?: string } {
  const trimmed = text.trim();
  const firstPeriod = trimmed.indexOf(".");
  if (firstPeriod !== -1 && firstPeriod < trimmed.length - 1) {
    return {
      leading: trimmed.slice(0, firstPeriod + 1).trim(),
      accent: trimmed.slice(firstPeriod + 1).trim(),
    };
  }
  return { leading: trimmed };
}

export function BrandStatement({ brandName, config }: BrandStatementProps) {
  const displayBrand = (brandName || BRAND.name || "ARVYNO").toUpperCase();
  const mediaItem = config?.lookbookItems?.[0];

  const eyebrow = config?.subtitle?.trim() || "Brand Manifesto";
  const headline = config?.title?.trim() || "More Than Clothing. It's Your Identity.";
  const { leading, accent } = splitManifestoHeadline(headline);
  const description =
    config?.description?.trim() ||
    `At ${displayBrand}, we believe what you wear should speak before you do. Born from a dedication to precision tailoring and heavy organic cottons, every piece is engineered to deliver architectural drape, unrivaled comfort, and timeless durability.`;
  const ctaLabel = config?.viewAllLabel?.trim() || "Read The Brand Story";
  const ctaHref = config?.viewAllHref?.trim() || "/about";
  const imageSrc = mediaItem?.image?.trim() || "/images/banners/welcome-tee-banner.jpg";
  const promiseEyebrow = mediaItem?.handle?.trim() || `The ${displayBrand} Promise`;
  const promiseQuote =
    mediaItem?.caption?.trim() || "Designed for those who choose to stand apart.";

  const highlights = [
    {
      title: "Heavyweight Structural Knit",
      description:
        "220+ GSM organic combed compact ring-spun cotton that holds its shape through hundreds of wears.",
    },
    {
      title: "350+ GSM Winter Fleece & Interlock Pants",
      description:
        "Brushed cotton fleece hoodies and weather-ready interlock baggy pants with metal-tipped drawstrings.",
    },
    {
      title: "Nationwide Cash On Delivery & 7-Day Exchange",
      description:
        "Factory-direct QC inspection with fast dispatch across Dhaka and all 64 districts.",
    },
  ];

  return (
    <section
      aria-label={eyebrow}
      className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 border-t border-neutral-200/80"
    >
      <div className="max-w-7xl mx-auto  px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Portrait Image Card */}
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/5] sm:aspect-square lg:aspect-[4/5] rounded-2xl overflow-hidden border border-[#3b0305]/20 shadow-lg bg-neutral-100 group">
              <Image
                src={imageSrc}
                alt={`${displayBrand} Philosophy — Wear Your Identity`}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover group-hover:scale-103 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t  via-transparent to-transparent" />

              <div className="absolute bottom-5 left-5 right-5 p-4 sm:p-5 bg-[#2c0204]/75 backdrop-blur-xl rounded-xl border border-white/15 shadow-lg">
                <p className="text-[10px] tracking-[0.24em] uppercase text-[#f3dfb6] font-semibold">
                  {promiseEyebrow}
                </p>
                <p className="font-serif text-sm sm:text-base font-medium text-white mt-1">
                  &ldquo;{promiseQuote}&rdquo;
                </p>
              </div>
            </div>
          </div>

          {/* Right Brand Manifesto */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <p className="text-[11px] sm:text-xs font-semibold tracking-[0.26em] uppercase text-[#3b0305]">
                {eyebrow}
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold uppercase tracking-[0.04em] text-neutral-900 leading-[1.12]">
                {leading}
                {accent && (
                  <>
                    {" "}
                    <br />
                    <span className="text-[#3b0305]">{accent}</span>
                  </>
                )}
              </h2>
            </div>

            <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
              {description}
            </p>

            {/* Quality Highlights */}
            <div className="space-y-4 pt-1">
              {highlights.map((item) => (
                <div key={item.title} className="flex items-start gap-3.5">
                  <div className="w-6 h-6 rounded-full bg-[#3b0305]/8 border border-[#3b0305]/25 text-[#3b0305] flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" strokeWidth={2.25} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-neutral-900">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-neutral-600 mt-0.5 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <Link
                href={ctaHref}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#3b0305]/[0.06] hover:bg-[#3b0305] text-[#3b0305] hover:text-white border border-[#3b0305]/25 rounded-xl font-bold text-xs uppercase tracking-[0.14em] transition-colors shadow-xs"
              >
                <span>{ctaLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
