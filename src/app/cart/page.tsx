"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/hooks/use-cart";
import { formatPrice } from "@/lib/utils";
import { Breadcrumb } from "@/components/common/breadcrumb";
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Truck,
  RotateCcw,
  Tag,
} from "lucide-react";

export default function CartPage() {
  const { items, removeItem, updateQuantity, clearCart, summary, isLoaded } =
    useCart();

  const [promoCode, setPromoCode] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState("");

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (promoCode.toUpperCase() === "ARVYNOFIRST") {
      setPromoApplied(true);
      setPromoError("");
    } else {
      setPromoError("Invalid promo code. Try ARVYNOFIRST for priority privilege.");
    }
  };

  if (!isLoaded) {
    return (
      <div className="min-h-[70vh] bg-white flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#3b0305] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafafa] pb-20">
      <div className="bg-white border-b border-gray-200 py-8 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: "Shopping Cart" }]} />
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900 mt-2">
            Your Shopping Cart
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 mt-1">
            Review your selected items before proceeding to checkout.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {items.length === 0 ? (
          <div className="max-w-md mx-auto my-12 text-center py-14 px-6 bg-white rounded-xl border border-gray-200 space-y-5 shadow-xs">
            <div className="w-16 h-16 rounded-full bg-neutral-100 border border-gray-200 flex items-center justify-center mx-auto text-[#3b0305]">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold text-neutral-900">
                Your cart is empty.
              </h2>
              <p className="text-xs text-neutral-500">
                Discover our drop shoulder t-shirts, heavyweight hoodies, and
                baggy pants.
              </p>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-7 py-3 bg-[#3b0305] hover:bg-[#52080b] text-white font-bold text-xs uppercase tracking-wider rounded transition-colors"
            >
              <span>Explore Collection</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column: Cart Items */}
            <div className="lg:col-span-8 space-y-4">
              <div className="p-4 rounded-md bg-white border border-gray-200 space-y-2 shadow-xs">
                {summary.amountNeededForFreeDelivery > 0 ? (
                  <>
                    <p className="text-xs text-neutral-700 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#3b0305]" />
                      Add{" "}
                      <span className="text-[#3b0305] font-bold">
                        {formatPrice(summary.amountNeededForFreeDelivery)}
                      </span>{" "}
                      more to unlock{" "}
                      <span className="text-[#3b0305] font-bold">
                        Free Nationwide Delivery
                      </span>
                      !
                    </p>
                    <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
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
                  </>
                ) : (
                  <p className="text-xs text-green-700 font-semibold flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-green-600" />
                    Complimentary Express Nationwide Delivery unlocked on this order!
                  </p>
                )}
              </div>

              <div className="bg-white rounded-md border border-gray-200 divide-y divide-gray-200 overflow-hidden shadow-xs">
                <div className="px-5 py-3.5 bg-neutral-50 flex justify-between items-center text-xs text-neutral-600 uppercase tracking-wider font-bold">
                  <span>Cart Items</span>
                  <button
                    type="button"
                    onClick={clearCart}
                    className="text-neutral-500 hover:text-red-600 transition-colors cursor-pointer"
                  >
                    Clear All
                  </button>
                </div>

                {items.map((item) => (
                  <div
                    key={item.id}
                    className="p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6"
                  >
                    <div className="relative w-20 h-24 rounded overflow-hidden bg-neutral-100 border border-gray-200 flex-shrink-0">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <Link
                        href={`/products/${item.slug}`}
                        className="font-semibold text-sm text-neutral-900 hover:text-[#3b0305] transition-colors line-clamp-1"
                      >
                        {item.name}
                      </Link>
                      <div className="flex items-center gap-2 text-xs text-neutral-500">
                        <span className="px-2 py-0.5 bg-neutral-100 rounded text-neutral-800 border border-gray-200 font-medium">
                          Size: {item.size}
                        </span>
                        <span>•</span>
                        <span>{item.color}</span>
                      </div>
                      <p className="text-xs font-bold text-[#3b0305] sm:hidden pt-1">
                        {formatPrice(item.price)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-5">
                      <div className="flex items-center border border-gray-300 rounded bg-white">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          aria-label="Decrease quantity"
                          className="p-2 text-neutral-600 hover:text-[#3b0305] disabled:opacity-30 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-mono font-bold text-neutral-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= (item.maxStock || 10)}
                          aria-label="Increase quantity"
                          className="p-2 text-neutral-600 hover:text-[#3b0305] disabled:opacity-30 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right min-w-[85px]">
                        <p className="text-sm sm:text-base font-bold text-neutral-900">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        aria-label="Remove item"
                        className="text-neutral-400 hover:text-red-600 transition-colors p-2 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <Link
                  href="/products"
                  className="text-xs font-bold uppercase tracking-wider text-[#3b0305] hover:underline"
                >
                  ← Continue Shopping
                </Link>
              </div>
            </div>

            {/* Right Column: Order Summary */}
            <div className="lg:col-span-4 space-y-5">
              <div className="bg-white rounded-md p-6 border border-gray-200 space-y-5 shadow-xs">
                <h3 className="text-lg font-bold text-neutral-900 pb-3 border-b border-gray-200">
                  Order Summary
                </h3>

                <div className="space-y-3 text-xs">
                  <div className="flex justify-between text-neutral-600">
                    <span>Subtotal ({summary.itemCount} items)</span>
                    <span className="text-neutral-900 font-semibold">
                      {formatPrice(summary.subtotal)}
                    </span>
                  </div>

                  <div className="flex justify-between text-neutral-600">
                    <span>Delivery (Inside Dhaka)</span>
                    <span>
                      {summary.deliveryFee === 0 ? (
                        <span className="text-green-700 font-bold">FREE</span>
                      ) : (
                        <span className="text-neutral-900 font-medium">
                          {formatPrice(summary.deliveryFee)}
                        </span>
                      )}
                    </span>
                  </div>

                  {promoApplied && (
                    <div className="flex justify-between text-green-700 font-medium">
                      <span>Privilege (ARVYNOFIRST)</span>
                      <span>Priority Dispatch</span>
                    </div>
                  )}

                  <div className="pt-3 border-t border-gray-200 flex justify-between items-baseline">
                    <span className="text-sm font-bold text-neutral-900">
                      Estimated Total
                    </span>
                    <span className="text-2xl font-extrabold text-[#3b0305]">
                      {formatPrice(summary.total)}
                    </span>
                  </div>
                </div>

                <form onSubmit={handleApplyPromo} className="pt-1">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-400" />
                      <input
                        type="text"
                        placeholder="Promo code (ARVYNOFIRST)"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                        className="w-full bg-neutral-50 border border-gray-300 rounded pl-9 pr-3 py-2 text-xs text-neutral-900 uppercase placeholder-neutral-400 focus:outline-none focus:border-[#3b0305]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-neutral-900 hover:bg-[#3b0305] text-white rounded text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                  {promoError && (
                    <p className="text-[11px] text-red-600 mt-1.5">{promoError}</p>
                  )}
                  {promoApplied && (
                    <p className="text-[11px] text-green-700 mt-1.5 font-medium">
                      Privilege code applied successfully!
                    </p>
                  )}
                </form>

                <Link
                  href="/checkout"
                  className="w-full py-3.5 px-6 bg-[#3b0305] hover:bg-[#52080b] text-white font-bold text-xs uppercase tracking-wider rounded transition-colors flex items-center justify-center gap-2 shadow-sm"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <p className="text-[11px] text-center text-neutral-500">
                  No account required • Cash on delivery nationwide
                </p>
              </div>

              <div className="p-4 rounded-md bg-white border border-gray-200 space-y-3 text-xs text-neutral-600 shadow-xs">
                <div className="flex items-center gap-3">
                  <Truck className="w-4 h-4 text-[#3b0305] flex-shrink-0" />
                  <span>Express Dispatch within 24 Hours</span>
                </div>
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-4 h-4 text-[#3b0305] flex-shrink-0" />
                  <span>100% Quality Guarantee &amp; Inspection</span>
                </div>
                <div className="flex items-center gap-3">
                  <RotateCcw className="w-4 h-4 text-[#3b0305] flex-shrink-0" />
                  <span>7-Day Effortless Size Exchanges</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
