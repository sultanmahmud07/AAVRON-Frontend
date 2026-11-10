import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { Sparkles, ShieldCheck, Heart, Award, ArrowRight, Ruler } from "lucide-react";

export const metadata: Metadata = {
  title: "About ARVYNO — Brand Philosophy & Craft",
  description:
    "Discover the story of ARVYNO. Dedicated to heavyweight cotton, drop shoulder streetwear, and everyday luxury in Bangladesh.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white pb-20">
      {/* Hero */}
      <div className="relative bg-[#3b0305] text-white py-14 sm:py-20 overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <Image
            src="/images/banners/hero-banner.png"
            alt="ARVYNO Atelier"
            fill
            sizes="100vw"
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#3b0305] via-[#3b0305]/85 to-[#3b0305]/60" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <div className="flex justify-center [&_nav_ol]:text-white/75 [&_nav_a]:text-white/80 [&_nav_a:hover]:text-white [&_nav_span]:text-white [&_svg]:text-white/60">
            <Breadcrumb items={[{ label: "About Us" }]} />
          </div>
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-semibold text-white uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" />
            <span>The ARVYNO Manifesto</span>
          </span>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-wide text-white">
            WEAR YOUR IDENTITY.
          </h1>
          <p className="text-sm sm:text-base text-white/85 max-w-2xl mx-auto leading-relaxed">
            We exist to reject disposable fast fashion. Every ARVYNO garment is
            built with heavyweight fabric density, durable stitching, and
            timeless comfort.
          </p>
        </div>
      </div>

      {/* Story Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs uppercase tracking-[0.25em] font-bold text-[#3b0305]">
              Our Genesis
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900">
              A New Era of Streetwear in Bangladesh
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
              Founded with the vision to elevate everyday clothing into an art of
              personal expression, ARVYNO bridges international streetwear
              standards and local sartorial craftsmanship.
            </p>
            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
              From our 220+ GSM soft combed cotton drop-shoulder tees and 350+ GSM
              brushed fleece hoodies to export-grade interlock baggy pants, every
              piece is 100% QC checked before dispatch.
            </p>
          </div>

          <div className="lg:col-span-6 relative aspect-square rounded-md overflow-hidden border border-gray-200 shadow-md bg-neutral-100">
            <Image
              src="/images/banners/welcome-tee-banner.png"
              alt="ARVYNO Craftsmanship"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>

        {/* Pillars Grid */}
        <div className="space-y-8">
          <div className="text-center space-y-2 max-w-xl mx-auto">
            <p className="text-xs uppercase tracking-[0.25em] font-bold text-[#3b0305]">
              Core Principles
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900">
              The Three Pillars of ARVYNO
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-neutral-50 rounded-md p-6 border border-gray-200 space-y-3">
              <div className="p-3 bg-[#3b0305] rounded-md text-white w-fit">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-neutral-900">
                1. Structural Integrity
              </h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                From reinforced double-stitched seams to durable collar ribbing, our
                garments retain clean shape wear after wear.
              </p>
            </div>

            <div className="bg-neutral-50 rounded-md p-6 border border-gray-200 space-y-3">
              <div className="p-3 bg-[#3b0305] rounded-md text-white w-fit">
                <Award className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-neutral-900">
                2. Sourced Excellence
              </h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                We use 220+ GSM soft cotton, 350+ GSM brushed fleece, and breathable
                interlock knit suited for Bangladesh weather.
              </p>
            </div>

            <div className="bg-neutral-50 rounded-md p-6 border border-gray-200 space-y-3">
              <div className="p-3 bg-[#3b0305] rounded-md text-white w-fit">
                <Heart className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-neutral-900">
                3. Customer Privilege
              </h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Free nationwide delivery over ৳3,000, Cash on Delivery across all 64
                districts, and hassle-free 7-day size exchanges.
              </p>
            </div>
          </div>
        </div>

        {/* Size Guide Section */}
        <div id="size-guide" className="pt-4 scroll-mt-28">
          <div className="bg-neutral-50 border border-gray-200 rounded-lg p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2 text-[#3b0305]">
              <Ruler className="w-5 h-5" />
              <h2 className="text-xl font-bold text-neutral-900">
                Standard Size Guide (Inches)
              </h2>
            </div>
            <div className="overflow-x-auto border border-gray-200 rounded bg-white">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#3b0305] text-white uppercase">
                  <tr>
                    <th className="p-3">Size</th>
                    <th className="p-3">Top Length</th>
                    <th className="p-3">Chest</th>
                    <th className="p-3">Pant Waist</th>
                    <th className="p-3">Pant Length</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 text-neutral-700">
                  <tr>
                    <td className="p-3 font-bold text-neutral-900">M</td>
                    <td className="p-3 font-mono">27&quot;</td>
                    <td className="p-3 font-mono">42&quot;</td>
                    <td className="p-3 font-mono">28 – 30&quot;</td>
                    <td className="p-3 font-mono">38&quot;</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-neutral-900">L</td>
                    <td className="p-3 font-mono">28&quot;</td>
                    <td className="p-3 font-mono">44&quot;</td>
                    <td className="p-3 font-mono">31 – 32&quot;</td>
                    <td className="p-3 font-mono">39&quot;</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-neutral-900">XL</td>
                    <td className="p-3 font-mono">29&quot;</td>
                    <td className="p-3 font-mono">46&quot;</td>
                    <td className="p-3 font-mono">33 – 34&quot;</td>
                    <td className="p-3 font-mono">40&quot;</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-neutral-900">2XL</td>
                    <td className="p-3 font-mono">30&quot;</td>
                    <td className="p-3 font-mono">48&quot;</td>
                    <td className="p-3 font-mono">35 – 36&quot;</td>
                    <td className="p-3 font-mono">41&quot;</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center pt-4">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#3b0305] hover:bg-[#52080b] text-white font-bold text-xs uppercase tracking-wider rounded transition-colors shadow-sm"
          >
            <span>Explore The Collection</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
