import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Wind, ShieldCheck, Flame, Award } from "lucide-react";

const FEATURE_PILLARS = [
  { icon: Award, label: "PREMIUM 220+ GSM" },
  { icon: Wind, label: "100% SOFT COTTON" },
  { icon: ShieldCheck, label: "FACTORY DIRECT QC" },
  { icon: Flame, label: "OVERSIZED DRAPE" },
];

export function PromoBanner() {
  return (
    <section className="py-12 sm:py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-lg overflow-hidden border border-gray-200 shadow-lg bg-[#1e0405] min-h-[420px] sm:min-h-[480px] flex flex-col justify-between group">
          {/* Background Banner Image */}
          <div className="absolute inset-0 z-0">
            <Image
              src="/images/banners/secound-banner-design.png"
              alt="ARVYNO Drop Shoulder & Heavyweight Drops"
              fill
              sizes="(max-width: 1024px) 100vw, 1280px"
              className="object-cover object-right sm:object-[80%_center] group-hover:scale-103 transition-transform duration-700 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-transparent" />
          </div>

          {/* Left Editorial Content */}
          <div className="relative z-10 max-w-xl p-6 sm:p-10 lg:p-14 space-y-5 my-auto">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#3b0305] border border-white/20 text-[11px] font-bold text-white uppercase tracking-[0.2em]">
              Heavyweight Capsule
            </span>

            <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold italic uppercase text-white tracking-wide leading-[1.05]">
              STREETWEAR ESSENTIALS, ELEVATED.
            </h2>

            <p className="text-xs sm:text-sm text-white/85 leading-relaxed max-w-md">
              Explore our signature drops: 100% soft cotton 220+ GSM Drop Shoulder
              tees, artisanal Acid Wash silhouettes, and 350+ GSM fleece hoodies.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <Link
                href="/categories/drop-shoulder"
                className="px-6 py-3 bg-white hover:bg-neutral-100 text-[#3b0305] font-bold text-xs uppercase tracking-wider rounded-full transition-colors inline-flex items-center gap-2 shadow-md"
              >
                <span>Shop Drop Shoulder</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              <Link
                href="/categories/hoodies"
                className="px-6 py-3 bg-[#3b0305]/90 hover:bg-[#52080b] text-white border border-white/30 text-xs uppercase tracking-wider font-semibold rounded-full transition-colors inline-flex items-center"
              >
                Shop Hoodies
              </Link>
            </div>
          </div>

          {/* Maroon Bottom Feature Pillars Strip */}
          <div className="relative z-10 bg-[#3b0305]/95 border-t border-white/15">
            <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-white/15">
              {FEATURE_PILLARS.map((pillar) => {
                const PillarIcon = pillar.icon;
                return (
                  <div
                    key={pillar.label}
                    className="flex items-center justify-center gap-2 py-3.5 px-3 text-center"
                  >
                    <PillarIcon className="w-4 h-4 text-white/90 flex-shrink-0" />
                    <span className="text-[11px] font-semibold tracking-wider text-white uppercase">
                      {pillar.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
