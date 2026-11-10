import React from "react";
import { Product } from "@/types/product";
import { ProductCard } from "@/components/product/product-card";
import { ShoppingBag } from "lucide-react";

interface ProductGridProps {
  products: Product[];
  emptyMessage?: string;
  columns?: 2 | 3 | 4;
}

export function ProductGrid({
  products,
  emptyMessage = "No products found matching your selection.",
  columns = 4,
}: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="py-16 px-6 text-center space-y-3 bg-neutral-50 rounded-md border border-gray-200">
        <div className="w-12 h-12 rounded-full bg-white border border-gray-200 flex items-center justify-center mx-auto text-[#3b0305] shadow-xs">
          <ShoppingBag className="w-5 h-5" />
        </div>
        <div className="space-y-1 max-w-md mx-auto">
          <p className="text-base font-bold text-neutral-900">{emptyMessage}</p>
          <p className="text-xs text-neutral-500 leading-relaxed">
            Try adjusting your filter selection or explore our newest seasonal drops.
          </p>
        </div>
      </div>
    );
  }

  let columnClass = "grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5";
  if (columns === 4) {
    columnClass = "grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5";
  } else if (columns === 2) {
    columnClass = "grid grid-cols-2 gap-4 sm:gap-6";
  }

  return (
    <div className={columnClass}>
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          priorityImage={index < 4}
        />
      ))}
    </div>
  );
}
