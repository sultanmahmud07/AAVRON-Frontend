"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Product, ProductSize } from "@/types/product";
import { formatPrice, calculateDiscountPercentage } from "@/lib/utils";
import { useCart } from "@/hooks/use-cart";
import { useWishlist } from "@/hooks/use-wishlist";
import { Heart, ShoppingCart, Check, ArrowRight } from "lucide-react";

interface ProductCardProps {
  product: Product;
  priorityImage?: boolean;
}

export function ProductCard({ product, priorityImage = false }: ProductCardProps) {
  const router = useRouter();
  const { addItem } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [selectedColor, setSelectedColor] = useState(
    product.colors[0]?.name || "Default"
  );
  const [selectedSize] = useState<ProductSize>(product.sizes[0] || "Standard");
  const [isAdded, setIsAdded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const discountPercent = calculateDiscountPercentage(
    product.price,
    product.compareAtPrice
  );
  const inWishlist = isInWishlist(product.id);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock <= 0) return;

    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.images[0],
      size: selectedSize,
      color: selectedColor,
      quantity: 1,
      maxStock: product.stock,
    });

    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1500);
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock <= 0) {
      router.push(`/products/${product.slug}`);
      return;
    }

    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        image: product.images[0],
        size: selectedSize,
        color: selectedColor,
        quantity: 1,
        maxStock: product.stock,
      },
      { openDrawer: false }
    );

    router.push("/checkout");
  };

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  const primaryImage = product.images[0];
  const secondaryImage = product.images[1] || product.images[0];

  return (
    <div
      className="group relative flex flex-col bg-white rounded-md border border-gray-200 hover:border-[#3b0305]/40 transition-all duration-300 overflow-hidden shadow-xs hover:shadow-lg"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Top Media Container */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#f5f5f5]">
        <Link
          href={`/products/${product.slug}`}
          className="block w-full h-full"
          tabIndex={-1}
        >
          {/* Primary Image */}
          <Image
            src={primaryImage}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={`object-cover object-center transition-all duration-500 ease-out ${
              isHovered && secondaryImage !== primaryImage
                ? "opacity-0 scale-105"
                : "opacity-100 group-hover:scale-105"
            }`}
            priority={priorityImage}
          />

          {/* Secondary Hover Image */}
          {secondaryImage !== primaryImage && (
            <Image
              src={secondaryImage}
              alt={`${product.name} alternate view`}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className={`object-cover object-center transition-all duration-500 ease-out absolute inset-0 ${
                isHovered ? "opacity-100 scale-105" : "opacity-0 scale-100"
              }`}
            />
          )}
        </Link>

        {/* Minimal Status Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10 pointer-events-none">
          {discountPercent && (
            <span className="bg-[#e11d2e] text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded shadow-xs">
              -{discountPercent}%
            </span>
          )}
          {product.isNew && (
            <span className="bg-[#3b0305] text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded shadow-xs">
              NEW
            </span>
          )}
        </div>

        {/* Wishlist Toggle Button */}
        <button
          type="button"
          onClick={handleWishlistClick}
          aria-label={
            inWishlist
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          className={`absolute top-2.5 right-2.5 p-2 rounded-full transition-all duration-200 z-10 shadow-xs cursor-pointer ${
            inWishlist
              ? "bg-[#3b0305] text-white scale-105"
              : "bg-white/90 text-neutral-700 hover:text-[#3b0305] hover:bg-white"
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${inWishlist ? "fill-white" : ""}`} />
        </button>
      </div>

      {/* Product Details & Signature Reference Action Row */}
      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-2.5 bg-white">
        <div className="space-y-1.5">
          {/* Product Title */}
          <h3 className="text-xs sm:text-sm font-medium text-neutral-800 group-hover:text-[#3b0305] transition-colors line-clamp-2 leading-snug min-h-[2.4em]">
            <Link href={`/products/${product.slug}`}>{product.name}</Link>
          </h3>

          {/* Price & Color Swatches Row */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-1.5">
              <span className="text-sm sm:text-base font-bold text-neutral-900">
                {formatPrice(product.price)}
              </span>
              {product.compareAtPrice && (
                <span className="text-[11px] sm:text-xs text-neutral-400 line-through">
                  {formatPrice(product.compareAtPrice)}
                </span>
              )}
            </div>

            {product.colors.length > 1 && (
              <div className="hidden sm:flex items-center gap-1">
                {product.colors.slice(0, 3).map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setSelectedColor(c.name);
                    }}
                    title={c.name}
                    aria-label={`Select color ${c.name}`}
                    className={`w-3 h-3 rounded-full border transition-transform cursor-pointer ${
                      selectedColor === c.name
                        ? "border-[#3b0305] ring-1 ring-[#3b0305] scale-110"
                        : "border-gray-300 opacity-80 hover:opacity-100"
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Action Row matching Reference Card: [Cart Icon] [ Buy Now -> ] */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={product.stock <= 0}
            aria-label={`Add ${product.name} to cart`}
            title="Add to Cart"
            className={`w-9 h-9 sm:w-10 sm:h-10 flex-shrink-0 rounded border flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              isAdded
                ? "bg-[#3b0305] border-[#3b0305] text-white"
                : "bg-white border-neutral-800 text-neutral-900 hover:bg-[#3b0305] hover:border-[#3b0305] hover:text-white"
            }`}
          >
            {isAdded ? (
              <Check className="w-4 h-4" />
            ) : (
              <ShoppingCart className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={handleBuyNow}
            disabled={product.stock <= 0}
            className="flex-1 h-9 sm:h-10 px-3 rounded border border-neutral-800 bg-white text-neutral-900 hover:bg-[#3b0305] hover:border-[#3b0305] hover:text-white text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span>{product.stock <= 0 ? "Out of Stock" : "Buy Now"}</span>
            {product.stock > 0 && <ArrowRight className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );
}
