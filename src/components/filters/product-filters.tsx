"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { ProductSize, SortOption } from "@/types/product";
import type { Category } from "@/types/category";
import { SlidersHorizontal, X, RotateCcw, ChevronDown, Check } from "lucide-react";

const SORT_OPTIONS: { label: string; value: SortOption }[] = [
  { label: "Featured", value: "featured" },
  { label: "Newest Drops", value: "newest" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
  { label: "Customer Rating", value: "rating" },
  { label: "Best Selling", value: "bestselling" },
];

interface FilterColorOption {
  name: string;
  hex: string;
}

interface ProductFiltersProps {
  totalCount: number;
  activeCategorySlug?: string;
  categories?: Category[];
  availableSizes?: string[];
  availableColors?: FilterColorOption[];
  children?: React.ReactNode;
}

export function ProductFilters({
  totalCount,
  activeCategorySlug,
  categories = [],
  availableSizes = [],
  availableColors = [],
  children,
}: ProductFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const queryCategory = searchParams.get("category") || "";
  const effectiveCategory = activeCategorySlug || queryCategory;
  const currentSort = (searchParams.get("sort") as SortOption) || "featured";
  const currentSize = (searchParams.get("size") as ProductSize) || "";
  const currentColor = searchParams.get("color") || "";
  const currentMinPrice = searchParams.get("minPrice") || "";
  const currentMaxPrice = searchParams.get("maxPrice") || "";

  const updateParam = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== "") {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const updateParams = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (v && v !== "") params.set(k, v);
      else params.delete(k);
    }
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleCategorySelect = (slug: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("category");
    const query = params.toString() ? `?${params.toString()}` : "";

    if (!slug) {
      router.push(`/products${query}`, { scroll: false });
    } else {
      router.push(`/categories/${slug}${query}`, { scroll: false });
    }
  };

  const clearAllFilters = () => {
    if (pathname.startsWith("/categories/")) {
      router.push(pathname, { scroll: false });
    } else {
      router.push("/products", { scroll: false });
    }
  };

  const hasActiveFilters =
    Boolean(currentSize) ||
    Boolean(currentColor) ||
    Boolean(currentMinPrice) ||
    Boolean(currentMaxPrice) ||
    (pathname === "/products" && Boolean(queryCategory)) ||
    currentSort !== "featured";

  const getCategoryTitle = (slug: string) => {
    if (slug === "trending") return "Trending";
    if (slug === "new-arrivals") return "New Arrivals";
    if (slug === "new-collection") return "New Collection";
    if (slug === "best-sellers") return "Best Sellers";
    if (slug === "special-offers" || slug === "offers") return "Special Offers";
    const found = categories.find((c) => c.slug === slug);
    return found ? found.name : slug.replace(/-/g, " ");
  };

  const filterContent = (
    <div className="space-y-6">
      {/* Category Navigation */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-700">
            Collections
          </h4>
          <span className="text-[10px] text-neutral-500 font-mono">
            {categories.length + 1}
          </span>
        </div>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => handleCategorySelect(null)}
            className={`w-full text-left text-xs py-2 px-3 rounded transition-all flex items-center justify-between cursor-pointer ${
              pathname === "/products" && !queryCategory
                ? "bg-[#3b0305]/10 text-[#3b0305] font-bold border-l-2 border-[#3b0305]"
                : "text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100"
            }`}
          >
            <span>All Products</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-600">
              All
            </span>
          </button>
          {categories.map((cat) => {
            const isCatActive = effectiveCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => handleCategorySelect(cat.slug)}
                className={`w-full text-left text-xs py-2 px-3 rounded transition-all flex items-center justify-between cursor-pointer ${
                  isCatActive
                    ? "bg-[#3b0305]/10 text-[#3b0305] font-bold border-l-2 border-[#3b0305]"
                    : "text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100"
                }`}
              >
                <span className="truncate pr-2">{cat.name}</span>
                {cat.itemCount > 0 && (
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full ${
                      isCatActive
                        ? "bg-[#3b0305] text-white"
                        : "bg-neutral-100 text-neutral-600"
                    }`}
                  >
                    {cat.itemCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {availableSizes.length > 0 && (
        <>
          <div className="border-t border-gray-200" />
          {/* Size Filter */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-700">
                Size / Variant
              </h4>
              {currentSize && (
                <button
                  type="button"
                  onClick={() => updateParam("size", null)}
                  className="text-[11px] text-[#3b0305] font-semibold hover:underline cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {availableSizes.map((size) => {
                const isSelected = currentSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => updateParam("size", isSelected ? null : size)}
                    className={`h-9 min-w-[2.5rem] px-2.5 text-xs font-semibold rounded border transition-all flex items-center justify-center cursor-pointer ${
                      isSelected
                        ? "bg-[#3b0305] text-white border-[#3b0305]"
                        : "bg-white text-neutral-700 border-gray-300 hover:border-[#3b0305] hover:text-[#3b0305]"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}

      {availableColors.length > 0 && (
        <>
          <div className="border-t border-gray-200" />
          {/* Color Palette Filter */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-700">
                Color
              </h4>
              {currentColor && (
                <button
                  type="button"
                  onClick={() => updateParam("color", null)}
                  className="text-[11px] text-[#3b0305] font-semibold hover:underline cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {availableColors.map((color) => {
                const isSelected =
                  currentColor.toLowerCase() === color.name.toLowerCase();
                return (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() =>
                      updateParam(
                        "color",
                        isSelected ? null : color.name.toLowerCase()
                      )
                    }
                    className={`flex items-center gap-2 px-2.5 py-2 rounded border text-xs transition-all cursor-pointer ${
                      isSelected
                        ? "bg-[#3b0305]/5 text-[#3b0305] border-[#3b0305] font-semibold"
                        : "bg-white text-neutral-700 border-gray-200 hover:border-gray-400"
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-gray-300 flex-shrink-0"
                      style={{ backgroundColor: color.hex }}
                    />
                    <span className="truncate">{color.name}</span>
                    {isSelected && (
                      <Check className="w-3 h-3 ml-auto text-[#3b0305] flex-shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}

      <div className="border-t border-gray-200" />

      {/* Price Range Filter */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-700">
            Price Range
          </h4>
          {(currentMinPrice || currentMaxPrice) && (
            <button
              type="button"
              onClick={() =>
                updateParams({ minPrice: null, maxPrice: null })
              }
              className="text-[11px] text-[#3b0305] font-semibold hover:underline cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              if (currentMaxPrice === "700" && !currentMinPrice) {
                updateParams({ minPrice: null, maxPrice: null });
              } else {
                updateParams({ minPrice: null, maxPrice: "700" });
              }
            }}
            className={`py-2 px-3 text-xs rounded border text-left transition-all cursor-pointer ${
              currentMaxPrice === "700" && !currentMinPrice
                ? "bg-[#3b0305] text-white border-[#3b0305] font-semibold"
                : "bg-white text-neutral-700 border-gray-200 hover:border-gray-400"
            }`}
          >
            Under ৳700
          </button>
          <button
            type="button"
            onClick={() => {
              if (currentMinPrice === "700" && currentMaxPrice === "1200") {
                updateParams({ minPrice: null, maxPrice: null });
              } else {
                updateParams({ minPrice: "700", maxPrice: "1200" });
              }
            }}
            className={`py-2 px-3 text-xs rounded border text-left transition-all cursor-pointer ${
              currentMinPrice === "700" && currentMaxPrice === "1200"
                ? "bg-[#3b0305] text-white border-[#3b0305] font-semibold"
                : "bg-white text-neutral-700 border-gray-200 hover:border-gray-400"
            }`}
          >
            ৳700 – ৳1,200
          </button>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="pt-2">
          <button
            type="button"
            onClick={clearAllFilters}
            className="w-full py-2.5 px-3 bg-neutral-100 hover:bg-[#3b0305] text-neutral-800 hover:text-white text-xs font-bold uppercase tracking-wider rounded border border-gray-300 hover:border-[#3b0305] flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Top Filter & Sorting Toolbar */}
      <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-gray-200">
        <div className="flex items-center flex-wrap gap-2">
          <span className="text-xs text-neutral-600 font-medium pr-2">
            Showing <span className="text-neutral-900 font-bold">{totalCount}</span>{" "}
            {totalCount === 1 ? "product" : "products"}
          </span>

          {effectiveCategory && pathname === "/products" && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#3b0305]/10 border border-[#3b0305]/25 text-xs font-medium text-[#3b0305]">
              <span>Collection: {getCategoryTitle(effectiveCategory)}</span>
              <button
                type="button"
                onClick={() => handleCategorySelect(null)}
                className="hover:text-neutral-900 cursor-pointer"
                aria-label="Remove category filter"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {currentSize && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#3b0305]/10 border border-[#3b0305]/25 text-xs font-medium text-[#3b0305]">
              <span>Size: {currentSize}</span>
              <button
                type="button"
                onClick={() => updateParam("size", null)}
                className="hover:text-neutral-900 cursor-pointer"
                aria-label="Remove size filter"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {currentColor && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#3b0305]/10 border border-[#3b0305]/25 text-xs font-medium text-[#3b0305] capitalize">
              <span>Color: {currentColor}</span>
              <button
                type="button"
                onClick={() => updateParam("color", null)}
                className="hover:text-neutral-900 cursor-pointer"
                aria-label="Remove color filter"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {(currentMinPrice || currentMaxPrice) && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#3b0305]/10 border border-[#3b0305]/25 text-xs font-medium text-[#3b0305]">
              <span>
                {currentMinPrice && currentMaxPrice
                  ? `৳${currentMinPrice} – ৳${currentMaxPrice}`
                  : currentMaxPrice
                    ? `< ৳${currentMaxPrice}`
                    : `> ৳${currentMinPrice}`}
              </span>
              <button
                type="button"
                onClick={() => {
                  updateParam("minPrice", null);
                  updateParam("maxPrice", null);
                }}
                className="hover:text-neutral-900 cursor-pointer"
                aria-label="Remove price filter"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-xs text-neutral-500 hover:text-[#3b0305] underline underline-offset-2 pl-1 transition-colors cursor-pointer"
            >
              Clear all
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 self-end sm:self-auto">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden px-3.5 py-2 bg-white hover:bg-neutral-50 text-neutral-900 border border-gray-300 rounded text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#3b0305]" />
            <span>Filters</span>
            {hasActiveFilters && (
              <span className="w-2 h-2 rounded-full bg-[#3b0305]" />
            )}
          </button>

          <div className="relative">
            <select
              value={currentSort}
              onChange={(e) => updateParam("sort", e.target.value)}
              aria-label="Sort products"
              className="appearance-none bg-white hover:bg-neutral-50 border border-gray-300 focus:border-[#3b0305] text-neutral-900 rounded pl-3.5 pr-8 py-2 text-xs font-medium focus:outline-none transition-colors cursor-pointer"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  Sort: {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-neutral-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Main Content Layout with Sidebar & Grid */}
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <aside className="hidden lg:block w-68 flex-shrink-0 bg-white rounded-md p-5 border border-gray-200 h-fit sticky top-28 shadow-xs">
          {filterContent}
        </aside>

        <div className="flex-1 min-w-0 w-full">{children}</div>
      </div>

      {/* Mobile Slide-in Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="fixed inset-y-0 right-0 max-w-xs w-full bg-white text-neutral-900 p-6 flex flex-col justify-between shadow-2xl border-l border-gray-200 overflow-y-auto animate-in slide-in-from-right duration-250">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                <h3 className="text-base font-bold text-neutral-900">
                  Filter &amp; Refine
                </h3>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="p-1 text-neutral-500 hover:text-neutral-900 rounded-lg cursor-pointer"
                  aria-label="Close filters"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {filterContent}
            </div>

            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="mt-8 w-full py-3 bg-[#3b0305] hover:bg-[#52080b] text-white font-bold text-xs uppercase tracking-wider rounded transition-colors cursor-pointer"
            >
              View {totalCount} {totalCount === 1 ? "Result" : "Results"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
