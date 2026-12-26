import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Layers } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import type { Category } from "@/types/category";
import type { StorefrontCmsConfig } from "@/lib/services/cms-service";

interface NormalizedCategoryCard {
  id: string;
  name: string;
  slug: string;
  image: string;
  tagline?: string;
  badge?: string;
  startingPrice?: number;
  itemCount: number;
}

export function FeaturedCategories({
  config,
  categories = [],
}: {
  config?: StorefrontCmsConfig["featuredCategories"];
  categories?: Category[];
}) {
  const eyebrow = config?.sectionEyebrow || "Curated Categories";
  const title = config?.sectionTitle || "Shop By Collection";
  const configuredItems = (config?.items || [])
    .filter((c) => c.isVisible !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const useAllActive =
    Boolean(config?.showAllActiveCategories) || configuredItems.length === 0;

  const dbBySlug = new Map(
    categories.map((c) => [c.slug.toLowerCase(), c])
  );

  const displayCategories: NormalizedCategoryCard[] = (
    useAllActive ? categories : configuredItems
  ).map((item) => {
    const dbMatch = dbBySlug.get(item.slug.toLowerCase());
    return {
      id: item.id,
      name: item.name,
      slug: item.slug,
      image: item.image || dbMatch?.image || "/images/banners/banner-1.png",
      tagline: item.tagline || dbMatch?.tagline,
      badge: item.badge || dbMatch?.badge,
      startingPrice:
        item.startingPrice && item.startingPrice > 0
          ? item.startingPrice
          : dbMatch?.startingPrice,
      itemCount:
        "itemCount" in item && typeof item.itemCount === "number"
          ? item.itemCount
          : dbMatch?.itemCount || 0,
    };
  });

  if (displayCategories.length === 0) {
    return null;
  }

  const count = displayCategories.length;
  const isFiveBento = count === 5;
  const isThreeFeature = count === 3;

  const gridClass =
    count === 1
      ? "grid grid-cols-1 max-w-2xl"
      : count === 2
        ? "grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6"
        : isThreeFeature
          ? "grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5"
          : isFiveBento
            ? "grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 auto-rows-[230px] sm:auto-rows-[260px]"
            : count === 4
              ? "grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5"
              : "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5";

  return (
    <section className="relative py-14 sm:py-20 bg-white border-b border-neutral-200/80 overflow-hidden">
      {/* Subtle architectural background accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 w-96 h-96 rounded-full bg-[#3b0305]/[0.03] blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Modern Editorial Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-9 sm:mb-11">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-2.5">
              <span className="h-[2px] w-6 bg-[#3b0305] rounded-full" />
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#3b0305]">
                {eyebrow}
              </p>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-neutral-100 border border-neutral-200/80 text-[10px] font-semibold text-neutral-600">
                <Layers className="w-3 h-3 text-[#3b0305]" />
                {count} {count === 1 ? "Collection" : "Collections"}
              </span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900">
              {title}
            </h2>
          </div>

          <Link
            href="/categories"
            className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full border border-neutral-300 bg-white hover:bg-[#3b0305] hover:border-[#3b0305] text-neutral-900 hover:text-white text-xs font-bold uppercase tracking-wider shadow-2xs transition-all duration-300 group self-start sm:self-auto"
          >
            <span>Explore All Categories</span>
            <span className="w-5 h-5 rounded-full bg-neutral-100 group-hover:bg-white/20 text-[#3b0305] group-hover:text-white flex items-center justify-center transition-colors">
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </Link>
        </div>

        {/* Modern Bento / Editorial Card Grid */}
        <div className={gridClass}>
          {displayCategories.map((cat, idx) => {
            const isHeroTile =
              (isFiveBento && idx === 0) || (isThreeFeature && idx === 0);

            const tileSpanClass = isFiveBento
              ? idx === 0
                ? "col-span-2 row-span-2 h-full min-h-[340px]"
                : "col-span-1 h-full"
              : isThreeFeature
                ? idx === 0
                  ? "md:col-span-6 aspect-[4/3] md:aspect-auto md:min-h-[420px]"
                  : "md:col-span-3 aspect-[4/5] md:aspect-auto md:min-h-[420px]"
                : count <= 2
                  ? "aspect-[16/10]"
                  : "aspect-[3/4]";

            return (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className={`group relative rounded-2xl overflow-hidden bg-neutral-100 ring-1 ring-black/[0.06] hover:ring-[#3b0305]/40 shadow-sm hover:shadow-2xl transition-all duration-500 ease-out flex flex-col justify-between ${tileSpanClass}`}
              >
                {/* Full-bleed Category Image */}
                <Image
                  src={cat.image}
                  alt={cat.name}
                  fill
                  sizes={
                    isHeroTile
                      ? "(max-width: 768px) 100vw, 50vw"
                      : "(max-width: 640px) 50vw, 25vw"
                  }
                  className="object-cover object-center group-hover:scale-108 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                />

                {/* Smooth Architectural Gradient Scrim */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/10 group-hover:from-black/90 transition-colors duration-500" />

                {/* Top Floating Pill + Action Circle */}
                <div className="relative z-10 flex items-start justify-between gap-2 p-3.5 sm:p-5">
                  {cat.badge ? (
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/92 backdrop-blur-md text-[#3b0305] text-[10px] font-bold uppercase tracking-widest shadow-sm">
                      {cat.badge}
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-black/35 backdrop-blur-md text-white/90 font-mono text-[10px] font-semibold tracking-wider border border-white/15">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  )}

                  <span className="w-9 h-9 rounded-full bg-white/92 backdrop-blur-md text-neutral-900 group-hover:bg-[#3b0305] group-hover:text-white flex items-center justify-center shadow-sm transition-all duration-300 group-hover:scale-110">
                    <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>

                {/* Bottom Editorial Typography Overlay */}
                <div className="relative z-10 p-4 sm:p-5 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {cat.itemCount > 0 && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded bg-white/15 backdrop-blur-sm border border-white/20 text-[10px] font-semibold uppercase tracking-wider text-white">
                        {cat.itemCount}{" "}
                        {cat.itemCount === 1 ? "Product" : "Products"}
                      </span>
                    )}
                    {cat.startingPrice && cat.startingPrice > 0 ? (
                      <span className="text-[11px] font-semibold text-white/90">
                        From {formatPrice(cat.startingPrice)}
                      </span>
                    ) : null}
                  </div>

                  <div>
                    <h3
                      className={`font-extrabold text-white tracking-tight leading-tight line-clamp-1 ${
                        isHeroTile
                          ? "text-2xl sm:text-3xl"
                          : "text-base sm:text-xl"
                      }`}
                    >
                      {cat.name}
                    </h3>
                    {cat.tagline && (
                      <p className="text-[11px] sm:text-xs text-white/75 mt-1 line-clamp-1">
                        {cat.tagline}
                      </p>
                    )}
                  </div>

                  {/* Subtle Reveal Line on Hover */}
                  <div className="pt-1 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white/90">
                    <span>Shop Collection</span>
                    <span className="h-[1.5px] w-4 group-hover:w-8 bg-white transition-all duration-300 rounded-full" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
