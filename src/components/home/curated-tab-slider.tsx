"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Product } from "@/types/product";
import { ProductCard } from "@/components/product/product-card";
import { ChevronLeft, ChevronRight, ArrowRight, Flame, Sparkles, Award } from "lucide-react";

interface CuratedTabSliderProps {
  trendingProducts: Product[];
  newArrivals: Product[];
  bestSellers: Product[];
}

type TabKey = "trending" | "new" | "bestsellers";

export function CuratedTabSlider({
  trendingProducts,
  newArrivals,
  bestSellers,
}: CuratedTabSliderProps) {
  const initialTab: TabKey =
    trendingProducts.length > 0
      ? "trending"
      : newArrivals.length > 0
        ? "new"
        : "bestsellers";
  const [activeTab, setActiveTab] = useState<TabKey>(initialTab);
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

  const getActiveProducts = useCallback((): Product[] => {
    switch (activeTab) {
      case "trending":
        return trendingProducts;
      case "new":
        return newArrivals;
      case "bestsellers":
        return bestSellers;
      default:
        return trendingProducts;
    }
  }, [activeTab, trendingProducts, newArrivals, bestSellers]);

  const products = getActiveProducts();
  const totalProducts = products.length;
  const maxIndex = Math.max(0, totalProducts - itemsPerView);

  useEffect(() => {
    if (maxIndex <= 0) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, 4500);
    return () => clearInterval(timer);
  }, [maxIndex, activeTab]);

  const handleTabChange = (tab: TabKey) => {
    setActiveTab(tab);
    setCurrentIndex(0);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  };

  const translatePercent = currentIndex * (100 / itemsPerView);

  const getTabMeta = () => {
    switch (activeTab) {
      case "trending":
        return {
          title: "Trending Now",
          subtitle: "Popular Picks",
          href: "/products?sort=trending",
          label: "View All Trending",
        };
      case "new":
        return {
          title: "New Arrivals",
          subtitle: "Latest Drops",
          href: "/categories/new-arrivals",
          label: "Explore New Arrivals",
        };
      case "bestsellers":
        return {
          title: "Best Sellers",
          subtitle: "Customer Favorites",
          href: "/categories/best-sellers",
          label: "View Best Sellers",
        };
    }
  };

  const meta = getTabMeta();

  if (
    trendingProducts.length === 0 &&
    newArrivals.length === 0 &&
    bestSellers.length === 0
  ) {
    return null;
  }

  return (
    <section className="py-12 sm:py-16 bg-[#fafafa] border-b border-gray-200 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Tab Pills */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-6">
          <div>
            <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#3b0305] mb-1">
              {meta.subtitle}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900">
              {meta.title}
            </h2>
          </div>

          {/* Clean Tab Switcher */}
          <div className="inline-flex p-1 rounded-md bg-white border border-gray-200 shadow-xs self-start md:self-auto">
            <button
              type="button"
              onClick={() => handleTabChange("trending")}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === "trending"
                  ? "bg-[#3b0305] text-white shadow-xs"
                  : "text-neutral-600 hover:text-[#3b0305]"
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Trending</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange("new")}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === "new"
                  ? "bg-[#3b0305] text-white shadow-xs"
                  : "text-neutral-600 hover:text-[#3b0305]"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>New Arrivals</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange("bestsellers")}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === "bestsellers"
                  ? "bg-[#3b0305] text-white shadow-xs"
                  : "text-neutral-600 hover:text-[#3b0305]"
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>Best Sellers</span>
            </button>
          </div>
        </div>

        {/* Sub-Toolbar: View All Link & Slider Controls */}
        <div className="flex items-center justify-between mb-6">
          <Link
            href={meta.href}
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#3b0305] hover:text-[#681014] group transition-colors"
          >
            <span>{meta.label}</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>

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
        </div>

        {/* Desktop/Tablet Slider Track */}
        <div className="hidden md:block relative overflow-hidden">
          <div
            className="flex transition-transform duration-600 ease-[cubic-bezier(0.25,1,0.5,1)]"
            style={{ transform: `translateX(-${translatePercent}%)` }}
          >
            {products.map((product, idx) => (
              <div
                key={product.id + "-" + activeTab}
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
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
