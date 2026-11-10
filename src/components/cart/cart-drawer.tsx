"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/hooks/use-cart";
import { formatPrice } from "@/lib/utils";
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, Sparkles } from "lucide-react";

export function CartDrawer() {
  const {
    items,
    isCartOpen,
    closeCart,
    removeItem,
    updateQuantity,
    summary,
    isLoaded,
  } = useCart();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isCartOpen) {
        closeCart();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCartOpen, closeCart]);

  useEffect(() => {
    if (isCartOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isCartOpen]);

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true">
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-xs transition-opacity duration-300"
        onClick={closeCart}
        aria-hidden="true"
      />

      <div className="fixed inset-y-0 right-0 max-w-md w-full flex">
        <div className="w-full bg-white text-neutral-900 flex flex-col justify-between shadow-2xl border-l border-gray-200 animate-in slide-in-from-right duration-300">
          {/* Maroon Header */}
          <div className="px-6 py-4 bg-[#3b0305] text-white flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <ShoppingBag className="w-5 h-5 text-white" />
              <h2 className="text-base font-bold tracking-wider uppercase">
                Shopping Cart
              </h2>
              <span className="text-xs text-white/80">
                ({summary.itemCount} {summary.itemCount === 1 ? "item" : "items"})
              </span>
            </div>
            <button
              type="button"
              onClick={closeCart}
              aria-label="Close cart"
              className="p-1.5 text-white/80 hover:text-white rounded-full hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Progress Indicator */}
          {items.length > 0 && (
            <div className="px-6 py-3 bg-[#fafafa] border-b border-gray-200">
              {summary.amountNeededForFreeDelivery > 0 ? (
                <div className="space-y-1.5">
                  <p className="text-xs text-neutral-700 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#3b0305]" />
                    Add{" "}
                    <span className="text-[#3b0305] font-bold">
                      {formatPrice(summary.amountNeededForFreeDelivery)}
                    </span>{" "}
                    more for <span className="text-[#3b0305] font-bold">Free Delivery</span>
                  </p>
                  <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-[#3b0305] h-full transition-all duration-500 rounded-full"
                      style={{
                        width: `${Math.min(
                          100,
                          ((summary.freeDeliveryThreshold -
                            summary.amountNeededForFreeDelivery) /
                            summary.freeDeliveryThreshold) *
                            100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#15803d] font-semibold flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#16a34a]" />
                  Congratulations! You unlocked Free Nationwide Delivery.
                </p>
              )}
            </div>
          )}

          {/* Cart Items List or Empty State */}
          <div className="flex-1 overflow-y-auto p-6 divide-y divide-gray-200">
            {!isLoaded || items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
                <div className="w-16 h-16 rounded-full bg-neutral-100 border border-gray-200 flex items-center justify-center text-neutral-400">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <p className="text-base font-bold text-neutral-900">
                    Your cart is currently empty.
                  </p>
                  <p className="text-xs text-neutral-500 max-w-xs">
                    Explore our collection of drop shoulder tees, hoodies, acid
                    wash, and baggy pants.
                  </p>
                </div>
                <Link
                  href="/products"
                  onClick={closeCart}
                  className="mt-3 px-6 py-2.5 bg-[#3b0305] hover:bg-[#52080b] text-white font-semibold text-xs uppercase tracking-wider rounded transition-colors"
                >
                  Explore Collection
                </Link>
              </div>
            ) : (
              items.map((item) => (
                <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex gap-4">
                  <div className="relative w-20 h-24 rounded overflow-hidden bg-neutral-100 flex-shrink-0 border border-gray-200">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>

                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start gap-2">
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={closeCart}
                          className="text-xs font-semibold text-neutral-900 hover:text-[#3b0305] transition-colors line-clamp-2"
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          aria-label="Remove item"
                          className="text-neutral-400 hover:text-red-600 transition-colors p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2 mt-1 text-[11px] text-neutral-500">
                        <span className="px-1.5 py-0.5 bg-neutral-100 rounded text-neutral-800 border border-gray-200 font-medium">
                          Size: {item.size}
                        </span>
                        <span>•</span>
                        <span>{item.color}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border border-gray-300 rounded bg-white">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          aria-label="Decrease quantity"
                          className="p-1.5 text-neutral-600 hover:text-[#3b0305] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-3 text-xs font-mono font-semibold text-neutral-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= (item.maxStock || 10)}
                          aria-label="Increase quantity"
                          className="p-1.5 text-neutral-600 hover:text-[#3b0305] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-bold text-neutral-900">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                        {item.quantity > 1 && (
                          <p className="text-[10px] text-neutral-500">
                            {formatPrice(item.price)} each
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Summary & Checkout */}
          {items.length > 0 && (
            <div className="p-6 bg-[#fafafa] border-t border-gray-200 space-y-4">
              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-neutral-600">
                  <span>Subtotal</span>
                  <span className="text-neutral-900 font-semibold">
                    {formatPrice(summary.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-neutral-600">
                  <span>Estimated Delivery</span>
                  <span>
                    {summary.deliveryFee === 0 ? (
                      <span className="text-[#15803d] font-bold">FREE</span>
                    ) : (
                      <span className="text-neutral-900 font-medium">
                        {formatPrice(summary.deliveryFee)}
                      </span>
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-bold text-neutral-900 pt-2 border-t border-gray-200">
                  <span>Estimated Total</span>
                  <span className="text-base text-[#3b0305]">
                    {formatPrice(summary.total)}
                  </span>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-[#3b0305] hover:bg-[#52080b] text-white font-bold text-xs uppercase tracking-wider rounded transition-colors shadow-sm"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  href="/cart"
                  onClick={closeCart}
                  className="w-full block py-2.5 px-4 text-center text-xs font-semibold uppercase tracking-wider text-neutral-800 hover:text-white bg-white hover:bg-neutral-900 border border-neutral-800 rounded transition-colors"
                >
                  View Full Cart
                </Link>
              </div>

              <p className="text-[11px] text-center text-neutral-500">
                Cash on Delivery Available • 7-Day Size Exchange
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
