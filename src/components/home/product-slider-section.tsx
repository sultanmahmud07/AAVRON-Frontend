"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Product } from "@/types/product";
import { ProductCard } from "@/components/product/product-card";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";

interface ProductSliderSectionProps {
  title: string;
  subtitle?: string;
  description?: string;
  viewAllHref?: string;
  viewAllLabel?: string;
  products: Product[];
  sectionBg?: string;
  hasBorder?: boolean;
  autoPlayInterval?: number;
}

export function ProductSliderSection({
  title,
  subtitle,
  description,
  viewAllHref,
  viewAllLabel = "View All",
  products,
  sectionBg = "bg-white",
  hasBorder = false,
  autoPlayInterval = 4800,
}: ProductSliderSectionProps) {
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

  const totalProducts = products.length;
  const maxIndex = Math.max(0, totalProducts - itemsPerView);

  useEffect(() => {
    if (maxIndex <= 0) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, autoPlayInterval);
    return () => clearInterval(timer);
  }, [maxIndex, autoPlayInterval]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  };

  const translatePercent = currentIndex * (100 / itemsPerView);

  return (
    <section
      className={`py-12 sm:py-16 ${sectionBg} ${
        hasBorder ? "border-y border-gray-200" : ""
      } overflow-hidden`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Slider Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="space-y-1 max-w-2xl">
            {subtitle && (
              <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#3b0305]">
                {subtitle}
              </p>
            )}
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900">
              {title}
            </h2>
            {description && (
              <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed pt-0.5">
                {description}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between md:justify-end gap-4">
            {viewAllHref && (
              <Link
                href={viewAllHref}
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#3b0305] hover:text-[#681014] group transition-colors flex-shrink-0"
              >
                <span>{viewAllLabel}</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            )}

            <div className="hidden md:flex items-center gap-2 pl-4 border-l border-gray-200">
              <button
                type="button"
                onClick={handlePrev}
                aria-label={`Previous ${title} items`}
                className="w-9 h-9 rounded-full border border-gray-300 bg-white hover:bg-[#3b0305] hover:border-[#3b0305] text-neutral-800 hover:text-white flex items-center justify-center transition-colors cursor-pointer shadow-xs"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label={`Next ${title} items`}
                className="w-9 h-9 rounded-full border border-gray-300 bg-white hover:bg-[#3b0305] hover:border-[#3b0305] text-neutral-800 hover:text-white flex items-center justify-center transition-colors cursor-pointer shadow-xs"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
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
                key={product.id}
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

        {/* Mobile 2-Column Grid */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:hidden">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
