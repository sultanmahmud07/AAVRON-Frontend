import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Wind, ShieldCheck, Flame, Award, Sparkles } from "lucide-react";
import type { StorefrontCmsPromoBanner } from "@/lib/services/cms-service";

const PILLAR_ICONS = [Award, Wind, ShieldCheck, Flame];
const DEFAULT_PILLAR_LABELS = [
  "PREMIUM 220+ GSM",
  "100% SOFT COTTON",
  "FACTORY DIRECT QC",
  "OVERSIZED DRAPE",
];

function splitAccentWord(text: string): { leading: string; accent: string } {
  const trimmed = text.trim();
  const lastSpace = trimmed.lastIndexOf(" ");
  if (lastSpace === -1) {
    return { leading: "", accent: trimmed };
  }
  return {
    leading: trimmed.slice(0, lastSpace),
    accent: trimmed.slice(lastSpace + 1),
  };
}

export function PromoBanner({ config }: { config?: StorefrontCmsPromoBanner }) {
  if (config && config.isActive === false) return null;

  const badgeText = config?.badgeText || "Heavyweight Capsule";
  const headline = config?.headline || "STREETWEAR ESSENTIALS, ELEVATED.";
  const { leading, accent } = splitAccentWord(headline);
  const description =
    config?.description ||
    "Explore our signature drops: 100% soft cotton 220+ GSM Drop Shoulder tees, artisanal Acid Wash silhouettes, and 350+ GSM fleece hoodies.";
  const primaryLabel = config?.primaryCtaLabel || "Shop Drop Shoulder";
  const primaryHref = config?.primaryCtaHref || "/categories/drop-shoulder";
  const secondaryLabel = config?.secondaryCtaLabel || "Shop Hoodies";
  const secondaryHref = config?.secondaryCtaHref || "/categories/hoodies";
  const bannerImage = config?.image || "/images/banners/secound-banner-design.png";
  const bannerAlt = config?.imageAlt || "Promotional Collection Banner";
  const pillars =
    config?.pillars && config.pillars.length > 0
      ? config.pillars
      : DEFAULT_PILLAR_LABELS;

  return (
    <section
      aria-label={badgeText || "Editorial Capsule"}
      className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-2xl overflow-hidden border border-[#3b0305]/20 shadow-xl bg-[#2c0204] min-h-[430px] sm:min-h-[490px] flex flex-col justify-between group">
          {/* Background Banner Image */}
          <div className="absolute inset-0 z-0">
            <Image
              src={bannerImage}
              alt={bannerAlt}
              fill
              sizes="(max-width: 1024px) 100vw, 1280px"
              className="object-cover object-right sm:object-[80%_center] group-hover:scale-103 transition-transform duration-700 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-r  to-transparent" />
          </div>

          {/* Left Editorial Content */}
          <div className="relative z-10 max-w-xl p-6 sm:p-10 lg:p-14 space-y-5 my-auto">
            {badgeText && (
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#3b0305]/70 backdrop-blur-md border border-[#f3dfb6]/35 text-[10px] sm:text-[11px] font-semibold text-[#f3dfb6] uppercase tracking-[0.22em]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{badgeText}</span>
              </span>
            )}

            <h2 className="font-serif text-3xl sm:text-5xl lg:text-[54px] font-semibold uppercase text-white tracking-[0.04em] leading-[1.06]">
              {leading ? (
                <>
                  {leading}{" "}
                  <span className="text-[#f3dfb6]">{accent}</span>
                </>
              ) : (
                <span className="text-[#f3dfb6]">{accent}</span>
              )}
            </h2>

            {description && (
              <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-md">
                {description}
              </p>
            )}

            <div className="pt-2 flex flex-wrap items-center gap-3">
              {primaryLabel && (
                <Link
                  href={primaryHref}
                  className="px-6 py-3.5 bg-[#f3dfb6] hover:bg-white text-[#2c0204] font-bold text-xs uppercase tracking-[0.14em] rounded-xl transition-colors inline-flex items-center gap-2 shadow-lg"
                >
                  <span>{primaryLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}

              {secondaryLabel && (
                <Link
                  href={secondaryHref}
                  className="px-6 py-3.5 bg-[#3b0305]/65 hover:bg-[#3b0305]/90 backdrop-blur-md text-white border border-white/25 text-xs uppercase tracking-[0.14em] font-semibold rounded-xl transition-colors inline-flex items-center"
                >
                  {secondaryLabel}
                </Link>
              )}
            </div>
          </div>

          {/* Bottom Frosted Feature Pillars Strip */}
          {pillars.length > 0 && (
            <div className="relative z-10 bg-[#2c0204]/80 backdrop-blur-md border-t border-white/15">
              <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0 divide-white/12">
                {pillars.slice(0, 4).map((label, idx) => {
                  const PillarIcon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
                  return (
                    <div
                      key={label}
                      className="flex items-center justify-center gap-2.5 py-3.5 px-3 text-center"
                    >
                      <PillarIcon className="w-4 h-4 text-[#f3dfb6] flex-shrink-0" />
                      <span className="text-[11px] font-semibold tracking-[0.14em] text-white/90 uppercase">
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
