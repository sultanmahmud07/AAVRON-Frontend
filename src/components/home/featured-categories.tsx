import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import type { Category } from "@/types/category";
import type { StorefrontCmsConfig } from "@/lib/services/cms-service";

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

  const coreCategories = useAllActive
    ? categories
    : configuredItems;

  if (coreCategories.length === 0) {
    return null;
  }

  return (
    <section className="py-12 sm:py-16 bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#3b0305]">
              {eyebrow}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900">
              {title}
            </h2>
          </div>

          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#3b0305] hover:text-[#681014] group transition-colors self-start sm:self-auto"
          >
            <span>Explore All Categories</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* 4-Column Clean Light Category Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
          {coreCategories.map((cat) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="group bg-white rounded-md border border-gray-200 hover:border-[#3b0305]/50 overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#f5f5f5]">
                <Image
                  src={cat.image || "/images/banners/banner-1.png"}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 640px) 50vw, 25vw"
                  className="object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
                />
                {cat.badge && (
                  <span className="absolute top-2.5 left-2.5 bg-[#3b0305] text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded shadow-xs">
                    {cat.badge}
                  </span>
                )}
              </div>

              <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-2 bg-white">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-neutral-900 group-hover:text-[#3b0305] transition-colors line-clamp-1">
                    {cat.name}
                  </h3>
                  {cat.tagline && (
                    <p className="text-[11px] sm:text-xs text-neutral-500 mt-0.5 line-clamp-1">
                      {cat.tagline}
                    </p>
                  )}
                </div>

                <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
                  <span className="font-semibold text-neutral-800">
                    {cat.startingPrice && cat.startingPrice > 0
                      ? `From ${formatPrice(cat.startingPrice)}`
                      : "Explore Collection"}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#3b0305] font-semibold group-hover:translate-x-0.5 transition-transform">
                    Shop <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
