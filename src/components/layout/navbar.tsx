"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { BRAND, NAV_LINKS } from "@/lib/constants";
import type { StorefrontCmsConfig } from "@/lib/services/cms-service";
import { searchCatalogProducts } from "@/lib/services/product-service";
import type { Category } from "@/types/category";
import type { Product } from "@/types/product";
import { formatPrice } from "@/lib/utils";
import { useCart } from "@/hooks/use-cart";
import { useWishlist } from "@/hooks/use-wishlist";
import { BrandLogo } from "@/components/common/brand-logo";
import {
  Search,
  Heart,
  ShoppingCart,
  Phone,
  Menu,
  X,
  ChevronRight,
  ChevronDown,
  ArrowRight,
} from "lucide-react";

export function Navbar({
  cms,
  categories = [],
}: {
  cms?: StorefrontCmsConfig;
  categories?: Category[];
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { summary, toggleCart, isLoaded: isCartLoaded } = useCart();
  const { wishlist, isLoaded: isWishlistLoaded } = useWishlist();

  const navLinks = useMemo(() => {
    if (cms?.navbar?.items && cms.navbar.items.length > 0) {
      return [...cms.navbar.items]
        .filter((i) => i.isVisible !== false)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        .map((i) => ({ name: i.label, href: i.href }));
    }
    return NAV_LINKS;
  }, [cms]);

  const featuredCats = useMemo(() => {
    if (
      cms?.featuredCategories?.items &&
      cms.featuredCategories.items.length > 0 &&
      !cms.featuredCategories.showAllActiveCategories
    ) {
      return [...cms.featuredCategories.items]
        .filter((c) => c.isVisible !== false)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        .slice(0, 4);
    }
    return categories.slice(0, 4);
  }, [cms, categories]);

  const phoneDisplay = cms?.navbar?.phone || BRAND.contact.phoneDisplay;
  const customLogo = cms?.navbar?.logo;
  const brandTitle = cms?.navbar?.brandName || BRAND.name;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [langLabel, setLangLabel] = useState<"EN" | "BN">("EN");
  const [quickResults, setQuickResults] = useState<Product[]>([]);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const cartCount = isCartLoaded ? summary.itemCount : 0;
  const wishlistCount = isWishlistLoaded ? wishlist.length : 0;

  // Live debounced header search against database catalog
  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) return;

    const controller = new AbortController();
    const timer = setTimeout(() => {
      searchCatalogProducts(q, 5, controller.signal).then((items) => {
        if (!controller.signal.aborted) {
          setQuickResults(items);
        }
      });
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery]);

  const visibleQuickResults = searchQuery.trim() ? quickResults : [];

  // Close instant search dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    setSearchFocused(false);
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <>
      {/* Two-Tier Deep Maroon Header matching Reference Theme */}
      <header className="sticky top-0 z-40 w-full bg-[#3b0305] text-white shadow-md print:hidden">
        {/* Tier 1: Brand Wordmark + Pill Search + Call Us + Utility Icons */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 md:py-1 py-3.5">
          <div className="flex items-center justify-between gap-3 sm:gap-5">
            {/* Left: Mobile Menu Trigger + Brand Wordmark */}
            <div className="flex items-center gap-2.5 flex-shrink-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-1.5 -ml-1.5 text-white hover:bg-white/10 rounded transition-colors cursor-pointer"
              >
                <Menu className="w-6 h-6" />
              </button>

              <Link
                href="/"
                className="inline-flex items-center focus:outline-none hover:opacity-90 transition-opacity"
                aria-label={`${brandTitle} Home`}
              >
                {customLogo ? (
                  <Image
                    src={customLogo}
                    alt={brandTitle}
                    width={140}
                    height={38}
                    className="h-9 md:h-14 w-auto object-contain"
                  />
                ) : (
                  <BrandLogo size="md" />
                )}
              </Link>
            </div>

            {/* Center: White Rounded Pill Search Bar (Desktop/Tablet) */}
            <div
              ref={searchContainerRef}
              className="hidden md:block flex-1 max-w-md lg:max-w-lg relative"
            >
              <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchFocused(true);
                  }}
                  placeholder="Search"
                  aria-label="Search products"
                  className="w-full h-10 rounded-full bg-white text-neutral-900 placeholder-neutral-400 pl-5 pr-11 text-sm focus:outline-none focus:ring-2 focus:ring-white/40 shadow-sm"
                />
                <button
                  type="submit"
                  aria-label="Submit search"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-neutral-700 hover:text-[#3b0305] hover:bg-neutral-100 transition-colors cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                </button>
              </form>

              {/* Live Instant Results Popover */}
              {searchFocused && searchQuery.trim().length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-2 bg-white text-neutral-900 rounded-xl border border-gray-200 shadow-2xl overflow-hidden z-50">
                  {visibleQuickResults.length > 0 ? (
                    <div className="divide-y divide-gray-100">
                      {visibleQuickResults.map((product) => (
                        <Link
                          key={product.id}
                          href={`/products/${product.slug}`}
                          onClick={() => {
                            setSearchFocused(false);
                            setSearchQuery("");
                          }}
                          className="flex items-center gap-3 px-4 py-2.5 hover:bg-neutral-50 transition-colors"
                        >
                          <div className="relative w-10 h-12 rounded bg-neutral-100 overflow-hidden flex-shrink-0 border border-gray-200">
                            <Image
                              src={product.images[0]}
                              alt={product.name}
                              fill
                              sizes="40px"
                              className="object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-neutral-900 truncate">
                              {product.name}
                            </p>
                            <p className="text-[11px] text-neutral-500 truncate">
                              {product.category}
                            </p>
                          </div>
                          <span className="text-xs font-bold text-[#3b0305]">
                            {formatPrice(product.price)}
                          </span>
                        </Link>
                      ))}
                      <button
                        type="button"
                        onClick={handleSearchSubmit}
                        className="w-full py-2.5 px-4 text-xs font-semibold text-[#3b0305] hover:bg-neutral-50 flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <span>View all results for &ldquo;{searchQuery}&rdquo;</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="px-4 py-5 text-center text-xs text-neutral-500">
                      No products found matching &ldquo;{searchQuery}&rdquo;
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right: Call Us Now + Wishlist + Cart + Region/Language */}
            <div className="flex items-center gap-3 sm:gap-5 flex-shrink-0">
              {/* Call Us Now (Exact match to reference layout) */}
              <a
                href={`tel:${BRAND.contact.phoneRaw}`}
                className="hidden lg:flex items-center gap-2 text-white hover:text-white/85 transition-colors"
              >
                <Phone className="w-4 h-4 text-white flex-shrink-0" />
                <div className="flex flex-col leading-tight">
                  <span className="text-[11px] text-white/80 font-normal">
                    Call Us Now
                  </span>
                  <span className="text-xs font-semibold tracking-wide">
                    {phoneDisplay}
                  </span>
                </div>
              </a>

              {/* Wishlist */}
              <Link
                href="/wishlist"
                aria-label={`Wishlist with ${wishlistCount} items`}
                className="relative p-1.5 text-white hover:text-white/80 transition-colors"
              >
                <Heart className="w-5 h-5" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 -right-1.5 flex items-center justify-center min-w-[17px] h-[17px] text-[10px] font-bold bg-white text-[#3b0305] rounded-full px-1 shadow-sm">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              {/* Cart Drawer Trigger */}
              <button
                type="button"
                onClick={toggleCart}
                aria-label={`Shopping cart with ${cartCount} items`}
                className="relative p-1.5 text-white hover:text-white/80 transition-colors cursor-pointer"
              >
                <ShoppingCart className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1.5 flex items-center justify-center min-w-[17px] h-[17px] text-[10px] font-bold bg-[#e11d2e] text-white rounded-full px-1 shadow-sm">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* Language / Country indicator matching reference right-most item */}
              <button
                type="button"
                onClick={() => setLangLabel((prev) => (prev === "EN" ? "BN" : "EN"))}
                title="Store Language / Currency (BDT)"
                className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-white/95 hover:text-white transition-colors cursor-pointer pl-1"
              >
                <span className="w-4 h-4 rounded-full bg-[#006a4e] border border-white/40 flex items-center justify-center overflow-hidden flex-shrink-0">
                  <span className="w-2 h-2 rounded-full bg-[#f42a41]" />
                </span>
                <span>{langLabel}</span>
                <ChevronDown className="w-3 h-3 text-white/75" />
              </button>
            </div>
          </div>

          {/* Mobile Search Bar Row inside Maroon Header */}
          <form
            onSubmit={handleSearchSubmit}
            className="mt-2.5 md:hidden relative flex items-center"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              aria-label="Search products"
              className="w-full h-9 rounded-full bg-white text-neutral-900 placeholder-neutral-400 pl-4 pr-10 text-xs focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Submit search"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center text-neutral-700"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

        {/* Hairline Divider inside Maroon Header */}
        <div className="hidden lg:block border-t border-white/15 bg-[#330204]">
          <nav
            aria-label="Category Navigation"
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-center gap-x-5 xl:gap-x-7 gap-y-2 py-2.5"
          >
            {navLinks.map((link) => {
              const isActive =
                link.href === "/" || link.href === "/categories"
                  ? pathname === link.href
                  : pathname === link.href ||
                    (link.href !== "/products" &&
                      !link.href.includes("?") &&
                      pathname.startsWith(`${link.href}/`));

              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`text-[11px] xl:text-xs uppercase tracking-wider whitespace-nowrap transition-colors pb-0.5 border-b-2 ${isActive
                    ? "text-white font-bold border-white"
                    : "text-white/85 hover:text-white font-medium border-transparent hover:border-white/40"
                    }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Mobile Navigation Drawer (Clean Light Drawer with Maroon Brand Bar) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          <div className="fixed inset-y-0 left-0 max-w-xs w-full bg-white text-neutral-900 flex flex-col justify-between shadow-2xl animate-in slide-in-from-left duration-250 overflow-y-auto">
            <div>
              {/* Maroon Top Header inside Drawer */}
              <div className="bg-[#3b0305] text-white px-5 py-4 flex items-center justify-between">
                <BrandLogo size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-1.5 text-white/80 hover:text-white rounded-full hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Quick Navigation Links */}
              <nav className="p-4 space-y-1">
                {navLinks.map((link) => {
                  const isActive = pathname === link.href;
                  return (
                    <Link
                      key={link.name}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-md text-xs font-semibold uppercase tracking-wider transition-colors ${isActive
                        ? "bg-[#3b0305] text-white"
                        : "text-neutral-700 hover:bg-neutral-100 hover:text-[#3b0305]"
                        }`}
                    >
                      <span>{link.name}</span>
                      <ChevronRight className="w-4 h-4 opacity-60" />
                    </Link>
                  );
                })}
              </nav>

              {/* Featured Category Thumbnails */}
              <div className="px-4 pt-2 pb-4 border-t border-gray-100 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 px-1 pt-2">
                  Shop By Category
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {featuredCats.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/categories/${cat.slug}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-2 p-2 rounded-md border border-gray-200 hover:border-[#3b0305] transition-colors bg-neutral-50"
                    >
                      <div className="relative w-9 h-9 rounded overflow-hidden flex-shrink-0 bg-white">
                        <Image
                          src={cat.image || "/images/banners/banner-1.png"}
                          alt={cat.name}
                          fill
                          sizes="36px"
                          className="object-cover"
                        />
                      </div>
                      <span className="text-[11px] font-semibold text-neutral-800 line-clamp-2 leading-tight">
                        {cat.name}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Contact & Shop CTA */}
            <div className="p-4 border-t border-gray-200 bg-neutral-50 space-y-3">
              <Link
                href="/products"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-3 rounded-md bg-[#3b0305] hover:bg-[#52080b] text-white font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-colors"
              >
                <span>Shop All Products</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <div className="text-center text-xs text-neutral-600 space-y-0.5">
                <p className="font-semibold text-neutral-900">
                  Call Us: {BRAND.contact.phoneDisplay}
                </p>
                <p className="text-[11px] text-[#3b0305] font-medium">
                  Cash on Delivery Nationwide
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
