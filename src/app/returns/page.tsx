import { Metadata } from "next";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { RotateCcw, Check } from "lucide-react";
import Link from "next/link";
import { BRAND } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Returns & Exchanges Policy",
  description:
    "7-day easy exchange and return policy for ARVYNO garments in Bangladesh.",
};

export default function ReturnsPage() {
  return (
    <div className="min-h-screen bg-[#fafafa] pb-20">
      <div className="bg-white border-b border-gray-200 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: "Returns & Exchanges" }]} />
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900 mt-2">
            Returns &amp; Size Exchanges
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 mt-1.5 max-w-xl">
            We want every ARVYNO piece to fit you comfortably.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-6">
        <div className="bg-white rounded-md p-6 sm:p-8 border border-gray-200 space-y-6 shadow-xs">
          <div className="flex items-center gap-3 text-[#3b0305]">
            <RotateCcw className="w-6 h-6" />
            <h2 className="text-xl font-bold text-neutral-900">
              7-Day Hassle-Free Exchange Policy
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
            If your garment does not fit as desired or if you wish to exchange it
            for a different colorway or size, you may initiate an exchange within
            7 days of receiving your delivery.
          </p>

          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900">
              Eligibility Conditions:
            </h3>
            <ul className="space-y-2 text-xs text-neutral-600">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#3b0305] flex-shrink-0 mt-0.5" />
                <span>Garment must be unworn, unwashed, and in original condition.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#3b0305] flex-shrink-0 mt-0.5" />
                <span>Original brand hangtag and interior labels must remain attached.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#3b0305] flex-shrink-0 mt-0.5" />
                <span>Return in the original ARVYNO packaging.</span>
              </li>
            </ul>
          </div>

          <div className="pt-4 border-t border-gray-200 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900">
              How to Request an Exchange:
            </h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
              Simply message our team on WhatsApp at{" "}
              <a
                href={BRAND.contact.whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-green-700 hover:underline font-bold"
              >
                {BRAND.contact.whatsappDisplay}
              </a>{" "}
              with your Order Number. Our rider will deliver the replacement size
              to your doorstep and collect the return item simultaneously.
            </p>
          </div>
        </div>

        <div className="text-center">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#3b0305] hover:underline"
          >
            Need assistance? Contact Support →
          </Link>
        </div>
      </div>
    </div>
  );
}
