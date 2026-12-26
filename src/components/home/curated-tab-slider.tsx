"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Product } from "@/types/product";
import type { StorefrontCmsProductSourceType } from "@/lib/services/cms-service";
import { ProductCard } from "@/components/product/product-card";
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Flame,
  Sparkles,
  Award,
  Star,
  Layers,
  Tag,
} from "lucide-react";

export interface ResolvedCuratedTab {
  id: string;
  label: string;
  title: string;
  subtitle: string;
  viewAllLabel: string;
  viewAllHref: string;
  sourceType: StorefrontCmsProductSourceType;
  products: Product[];
}

interface CuratedTabSliderProps {
  tabs?: ResolvedCuratedTab[];
  trendingProducts?: Product[];
  newArrivals?: Product[];
  bestSellers?: Product[];
  sectionTitle?: string;
  sectionSubtitle?: string;
}

function getTabIcon(sourceType: StorefrontCmsProductSourceType) {
  switch (sourceType) {
    case "trending":
      return Flame;
    case "new_arrivals":
      return Sparkles;
    case "best_sellers":
      return Award;
    case "featured":
      return Star;
    case "category":
      return Layers;
    case "custom":
    default:
      return Tag;
  }
}

export function CuratedTabSlider({
  tabs,
  trendingProducts = [],
  newArrivals = [],
  bestSellers = [],
  sectionTitle,
  sectionSubtitle,
}: CuratedTabSliderProps) {
  const normalizedTabs: ResolvedCuratedTab[] = React.useMemo(() => {
    if (tabs && tabs.length > 0) {
      return tabs;
    }
    return [
      {
        id: "trending",
        label: "Trending",
        title: sectionTitle || "Trending Now",
        subtitle: sectionSubtitle || "Popular Picks",
        viewAllLabel: "View All Trending",
        viewAllHref: "/products?sort=trending",
        sourceType: "trending" as const,
        products: trendingProducts,
      },
      {
        id: "new",
        label: "New Arrivals",
        title: "New Arrivals",
        subtitle: "Latest Drops",
        viewAllLabel: "Explore New Arrivals",
        viewAllHref: "/categories/new-arrivals",
        sourceType: "new_arrivals" as const,
        products: newArrivals,
      },
      {
        id: "bestsellers",
        label: "Best Sellers",
        title: "Best Sellers",
        subtitle: "Customer Favorites",
        viewAllLabel: "View Best Sellers",
        viewAllHref: "/categories/best-sellers",
        sourceType: "best_sellers" as const,
        products: bestSellers,
      },
    ];
  }, [tabs, trendingProducts, newArrivals, bestSellers, sectionTitle, sectionSubtitle]);

  const firstPopulatedTabId =
    normalizedTabs.find((t) => t.products.length > 0)?.id ||
    normalizedTabs[0]?.id ||
    "";

  const [activeTabId, setActiveTabId] = useState<string>(firstPopulatedTabId);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsPerView, setItemsPerView] = useState(4);

  useEffect(() => {
    const updateItemsPerView = () => {
      if (typeof window === "undefined") return;
      if (window.innerWidth >= 1024) setItemsPerView(4);
      else if (window.innerWidth >= 768) setItemsPerView(3);
      else setItemsPerView(2);
    };

    updateItemsPerView();
    window.addEventListener("resize", updateItemsPerView);
    return () => window.removeEventListener("resize", updateItemsPerView);
  }, []);

  const activeTab =
    normalizedTabs.find((t) => t.id === activeTabId) || normalizedTabs[0];

  const products = activeTab?.products || [];
  const totalProducts = products.length;
  const maxIndex = Math.max(0, totalProducts - itemsPerView);

  useEffect(() => {
    if (maxIndex <= 0) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, 4500);
    return () => clearInterval(timer);
  }, [maxIndex, activeTabId]);

  const handleTabChange = (tabId: string) => {
    setActiveTabId(tabId);
    setCurrentIndex(0);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  };

  const translatePercent = currentIndex * (100 / itemsPerView);

  if (
    normalizedTabs.length === 0 ||
    normalizedTabs.every((t) => t.products.length === 0)
  ) {
    return null;
  }

  return (
    <section className="py-12 sm:py-16 bg-[#fafafa] border-b border-gray-200 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Dynamic Tab Pills */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-6">
          <div>
            {activeTab?.subtitle && (
              <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#3b0305] mb-1">
                {activeTab.subtitle}
              </p>
            )}
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900">
              {activeTab?.title || activeTab?.label || sectionTitle || "Featured"}
            </h2>
          </div>

          {/* Dynamic Tab Switcher */}
          <div className="inline-flex flex-wrap p-1 rounded-md bg-white border border-gray-200 shadow-xs self-start md:self-auto gap-1">
            {normalizedTabs.map((tab) => {
              const Icon = getTabIcon(tab.sourceType);
              const isSelected = activeTab?.id === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabChange(tab.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#3b0305] text-white shadow-xs"
                      : "text-neutral-600 hover:text-[#3b0305]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sub-Toolbar: View All Link & Slider Controls */}
        <div className="flex items-center justify-between mb-6">
          {activeTab?.viewAllHref ? (
            <Link
              href={activeTab.viewAllHref}
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#3b0305] hover:text-[#681014] group transition-colors"
            >
              <span>{activeTab.viewAllLabel || `View All ${activeTab.label}`}</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          ) : (
            <span />
          )}

          {totalProducts > 1 && (
            <div className="hidden md:flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous products"
                className="w-9 h-9 rounded-full border border-gray-300 bg-white hover:bg-[#3b0305] hover:border-[#3b0305] text-neutral-800 hover:text-white flex items-center justify-center transition-colors cursor-pointer shadow-xs"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next products"
                className="w-9 h-9 rounded-full border border-gray-300 bg-white hover:bg-[#3b0305] hover:border-[#3b0305] text-neutral-800 hover:text-white flex items-center justify-center transition-colors cursor-pointer shadow-xs"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {totalProducts === 0 ? (
          <div className="py-10 text-center bg-white rounded-md border border-gray-200 text-xs text-neutral-500">
            No products available in this tab yet.
          </div>
        ) : (
          <>
            {/* Desktop/Tablet Slider Track */}
            <div className="hidden md:block relative overflow-hidden">
              <div
                className="flex transition-transform duration-600 ease-[cubic-bezier(0.25,1,0.5,1)]"
                style={{ transform: `translateX(-${translatePercent}%)` }}
              >
                {products.map((product, idx) => (
                  <div
                    key={`${product.id}-${activeTab?.id}`}
                    className="flex-shrink-0 px-2 lg:px-2.5"
                    style={{ width: itemsPerView === 3 ? "33.3333%" : "25%" }}
                  >
                    <ProductCard product={product} priorityImage={idx < 4} />
                  </div>
                ))}
              </div>

              {maxIndex > 0 && (
                <div className="flex items-center justify-center gap-1.5 mt-7">
                  {Array.from({ length: maxIndex + 1 }).map((_, dotIdx) => (
                    <button
                      key={dotIdx}
                      type="button"
                      onClick={() => setCurrentIndex(dotIdx)}
                      aria-label={`Go to slide ${dotIdx + 1}`}
                      className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                        dotIdx === currentIndex
                          ? "w-7 bg-[#3b0305]"
                          : "w-2 bg-gray-300 hover:bg-gray-400"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Mobile 2-Column Native Grid */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:hidden">
              {products.slice(0, 6).map((product) => (
                <ProductCard key={`${product.id}-m-${activeTab?.id}`} product={product} />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
