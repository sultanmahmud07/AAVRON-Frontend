import { Metadata } from "next";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { DELIVERY_CONFIG } from "@/lib/constants";
import { Clock, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "Shipping & Delivery Policy",
  description:
    "ARVYNO express delivery policy across Dhaka and all 64 districts in Bangladesh.",
};

export default function ShippingPage() {
  return (
    <div className="min-h-screen bg-[#fafafa] pb-20">
      <div className="bg-white border-b border-gray-200 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: "Shipping & Delivery" }]} />
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900 mt-2">
            Shipping &amp; Delivery
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 mt-1.5 max-w-xl">
            Reliable doorstep delivery across Bangladesh with Cash on Delivery.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-6">
        <div className="p-6 rounded-md bg-[#3b0305] text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white/15 rounded-md text-white">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Free Express Delivery Privilege
              </h3>
              <p className="text-xs text-white/85">
                Enjoy Free Delivery anywhere in Bangladesh on orders over ৳
                {DELIVERY_CONFIG.freeDeliveryThreshold}.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-md p-6 sm:p-8 border border-gray-200 space-y-6 shadow-xs">
          <h2 className="text-xl font-bold text-neutral-900">
            Delivery Zones &amp; Rates
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="p-5 rounded-md bg-neutral-50 border border-gray-200 space-y-2">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-neutral-900">
                  Inside Dhaka City
                </h3>
                <span className="text-xs font-bold text-[#3b0305]">৳80</span>
              </div>
              <p className="text-xs text-neutral-600 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#3b0305]" />
                Estimated: {DELIVERY_CONFIG.estimatedDhaka}
              </p>
              <p className="text-[11px] text-neutral-500 pt-1">
                Handled by our dedicated priority courier riders.
              </p>
            </div>

            <div className="p-5 rounded-md bg-neutral-50 border border-gray-200 space-y-2">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-neutral-900">
                  Outside Dhaka (All BD)
                </h3>
                <span className="text-xs font-bold text-[#3b0305]">৳150</span>
              </div>
              <p className="text-xs text-neutral-600 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#3b0305]" />
                Estimated: {DELIVERY_CONFIG.estimatedOutsideDhaka}
              </p>
              <p className="text-[11px] text-neutral-500 pt-1">
                Doorstep delivery to all 64 districts via trusted courier partners.
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-gray-200 text-xs text-neutral-600 leading-relaxed">
            <h3 className="text-sm font-bold text-neutral-900">
              Order Processing &amp; Dispatch
            </h3>
            <p>
              All orders placed before 3:00 PM (Bangladesh Standard Time) are
              processed and packaged on the same business day following phone
              verification.
            </p>
            <p>
              Each garment is quality checked and carefully packaged before
              handing off to our courier partners.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
