import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, ArrowRight } from "lucide-react";

export function BrandStatement() {
  return (
    <section className="py-14 sm:py-20 bg-[#fafafa] border-y border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Media Box */}
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/5] sm:aspect-square lg:aspect-[4/5] rounded-md overflow-hidden border border-gray-200 shadow-md bg-white group">
              <Image
                src="/images/banners/welcome-tee-banner.jpg"
                alt="ARVYNO Philosophy — Wear Your Identity"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover group-hover:scale-103 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />

              <div className="absolute bottom-5 left-5 right-5 p-4 bg-white/95 backdrop-blur-xs rounded-md border border-gray-200 shadow-md">
                <p className="text-[10px] tracking-[0.25em] uppercase text-[#3b0305] font-bold">
                  The ARVYNO Promise
                </p>
                <p className="text-sm sm:text-base font-bold text-neutral-900 mt-0.5">
                  &ldquo;Designed for those who choose to stand apart.&rdquo;
                </p>
              </div>
            </div>
          </div>

          {/* Right Brand Manifesto */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2.5">
              <p className="text-xs font-bold tracking-[0.25em] uppercase text-[#3b0305]">
                Brand Manifesto
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-neutral-900 leading-[1.12]">
                MORE THAN CLOTHING. <br />
                <span className="text-[#3b0305]">IT&apos;S YOUR IDENTITY.</span>
              </h2>
            </div>

            <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
              At ARVYNO, we believe what you wear should speak before you do.
              Born from a dedication to precision tailoring and heavy organic
              cottons, every piece is engineered to deliver structured drape,
              all-day comfort, and lasting durability.
            </p>

            {/* Quality Pillars */}
            <div className="space-y-4 pt-1">
              <div className="flex items-start gap-3">
                <div className="p-1.5 rounded-full bg-[#3b0305] text-white flex-shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-neutral-900">
                    Heavyweight Structural Knit
                  </h4>
                  <p className="text-xs text-neutral-600 mt-0.5">
                    220+ GSM organic combed compact ring-spun cotton that holds
                    its shape through hundreds of wears.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-1.5 rounded-full bg-[#3b0305] text-white flex-shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-neutral-900">
                    350+ GSM Winter Fleece &amp; Interlock Pants
                  </h4>
                  <p className="text-xs text-neutral-600 mt-0.5">
                    Brushed cotton fleece hoodies and Bangladesh weather-friendly
                    interlock baggy pants with metal-tipped drawstrings.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-1.5 rounded-full bg-[#3b0305] text-white flex-shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-neutral-900">
                    Nationwide Cash On Delivery &amp; 7-Day Exchange
                  </h4>
                  <p className="text-xs text-neutral-600 mt-0.5">
                    Factory-direct QC inspection with fast dispatch across Dhaka
                    and all 64 districts.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-7 py-3 bg-[#3b0305] hover:bg-[#52080b] text-white rounded-md font-bold text-xs uppercase tracking-wider transition-colors shadow-sm"
              >
                <span>Read Our Brand Story</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
