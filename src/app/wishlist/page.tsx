"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useWishlist } from "@/hooks/use-wishlist";
import { getAllCatalogProducts } from "@/lib/services/product-service";
import type { Product } from "@/types/product";
import { ProductCard } from "@/components/product/product-card";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { Heart, ArrowRight } from "lucide-react";

export default function WishlistPage() {
  const { wishlist, isLoaded } = useWishlist();
  const [catalogProducts, setCatalogProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  useEffect(() => {
    let active = true;
    getAllCatalogProducts()
      .then((items) => {
        if (active) setCatalogProducts(items);
      })
      .finally(() => {
        if (active) setLoadingProducts(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const savedProducts = catalogProducts.filter((p) => wishlist.includes(p.id));

  if (!isLoaded || loadingProducts) {
    return (
      <div className="min-h-[70vh] bg-white flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#3b0305] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white pb-20">
      <div className="bg-[#fafafa] border-b border-gray-200 py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: "Wishlist" }]} />
          <div className="mt-3 flex items-center justify-between">
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900">
                Saved Items
              </h1>
              <p className="text-xs sm:text-sm text-neutral-600 mt-1">
                Your personal list of saved favorite products.
              </p>
            </div>
            <span className="text-xs text-[#3b0305] font-bold tracking-wider uppercase hidden sm:block">
              {savedProducts.length} Saved{" "}
              {savedProducts.length === 1 ? "Item" : "Items"}
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        {savedProducts.length === 0 ? (
          <div className="max-w-md mx-auto my-12 text-center py-14 px-6 bg-neutral-50 rounded-xl border border-gray-200 space-y-4">
            <div className="w-16 h-16 rounded-full bg-white border border-gray-200 flex items-center justify-center mx-auto text-[#3b0305]">
              <Heart className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold text-neutral-900">
                Save the pieces you love.
              </h2>
              <p className="text-xs text-neutral-500">
                Click the heart icon on any product to save it to your wishlist.
              </p>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-7 py-3 bg-[#3b0305] hover:bg-[#52080b] text-white font-bold text-xs uppercase tracking-wider rounded transition-colors"
            >
              <span>Discover Collection</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {savedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
