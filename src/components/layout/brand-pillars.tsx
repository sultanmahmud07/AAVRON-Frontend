import Link from "next/link";
import { ArrowRight, Award, Heart, ShieldCheck } from "lucide-react";
import { BRAND, DELIVERY_CONFIG } from "@/lib/constants";

interface BrandPillarsProps {
  brandName?: string;
  freeDeliveryThreshold?: number;
}

export function BrandPillars({
  brandName,
  freeDeliveryThreshold,
}: BrandPillarsProps) {
  const displayBrand = (brandName || BRAND.name || "ARVYNO").toUpperCase();
  const thresholdValue =
    typeof freeDeliveryThreshold === "number" && freeDeliveryThreshold >= 0
      ? freeDeliveryThreshold
      : DELIVERY_CONFIG.freeDeliveryThreshold;
  const freeThreshold = thresholdValue.toLocaleString("en-US");

  const pillars = [
    {
      icon: ShieldCheck,
      title: "1. STRUCTURAL INTEGRITY",
      description:
        "From twin-needle collar ribbing to reinforced plackets, our garments are engineered to retain crisp geometry wear after wear.",
    },
    {
      icon: Award,
      title: "2. SOURCED EXCELLENCE",
      description:
        "We select only long-staple Egyptian cotton poplin, French flax linens, and compact combed ring-spun yarns for unmatched breathability.",
    },
    {
      icon: Heart,
      title: "3. CUSTOMER PRIVILEGE",
      description: `Complimentary nationwide shipping on orders of ৳${freeThreshold}+, cash on delivery, and personalized concierge support for every client.`,
    },
  ];

  return (
    <section
      aria-label="Core Principles"
      className="print:hidden w-full border-t border-neutral-200/80 py-14 sm:py-16 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.26em] text-[#3b0305]">
            Core Principles
          </p>
          <h2 className="mt-2.5 font-serif text-2xl sm:text-3xl md:text-4xl font-semibold uppercase tracking-[0.06em] text-neutral-900">
            The Three Pillars of {displayBrand}
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-2xl border border-neutral-200 p-7 sm:p-8 flex flex-col items-start text-left shadow-sm hover:border-[#3b0305]/30 hover:shadow-md transition-all duration-300"
              >
                <div className="w-11 h-11 rounded-xl bg-[#3b0305]/8 border border-[#3b0305]/15 flex items-center justify-center text-[#3b0305] mb-6">
                  <Icon className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <h3 className="font-serif text-base sm:text-lg font-semibold uppercase tracking-[0.06em] text-neutral-900 mb-3">
                  {pillar.title}
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-neutral-600">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-10 flex justify-center">
          <Link
            href="/products"
            className="inline-flex items-center gap-2.5 rounded-xl bg-[#3b0305] hover:bg-[#520508] text-white font-bold text-xs sm:text-sm uppercase tracking-[0.14em] px-7 py-3.5 shadow-sm transition-colors duration-200"
          >
            <span>Explore the Collection</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default BrandPillars;
