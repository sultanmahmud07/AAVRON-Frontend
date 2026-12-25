"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Product, ProductSize } from "@/types/product";
import { formatPrice, calculateDiscountPercentage } from "@/lib/utils";
import { useCart } from "@/hooks/use-cart";
import { useWishlist } from "@/hooks/use-wishlist";
import * as fbq from "@/lib/fpixel";
import { gtmEcommerceEvent } from "@/lib/gtm";
import {
  Heart,
  ShoppingCart,
  Zap,
  Check,
  Truck,
  RotateCcw,
  Ruler,
  ChevronDown,
  Star,
  Maximize2,
  ZoomIn,
  ZoomOut,
  X,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  Award,
  Layers,
  PhoneCall,
} from "lucide-react";

interface ProductDetailViewProps {
  product: Product;
}

type TabType = "specs" | "size-guide" | "fabric-care" | "reviews" | "shipping";

export function ProductDetailView({ product }: ProductDetailViewProps) {
  const router = useRouter();
  const { addItem } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<ProductSize>(
    product.sizes[0] || "Standard"
  );
  const [selectedColor, setSelectedColor] = useState(
    product.colors[0]?.name || "Default"
  );
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>("specs");

  const [isHovered, setIsHovered] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const imageContainerRef = useRef<HTMLDivElement>(null);

  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxZoomLevel, setLightboxZoomLevel] = useState(1);

  const [openAccordions, setOpenAccordions] = useState({
    details: true,
    fabric: false,
    shipping: false,
  });

  const toggleAccordion = (key: keyof typeof openAccordions) => {
    setOpenAccordions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const inWishlist = isInWishlist(product.id);
  const discountPercent = calculateDiscountPercentage(
    product.price,
    product.compareAtPrice
  );

  const isBaggyProduct =
    product.categorySlug === "baggy-pants" ||
    product.category.toLowerCase().includes("pant") ||
    product.category.toLowerCase().includes("baggy") ||
    product.category.toLowerCase().includes("buggy");

  const isHoodieProduct =
    product.categorySlug === "hoodies" ||
    product.category.toLowerCase().includes("hoodie");

  const catText = `${product.categorySlug} ${product.category}`.toLowerCase();
  const isApparelCategory = [
    "t-shirt",
    "tee",
    "shirt",
    "hoodie",
    "pant",
    "baggy",
    "drop-shoulder",
    "acid-wash",
    "jacket",
    "polo",
    "panjabi",
    "kurta",
    "apparel",
    "clothing",
    "womenswear",
  ].some((k) => catText.includes(k));
  const isFootwearCategory = ["shoe", "sneaker", "footwear", "boot", "sandal", "loafer"].some(
    (k) => catText.includes(k)
  );
  const showSizeGuide = isApparelCategory || isFootwearCategory;
  const careLabel = isApparelCategory ? "Fabric & Care" : "Care & Usage";

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!imageContainerRef.current) return;
    const rect = imageContainerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomPos({ x, y });
  };

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!isLightboxOpen) return;
      if (e.key === "Escape") {
        setIsLightboxOpen(false);
        setLightboxZoomLevel(1);
      } else if (e.key === "ArrowRight") {
        setActiveImageIndex((prev) => (prev + 1) % product.images.length);
      } else if (e.key === "ArrowLeft") {
        setActiveImageIndex(
          (prev) => (prev - 1 + product.images.length) % product.images.length
        );
      }
    },
    [isLightboxOpen, product.images.length]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    if (product) {
      fbq.event("ViewContent", {
        content_name: product.name,
        content_category: product.category,
        content_ids: [product.id],
        content_type: "product",
        value: product.price,
        currency: "BDT",
      });
      gtmEcommerceEvent("view_item", {
        currency: "BDT",
        value: product.price,
        items: [
          {
            item_id: product.id,
            item_name: product.name,
            item_category: product.category,
            price: product.price,
          },
        ],
      });
    }
  }, [product]);

  const handleAddToCart = (openDrawer = true) => {
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        image: product.images[activeImageIndex] || product.images[0],
        size: selectedSize,
        color: selectedColor,
        quantity: quantity,
        maxStock: product.stock,
      },
      { openDrawer }
    );

    if (openDrawer) {
      setIsAdded(true);
      setTimeout(() => setIsAdded(false), 2000);
    }
  };

  const handleBuyNow = () => {
    handleAddToCart(false);
    router.push("/checkout");
  };

  const currentImage = product.images[activeImageIndex] || product.images[0];

  return (
    <div className="space-y-14 lg:space-y-20">
      {/* 1. TOP BUY BOX & IMAGE GALLERY */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Media Gallery */}
        <div className="lg:col-span-7 lg:sticky lg:top-32 space-y-4">
          <div className="flex flex-col-reverse sm:flex-row gap-3.5">
            {product.images.length > 1 && (
              <div className="flex sm:flex-col gap-2.5 overflow-x-auto sm:overflow-y-auto max-h-[560px] pb-2 sm:pb-0 flex-shrink-0">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    aria-label={`View image angle ${idx + 1}`}
                    className={`relative w-16 h-20 sm:w-20 sm:h-24 rounded-md overflow-hidden bg-neutral-100 border transition-all cursor-pointer flex-shrink-0 ${activeImageIndex === idx
                      ? "border-[#3b0305] ring-2 ring-[#3b0305]/30"
                      : "border-gray-200 opacity-75 hover:opacity-100 hover:border-gray-400"
                      }`}
                  >
                    <Image
                      src={img}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            <div
              ref={imageContainerRef}
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              onMouseMove={handleMouseMove}
              onClick={() => setIsLightboxOpen(true)}
              className="relative aspect-[4/5] sm:aspect-square lg:aspect-[4/5] w-full rounded-md overflow-hidden bg-[#f5f5f5] border border-gray-200 shadow-xs cursor-zoom-in group select-none flex-1"
            >
              <Image
                src={currentImage}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover object-center transition-transform duration-200 ease-out"
                style={{
                  transformOrigin: isHovered
                    ? `${zoomPos.x}% ${zoomPos.y}%`
                    : "center center",
                  transform: isHovered ? "scale(2.1)" : "scale(1)",
                }}
              />

              <div className="absolute top-3.5 left-3.5 flex flex-col gap-1.5 z-10 pointer-events-none">
                {product.isNew && (
                  <span className="bg-[#3b0305] text-white text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded shadow-xs">
                    NEW ARRIVAL
                  </span>
                )}
                {discountPercent && (
                  <span className="bg-[#e11d2e] text-white text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded shadow-xs">
                    SAVE {discountPercent}%
                  </span>
                )}
              </div>

              <div className="absolute top-3.5 right-3.5 flex items-center gap-2 z-10">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsLightboxOpen(true);
                  }}
                  aria-label="View Fullscreen"
                  className="p-2 rounded-full bg-white/90 hover:bg-[#3b0305] text-neutral-800 hover:text-white border border-gray-200 transition-colors shadow-xs cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleWishlist(product.id);
                  }}
                  aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
                  className={`p-2 rounded-full transition-colors shadow-xs cursor-pointer border ${inWishlist
                    ? "bg-[#3b0305] text-white border-[#3b0305]"
                    : "bg-white/90 text-neutral-800 hover:text-[#3b0305] border-gray-200"
                    }`}
                >
                  <Heart className={`w-4 h-4 ${inWishlist ? "fill-white" : ""}`} />
                </button>
              </div>

              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-black/70 text-[11px] font-medium text-white tracking-wider uppercase opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none flex items-center gap-1.5">
                <ZoomIn className="w-3.5 h-3.5" />
                <span>Hover to Zoom • Click for Fullscreen</span>
              </div>
            </div>
          </div>

          {/* Craft Highlights */}
          <div className="hidden lg:grid grid-cols-3 gap-3 pt-2">
            <div className="p-3.5 rounded-md bg-neutral-50 border border-gray-200 text-center space-y-1">
              <Award className="w-4 h-4 text-[#3b0305] mx-auto" />
              <p className="text-xs font-bold text-neutral-900">
                {isBaggyProduct
                  ? "Interlock Knit"
                  : isHoodieProduct
                    ? "350+ GSM"
                    : isApparelCategory
                      ? "220+ GSM"
                      : product.brandName || "Authentic Quality"}
              </p>
              <p className="text-[10px] text-neutral-500 uppercase tracking-wider">
                {isBaggyProduct
                  ? "Breathable Fabric"
                  : isHoodieProduct
                    ? "Cotton Fleece"
                    : isApparelCategory
                      ? "100% Soft Cotton"
                      : "Verified Genuine"}
              </p>
            </div>

            <div className="p-3.5 rounded-md bg-neutral-50 border border-gray-200 text-center space-y-1">
              <Layers className="w-4 h-4 text-[#3b0305] mx-auto" />
              <p className="text-xs font-bold text-neutral-900">
                {product.warrantyPeriod ? product.warrantyPeriod : "Export Quality"}
              </p>
              <p className="text-[10px] text-neutral-500 uppercase tracking-wider">
                {product.warrantyPeriod ? "Warranty Support" : "100% QC Checked"}
              </p>
            </div>

            <div className="p-3.5 rounded-md bg-neutral-50 border border-gray-200 text-center space-y-1">
              <Truck className="w-4 h-4 text-[#3b0305] mx-auto" />
              <p className="text-xs font-bold text-neutral-900">Nationwide</p>
              <p className="text-[10px] text-neutral-500 uppercase tracking-wider">
                Cash on Delivery
              </p>
            </div>
          </div>
        </div>

        {/* Right Product Buy Box */}
        <div className="lg:col-span-5 space-y-5">
          <div>
            <div className="flex items-center justify-between text-xs uppercase tracking-wider pb-1">
              <span className="text-[#3b0305] font-bold">{product.category}</span>
              <span
                className={`flex items-center gap-1.5 font-semibold ${product.stock > 0 ? "text-green-700" : "text-red-600"
                  }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${product.stock > 0 ? "bg-green-600" : "bg-red-600"
                    }`}
                />
                {product.stock > 0 ? "In Stock" : "Sold Out"}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 mt-1 leading-snug">
              {product.name}
            </h1>

            {product.subtitle && (
              <p className="text-xs sm:text-sm text-[#3b0305] font-medium mt-1">
                {product.subtitle}
              </p>
            )}

            <div className="flex items-center gap-2.5 mt-3 pt-3 border-t border-gray-200">
              <div className="flex items-center text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                ))}
              </div>
              <span className="text-xs font-bold text-neutral-900">
                {product.rating} / 5.0
              </span>
              <span className="text-xs text-neutral-500">
                ({product.reviewCount} Verified Reviews)
              </span>
            </div>

            <div className="mt-3.5 flex items-baseline gap-3">
              <span className="text-2xl sm:text-3xl font-extrabold text-neutral-900">
                {formatPrice(product.price)}
              </span>
              {product.compareAtPrice && (
                <span className="text-sm sm:text-base text-neutral-400 line-through">
                  {formatPrice(product.compareAtPrice)}
                </span>
              )}
              {discountPercent && (
                <span className="text-xs font-bold text-green-700 bg-green-50 border border-green-200 px-2 py-0.5 rounded">
                  Save {discountPercent}%
                </span>
              )}
            </div>
          </div>

          <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed whitespace-pre-line">
            {product.description}
          </p>

          {/* Color Swatch Selection */}
          {product.colors && product.colors.length > 0 && (
            <div className="space-y-2 pt-3 border-t border-gray-200">
              <div className="text-xs">
                <span className="text-neutral-500 font-semibold uppercase tracking-wider">
                  Color:{" "}
                  <span className="text-neutral-900 font-bold">{selectedColor}</span>
                </span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c.name)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded border text-xs font-medium transition-all cursor-pointer ${selectedColor === c.name
                      ? "bg-[#3b0305]/5 text-[#3b0305] border-[#3b0305] ring-1 ring-[#3b0305] font-semibold"
                      : "bg-white text-neutral-700 border-gray-300 hover:border-gray-500"
                      }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-gray-300"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span>{c.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Size / Option Selection */}
          {product.sizes && product.sizes.length > 0 && (
            <div className="space-y-2 pt-3 border-t border-gray-200">
              <div className="flex justify-between items-center text-xs">
                <span className="text-neutral-500 font-semibold uppercase tracking-wider">
                  {showSizeGuide ? "Select Size" : "Select Option"}:{" "}
                  <span className="text-neutral-900 font-bold">{selectedSize}</span>
                </span>
                {showSizeGuide && (
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    className="flex items-center gap-1 text-[#3b0305] hover:underline font-semibold cursor-pointer"
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    <span>Size Guide</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`py-2.5 px-2 rounded border text-xs font-bold transition-all cursor-pointer truncate ${selectedSize === size
                      ? "bg-[#3b0305] text-white border-[#3b0305]"
                      : "bg-white text-neutral-800 border-gray-300 hover:border-[#3b0305] hover:text-[#3b0305]"
                      }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Action Buttons */}
          <div className="space-y-2.5 pt-3 border-t border-gray-200">
            <div className="flex items-center gap-2.5">
              <div className="flex items-center border border-gray-300 rounded bg-white px-1.5 py-1.5">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                  className="w-8 h-8 flex items-center justify-center text-neutral-600 hover:text-[#3b0305] disabled:opacity-30 cursor-pointer text-base font-bold"
                >
                  -
                </button>
                <span className="w-8 text-center text-sm font-bold font-mono text-neutral-900">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  disabled={quantity >= product.stock}
                  aria-label="Increase quantity"
                  className="w-8 h-8 flex items-center justify-center text-neutral-600 hover:text-[#3b0305] disabled:opacity-30 cursor-pointer text-base font-bold"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleAddToCart(true)}
                disabled={product.stock <= 0}
                className="flex-1 py-3 px-4 bg-[#3b0305] hover:bg-[#52080b] text-white font-bold text-xs uppercase tracking-wider rounded transition-colors flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-40"
              >
                {isAdded ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Cart</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-4 h-4" />
                    <span>Add to Cart — {formatPrice(product.price * quantity)}</span>
                  </>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={handleBuyNow}
              disabled={product.stock <= 0}
              className="w-full py-3 px-5 bg-white hover:bg-neutral-900 text-neutral-900 hover:text-white border border-neutral-900 font-bold text-xs uppercase tracking-wider rounded transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
            >
              <Zap className="w-4 h-4 text-[#3b0305] group-hover:text-white" />
              <span>Buy Now (Cash on Delivery)</span>
            </button>
          </div>

          {/* Value Badges */}
          <div className="grid grid-cols-2 gap-2.5 text-xs text-neutral-700">
            <div className="flex items-center gap-2 p-2.5 rounded bg-neutral-50 border border-gray-200">
              <Truck className="w-4 h-4 text-[#3b0305] flex-shrink-0" />
              <span>Nationwide COD</span>
            </div>
            <div className="flex items-center gap-2 p-2.5 rounded bg-neutral-50 border border-gray-200">
              <RotateCcw className="w-4 h-4 text-[#3b0305] flex-shrink-0" />
              <span>{showSizeGuide ? "7-Day Size Exchange" : "7-Day Easy Return"}</span>
            </div>
          </div>

          {/* Phone Confirmation Box */}
          <div className="p-3.5 bg-[#3b0305]/5 border border-[#3b0305]/20 rounded-md flex items-start gap-3 text-xs">
            <PhoneCall className="w-4 h-4 text-[#3b0305] flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-neutral-900">
                Order Confirmation &amp; Color Choice
              </p>
              <p className="text-neutral-600 text-[11px] mt-0.5 leading-relaxed">
                After submitting your order, our representative will call you to
                confirm your order and preferred color.
              </p>
            </div>
          </div>

          {/* Quick Accordions */}
          <div className="space-y-2 pt-2 border-t border-gray-200">
            {product.details && product.details.length > 0 && (
              <div className="border border-gray-200 rounded-md overflow-hidden bg-white">
                <button
                  type="button"
                  onClick={() => toggleAccordion("details")}
                  className="w-full flex items-center justify-between p-3 text-xs font-bold uppercase tracking-wider text-neutral-900 cursor-pointer hover:bg-neutral-50"
                >
                  <span>Product Specifications</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${openAccordions.details ? "rotate-180 text-[#3b0305]" : ""
                      }`}
                  />
                </button>
                {openAccordions.details && (
                  <div className="p-3 pt-0 text-xs text-neutral-600 space-y-1 border-t border-gray-100">
                    <ul className="list-disc list-inside space-y-1 pt-2">
                      {product.details.map((detail, idx) => (
                        <li key={idx}>{detail}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {product.fabricCare && product.fabricCare.length > 0 && (
              <div className="border border-gray-200 rounded-md overflow-hidden bg-white">
                <button
                  type="button"
                  onClick={() => toggleAccordion("fabric")}
                  className="w-full flex items-center justify-between p-3 text-xs font-bold uppercase tracking-wider text-neutral-900 cursor-pointer hover:bg-neutral-50"
                >
                  <span>{careLabel}</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${openAccordions.fabric ? "rotate-180 text-[#3b0305]" : ""
                      }`}
                  />
                </button>
                {openAccordions.fabric && (
                  <div className="p-3 pt-0 text-xs text-neutral-600 space-y-1 border-t border-gray-100">
                    <ul className="list-disc list-inside space-y-1 pt-2">
                      {product.fabricCare.map((care, idx) => (
                        <li key={idx}>{care}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            <div className="border border-gray-200 rounded-md overflow-hidden bg-white">
              <button
                type="button"
                onClick={() => toggleAccordion("shipping")}
                className="w-full flex items-center justify-between p-3 text-xs font-bold uppercase tracking-wider text-neutral-900 cursor-pointer hover:bg-neutral-50"
              >
                <span>Shipping &amp; Returns</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${openAccordions.shipping ? "rotate-180 text-[#3b0305]" : ""
                    }`}
                />
              </button>
              {openAccordions.shipping && (
                <div className="p-3 pt-2 text-xs text-neutral-600 space-y-1.5 border-t border-gray-100">
                  <p>
                    <strong className="text-neutral-900">Inside Dhaka:</strong> ৳80
                    within 24 – 48 Hours.
                  </p>
                  <p>
                    <strong className="text-neutral-900">Outside Dhaka:</strong> ৳150
                    within 3 – 5 business days across Bangladesh.
                  </p>
                  <p className="text-[#3b0305] font-semibold">
                    Free delivery on all orders over ৳3,000.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 2. BOTTOM PRODUCT TABS */}
      <div className="border-t border-gray-200 pt-10 space-y-6">
        <div className="w-full overflow-x-auto no-scrollbar pb-1">
          <div className="flex items-center gap-1.5 p-1 bg-neutral-100 border border-gray-200 rounded-md max-w-fit mx-auto">
            <button
              type="button"
              onClick={() => setActiveTab("specs")}
              className={`px-3 sm:px-5 py-2 rounded text-xs font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${activeTab === "specs"
                ? "bg-[#3b0305] text-white shadow-xs"
                : "text-neutral-600 hover:text-neutral-900"
                }`}
            >
              Specifications
            </button>
            {showSizeGuide && (
              <button
                type="button"
                onClick={() => setActiveTab("size-guide")}
                className={`px-3 sm:px-5 py-2 rounded text-xs font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${activeTab === "size-guide"
                  ? "bg-[#3b0305] text-white shadow-xs"
                  : "text-neutral-600 hover:text-neutral-900"
                  }`}
              >
                Size Chart
              </button>
            )}
            {product.fabricCare && product.fabricCare.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab("fabric-care")}
                className={`px-3 sm:px-5 py-2 rounded text-xs font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${activeTab === "fabric-care"
                  ? "bg-[#3b0305] text-white shadow-xs"
                  : "text-neutral-600 hover:text-neutral-900"
                  }`}
              >
                {careLabel}
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveTab("reviews")}
              className={`px-3 sm:px-5 py-2 rounded text-xs font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${activeTab === "reviews"
                ? "bg-[#3b0305] text-white shadow-xs"
                : "text-neutral-600 hover:text-neutral-900"
                }`}
            >
              Reviews ({product.reviewCount})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("shipping")}
              className={`px-3 sm:px-5 py-2 rounded text-xs font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${activeTab === "shipping"
                ? "bg-[#3b0305] text-white shadow-xs"
                : "text-neutral-600 hover:text-neutral-900"
                }`}
            >
              Shipping
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg p-5 sm:p-8 border border-gray-200 shadow-xs">
          {activeTab === "specs" && (
            <div className="space-y-6 animate-fade-in">
              <div className="max-w-2xl space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-widest text-[#3b0305]">
                  Quality Architecture
                </p>
                <h3 className="text-xl sm:text-2xl font-bold text-neutral-900">
                  Crafted for Durability &amp; Comfort
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {product.details.map((detail, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-md bg-neutral-50 border border-gray-200 space-y-1.5"
                  >
                    <div className="flex items-center gap-2 text-[#3b0305]">
                      <Check className="w-3.5 h-3.5 flex-shrink-0" />
                      <span className="font-mono text-xs font-bold">
                        Feature 0{idx + 1}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-700 leading-relaxed">{detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "size-guide" && (
            <div className="space-y-6 animate-fade-in">
              <div className="max-w-2xl space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-widest text-[#3b0305]">
                  Fit &amp; Measurements
                </p>
                <h3 className="text-xl sm:text-2xl font-bold text-neutral-900">
                  {isBaggyProduct
                    ? "ARVYNO Premium Baggy Pant Size Chart"
                    : "Drop Shoulder & Tops Size Chart"}
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600">
                  All measurements are in inches.
                </p>
              </div>

              <div className="overflow-x-auto border border-gray-200 rounded-md">
                {isBaggyProduct ? (
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[#3b0305] text-white uppercase tracking-wider font-semibold">
                      <tr>
                        <th className="p-3">Size</th>
                        <th className="p-3">Length (Inch)</th>
                        <th className="p-3">Waist Range (Inch)</th>
                        <th className="p-3">Thigh / Hip (Inch)</th>
                        <th className="p-3">Fit Recommendation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 text-neutral-700">
                      <tr className="hover:bg-neutral-50">
                        <td className="p-3 font-bold text-neutral-900">M (Medium)</td>
                        <td className="p-3 font-mono">38</td>
                        <td className="p-3 font-mono">28 – 30</td>
                        <td className="p-3 font-mono">26&quot;</td>
                        <td className="p-3 text-[#3b0305] font-medium">Comfortable Relaxed Fit</td>
                      </tr>
                      <tr className="hover:bg-neutral-50">
                        <td className="p-3 font-bold text-neutral-900">L (Large)</td>
                        <td className="p-3 font-mono">39</td>
                        <td className="p-3 font-mono">31 – 32</td>
                        <td className="p-3 font-mono">27&quot;</td>
                        <td className="p-3 text-[#3b0305] font-medium">Trendy Streetwear Fit</td>
                      </tr>
                      <tr className="hover:bg-neutral-50">
                        <td className="p-3 font-bold text-neutral-900">XL (Extra Large)</td>
                        <td className="p-3 font-mono">40</td>
                        <td className="p-3 font-mono">33 – 34</td>
                        <td className="p-3 font-mono">28&quot;</td>
                        <td className="p-3 text-[#3b0305] font-medium">Relaxed Wide-Leg Fit</td>
                      </tr>
                      <tr className="hover:bg-neutral-50">
                        <td className="p-3 font-bold text-neutral-900">2XL / XXL</td>
                        <td className="p-3 font-mono">41</td>
                        <td className="p-3 font-mono">35 – 36</td>
                        <td className="p-3 font-mono">29&quot;</td>
                        <td className="p-3 text-[#3b0305] font-medium">Generous Baggy Silhouette</td>
                      </tr>
                    </tbody>
                  </table>
                ) : (
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[#3b0305] text-white uppercase tracking-wider font-semibold">
                      <tr>
                        <th className="p-3">Size</th>
                        <th className="p-3">Length (Inch)</th>
                        <th className="p-3">Chest (Inch)</th>
                        <th className="p-3">Sleeve (Inch)</th>
                        <th className="p-3">Fit Recommendation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 text-neutral-700">
                      <tr className="hover:bg-neutral-50">
                        <td className="p-3 font-bold text-neutral-900">M (Medium)</td>
                        <td className="p-3 font-mono">27</td>
                        <td className="p-3 font-mono">42</td>
                        <td className="p-3 font-mono">8.04&quot;</td>
                        <td className="p-3 text-[#3b0305] font-medium">Standard / Relaxed Fit</td>
                      </tr>
                      <tr className="hover:bg-neutral-50">
                        <td className="p-3 font-bold text-neutral-900">L (Large)</td>
                        <td className="p-3 font-mono">28</td>
                        <td className="p-3 font-mono">44</td>
                        <td className="p-3 font-mono">9.00&quot;</td>
                        <td className="p-3 text-[#3b0305] font-medium">Relaxed Streetwear</td>
                      </tr>
                      <tr className="hover:bg-neutral-50">
                        <td className="p-3 font-bold text-neutral-900">XL (Extra Large)</td>
                        <td className="p-3 font-mono">29</td>
                        <td className="p-3 font-mono">46</td>
                        <td className="p-3 font-mono">9.04&quot;</td>
                        <td className="p-3 text-[#3b0305] font-medium">Drop Shoulder Silhouette</td>
                      </tr>
                      <tr className="hover:bg-neutral-50">
                        <td className="p-3 font-bold text-neutral-900">2XL / XXL</td>
                        <td className="p-3 font-mono">30</td>
                        <td className="p-3 font-mono">48</td>
                        <td className="p-3 font-mono">9.04&quot;</td>
                        <td className="p-3 text-[#3b0305] font-medium">Generous Oversized Fit</td>
                      </tr>
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {activeTab === "fabric-care" && (
            <div className="space-y-6 animate-fade-in">
              <div className="max-w-2xl space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-widest text-[#3b0305]">
                  {careLabel}
                </p>
                <h3 className="text-xl sm:text-2xl font-bold text-neutral-900">
                  Product Care &amp; Usage Guidelines
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {product.fabricCare.map((care, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-md bg-neutral-50 border border-gray-200 flex items-start gap-3"
                  >
                    <div className="p-2 rounded bg-[#3b0305]/10 text-[#3b0305] flex-shrink-0">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <p className="text-xs text-neutral-700 leading-relaxed pt-1">{care}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "reviews" && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-gray-200">
                <div>
                  <h3 className="text-3xl font-bold text-neutral-900">
                    {product.rating}{" "}
                    <span className="text-neutral-500 text-lg font-normal">/ 5.0</span>
                  </h3>
                  <p className="text-xs text-neutral-500 mt-1">
                    Based on {product.reviewCount} verified customer purchases
                  </p>
                </div>

                <div className="flex items-center gap-1 text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-amber-500 text-amber-500" />
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div className="p-5 rounded-md bg-neutral-50 border border-gray-200 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-neutral-900">Tanvir A.</span>
                      <span className="text-[10px] text-green-700 bg-green-50 border border-green-200 px-2 py-0.5 rounded flex items-center gap-1 font-medium">
                        <Check className="w-3 h-3" /> Verified Buyer
                      </span>
                    </div>
                    <span className="text-neutral-400">3 days ago</span>
                  </div>
                  <div className="flex text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    ))}
                  </div>
                  <p className="text-xs text-neutral-700 leading-relaxed">
                    &ldquo;The fabric thickness and stitching quality on this piece are
                    impressive. Holds shape nicely and delivered quickly via COD.&rdquo;
                  </p>
                </div>

                <div className="p-5 rounded-md bg-neutral-50 border border-gray-200 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-neutral-900">Sabbir H.</span>
                      <span className="text-[10px] text-green-700 bg-green-50 border border-green-200 px-2 py-0.5 rounded flex items-center gap-1 font-medium">
                        <Check className="w-3 h-3" /> Verified Buyer
                      </span>
                    </div>
                    <span className="text-neutral-400">1 week ago</span>
                  </div>
                  <div className="flex text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    ))}
                  </div>
                  <p className="text-xs text-neutral-700 leading-relaxed">
                    &ldquo;Clean fit and true to the size chart. Fast delivery in
                    Dhaka.&rdquo;
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === "shipping" && (
            <div className="space-y-6 animate-fade-in">
              <div className="max-w-2xl space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-widest text-[#3b0305]">
                  Nationwide Dispatch
                </p>
                <h3 className="text-xl sm:text-2xl font-bold text-neutral-900">
                  Delivery Timelines &amp; Exchange Policy
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-md bg-neutral-50 border border-gray-200 space-y-2">
                  <Truck className="w-5 h-5 text-[#3b0305]" />
                  <h4 className="text-sm font-bold text-neutral-900">Inside Dhaka</h4>
                  <p className="text-xs text-neutral-600">
                    ৳80 Express Delivery within 24 to 48 hours.
                  </p>
                </div>

                <div className="p-5 rounded-md bg-neutral-50 border border-gray-200 space-y-2">
                  <ShieldCheck className="w-5 h-5 text-[#3b0305]" />
                  <h4 className="text-sm font-bold text-neutral-900">Outside Dhaka</h4>
                  <p className="text-xs text-neutral-600">
                    ৳150 Delivery across all 64 districts within 3 to 5 days.
                  </p>
                </div>

                <div className="p-5 rounded-md bg-neutral-50 border border-gray-200 space-y-2">
                  <RotateCcw className="w-5 h-5 text-[#3b0305]" />
                  <h4 className="text-sm font-bold text-neutral-900">
                    7-Day Size Exchange
                  </h4>
                  <p className="text-xs text-neutral-600">
                    Hassle-free size replacement if it doesn&apos;t fit as expected.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 3. FULLSCREEN LIGHTBOX MODAL */}
      {isLightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex flex-col justify-between p-4 sm:p-6 select-none animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex items-center justify-between z-20">
            <div className="text-xs font-mono text-white/90 tracking-wider">
              {product.name} • Image {activeImageIndex + 1} of {product.images.length}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLightboxZoomLevel((prev) => Math.min(3, prev + 0.5))}
                aria-label="Zoom in"
                className="p-2 rounded-full bg-white/10 hover:bg-[#3b0305] text-white transition-colors cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setLightboxZoomLevel((prev) => Math.max(1, prev - 0.5))}
                aria-label="Zoom out"
                className="p-2 rounded-full bg-white/10 hover:bg-[#3b0305] text-white transition-colors cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsLightboxOpen(false);
                  setLightboxZoomLevel(1);
                }}
                aria-label="Close Lightbox"
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer ml-2"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="relative flex-1 flex items-center justify-center my-4 overflow-hidden">
            <button
              type="button"
              onClick={() =>
                setActiveImageIndex(
                  (prev) => (prev - 1 + product.images.length) % product.images.length
                )
              }
              aria-label="Previous image"
              className="absolute left-2 sm:left-6 z-20 p-3 rounded-full bg-black/60 hover:bg-[#3b0305] text-white border border-white/20 transition-all cursor-pointer shadow-2xl"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <div className="relative w-full h-full max-w-4xl max-h-[75vh] flex items-center justify-center">
              <Image
                src={currentImage}
                alt={product.name}
                fill
                sizes="100vw"
                className="object-contain transition-transform duration-300 ease-out"
                style={{ transform: `scale(${lightboxZoomLevel})` }}
              />
            </div>

            <button
              type="button"
              onClick={() =>
                setActiveImageIndex((prev) => (prev + 1) % product.images.length)
              }
              aria-label="Next image"
              className="absolute right-2 sm:right-6 z-20 p-3 rounded-full bg-black/60 hover:bg-[#3b0305] text-white border border-white/20 transition-all cursor-pointer shadow-2xl"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          <div className="flex items-center justify-center gap-3 overflow-x-auto py-2 z-20">
            {product.images.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setActiveImageIndex(idx);
                  setLightboxZoomLevel(1);
                }}
                className={`relative w-14 h-18 rounded overflow-hidden border transition-all cursor-pointer ${activeImageIndex === idx
                  ? "border-white ring-2 ring-white scale-105"
                  : "border-white/25 opacity-60 hover:opacity-100"
                  }`}
              >
                <Image
                  src={img}
                  alt={`Thumbnail ${idx + 1}`}
                  fill
                  sizes="60px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 4. SIZE GUIDE MODAL */}
      {sizeGuideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="relative w-full max-w-xl bg-white text-neutral-900 rounded-lg p-5 sm:p-7 space-y-5 shadow-2xl border border-gray-200 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3.5 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <Ruler className="w-5 h-5 text-[#3b0305]" />
                <h3 className="text-lg font-bold text-neutral-900">
                  {isBaggyProduct
                    ? "Baggy Pant Size Chart"
                    : "Drop Shoulder T-Shirt Size Chart"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Close size guide"
                className="text-neutral-500 hover:text-neutral-900 cursor-pointer p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-x-auto border border-gray-200 rounded-md">
              {isBaggyProduct ? (
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#3b0305] text-white uppercase tracking-wider font-semibold">
                    <tr>
                      <th className="p-3">Size</th>
                      <th className="p-3">Length</th>
                      <th className="p-3">Waist</th>
                      <th className="p-3">Thigh</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 text-neutral-700">
                    <tr>
                      <td className="p-3 font-bold text-neutral-900">M</td>
                      <td className="p-3 font-mono">38&quot;</td>
                      <td className="p-3 font-mono">28 – 30&quot;</td>
                      <td className="p-3 font-mono">26&quot;</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-neutral-900">L</td>
                      <td className="p-3 font-mono">39&quot;</td>
                      <td className="p-3 font-mono">31 – 32&quot;</td>
                      <td className="p-3 font-mono">27&quot;</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-neutral-900">XL</td>
                      <td className="p-3 font-mono">40&quot;</td>
                      <td className="p-3 font-mono">33 – 34&quot;</td>
                      <td className="p-3 font-mono">28&quot;</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-neutral-900">2XL</td>
                      <td className="p-3 font-mono">41&quot;</td>
                      <td className="p-3 font-mono">35 – 36&quot;</td>
                      <td className="p-3 font-mono">29&quot;</td>
                    </tr>
                  </tbody>
                </table>
              ) : (
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#3b0305] text-white uppercase tracking-wider font-semibold">
                    <tr>
                      <th className="p-3">Size</th>
                      <th className="p-3">Length (Inch)</th>
                      <th className="p-3">Chest (Inch)</th>
                      <th className="p-3">Sleeve (Inch)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 text-neutral-700">
                    <tr>
                      <td className="p-3 font-bold text-neutral-900">M</td>
                      <td className="p-3 font-mono">27</td>
                      <td className="p-3 font-mono">42</td>
                      <td className="p-3 font-mono">8.04&quot;</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-neutral-900">L</td>
                      <td className="p-3 font-mono">28</td>
                      <td className="p-3 font-mono">44</td>
                      <td className="p-3 font-mono">9.00&quot;</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-neutral-900">XL</td>
                      <td className="p-3 font-mono">29</td>
                      <td className="p-3 font-mono">46</td>
                      <td className="p-3 font-mono">9.04&quot;</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-neutral-900">2XL</td>
                      <td className="p-3 font-mono">30</td>
                      <td className="p-3 font-mono">48</td>
                      <td className="p-3 font-mono">9.04&quot;</td>
                    </tr>
                  </tbody>
                </table>
              )}
            </div>

            <button
              type="button"
              onClick={() => setSizeGuideOpen(false)}
              className="w-full py-2.5 bg-[#3b0305] hover:bg-[#52080b] text-white font-bold text-xs uppercase tracking-wider rounded transition-colors cursor-pointer"
            >
              Close Size Guide
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
