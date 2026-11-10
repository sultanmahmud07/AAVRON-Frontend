"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useSearch } from "@/hooks/use-search";
import { PRODUCTS } from "@/data/products";
import { formatPrice } from "@/lib/utils";
import { Search, X, ArrowRight, TrendingUp } from "lucide-react";

const POPULAR_TAGS = [
  "Baggy Pants",
  "Drop Shoulder",
  "Hoodies",
  "Acid Wash",
  "Interlock",
  "Oversized",
  "220+ GSM",
];

export function SearchOverlay() {
  const { isSearchOpen, openSearch, closeSearch } = useSearch();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (isSearchOpen) {
          closeSearch();
        } else {
          openSearch();
        }
      } else if (e.key === "Escape" && isSearchOpen) {
        closeSearch();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSearchOpen, openSearch, closeSearch]);

  useEffect(() => {
    if (isSearchOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 100);
      document.body.style.overflow = "hidden";
      return () => {
        clearTimeout(timer);
        document.body.style.overflow = "";
      };
    } else {
      document.body.style.overflow = "";
    }
  }, [isSearchOpen]);

  const results = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return [];
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)) ||
        p.description.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [query]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      closeSearch();
      setQuery("");
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const handleClose = () => {
    setQuery("");
    closeSearch();
  };

  if (!isSearchOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity duration-300"
        onClick={handleClose}
        aria-hidden="true"
      />

      <div className="relative min-h-screen px-4 pt-12 pb-20 flex flex-col items-center">
        <div className="relative w-full max-w-2xl bg-white text-neutral-900 rounded-xl p-6 sm:p-8 shadow-2xl border border-gray-200 animate-in fade-in zoom-in-95 duration-200">
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close search"
            className="absolute right-4 top-4 p-2 text-neutral-400 hover:text-neutral-900 rounded-full hover:bg-neutral-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <form onSubmit={handleSearchSubmit} className="relative mt-2">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#3b0305]" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search baggy pants, drop shoulder tees, hoodies, acid wash..."
              className="w-full bg-neutral-50 border border-gray-300 rounded-full pl-12 pr-12 py-3 text-sm sm:text-base text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-[#3b0305] transition-all"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-neutral-400 hover:text-neutral-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </form>

          <div className="mt-4 flex items-center flex-wrap gap-2">
            <span className="text-[11px] text-neutral-500 uppercase tracking-wider flex items-center gap-1 mr-1 font-semibold">
              <TrendingUp className="w-3 h-3 text-[#3b0305]" /> Popular:
            </span>
            {POPULAR_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setQuery(tag)}
                className="px-2.5 py-1 text-xs text-neutral-700 hover:text-white bg-neutral-100 hover:bg-[#3b0305] border border-gray-200 rounded-full transition-colors cursor-pointer"
              >
                {tag}
              </button>
            ))}
          </div>

          {query.trim() && (
            <div className="mt-6 border-t border-gray-200 pt-4">
              <p className="text-xs uppercase tracking-widest text-neutral-500 font-semibold mb-3">
                {results.length > 0
                  ? `Search Results (${results.length})`
                  : "No products found"}
              </p>

              {results.length > 0 ? (
                <div className="space-y-2">
                  {results.map((product) => (
                    <Link
                      key={product.id}
                      href={`/products/${product.slug}`}
                      onClick={handleClose}
                      className="flex items-center gap-4 p-2.5 rounded-lg bg-neutral-50 hover:bg-neutral-100 border border-gray-100 hover:border-[#3b0305]/30 transition-all group"
                    >
                      <div className="relative w-12 h-14 rounded bg-white overflow-hidden flex-shrink-0 border border-gray-200">
                        <Image
                          src={product.images[0]}
                          alt={product.name}
                          fill
                          sizes="48px"
                          className="object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-neutral-900 group-hover:text-[#3b0305] transition-colors truncate">
                          {product.name}
                        </p>
                        <p className="text-[11px] text-neutral-500 truncate">
                          {product.category} • {product.shortDescription}
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-xs font-bold text-[#3b0305]">
                          {formatPrice(product.price)}
                        </p>
                      </div>
                    </Link>
                  ))}

                  <button
                    type="button"
                    onClick={handleSearchSubmit}
                    className="w-full mt-3 py-2.5 text-xs text-[#3b0305] hover:underline font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>View all results for &ldquo;{query}&rdquo;</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="py-8 text-center space-y-2">
                  <p className="text-sm text-neutral-700">
                    No matching pieces found for &ldquo;{query}&rdquo;.
                  </p>
                  <p className="text-xs text-neutral-500">
                    Try searching for &ldquo;hoodie&rdquo;, &ldquo;baggy&rdquo;, or &ldquo;drop shoulder&rdquo;.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
