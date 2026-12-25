import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Camera, ArrowUpRight } from "lucide-react";
import { BRAND } from "@/lib/constants";
import type { Product } from "@/types/product";
import type {
  StorefrontCmsHomeSection,
  StorefrontCmsLookbookItem,
} from "@/lib/services/cms-service";

export function SocialGallery({
  config,
  fallbackProducts = [],
}: {
  config?: StorefrontCmsHomeSection;
  fallbackProducts?: Product[];
}) {
  const eyebrow = config?.subtitle || "Community Lookbook";
  const title = config?.title || "Styled By The Community";
  const socialHandle = config?.socialHandle || BRAND.social.instagramHandle;
  const socialUrl = config?.socialUrl || BRAND.social.instagram;

  const configuredItems: StorefrontCmsLookbookItem[] =
    config?.lookbookItems && config.lookbookItems.length > 0
      ? config.lookbookItems
      : fallbackProducts
          .filter((p) => p.images && p.images.length > 0)
          .slice(0, 5)
          .map((p) => ({
            id: `prod-lb-${p.id}`,
            image: p.images[0],
            handle: socialHandle,
            caption: p.name,
            href: `/products/${p.slug}`,
          }));

  if (configuredItems.length === 0) {
    return null;
  }

  return (
    <section className="py-12 sm:py-16 bg-white border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-[#3b0305] text-xs font-bold uppercase tracking-[0.22em] mb-1">
              <Camera className="w-4 h-4" />
              <span>{eyebrow}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900">
              {title}
            </h2>
          </div>

          <a
            href={socialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#3b0305] hover:text-[#681014] transition-colors group"
          >
            <span>Follow {socialHandle}</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </a>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {configuredItems.map((item, index) => (
            <Link
              key={item.id || index}
              href={item.href || "/products"}
              className="group relative aspect-square rounded-md overflow-hidden bg-neutral-100 border border-gray-200 hover:border-[#3b0305] transition-all duration-300 shadow-xs hover:shadow-md block"
            >
              <Image
                src={item.image}
                alt={item.caption || "Community Lookbook"}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                className="object-cover group-hover:scale-108 transition-transform duration-500 ease-out"
              />
              <div className="absolute inset-0 bg-[#3b0305]/85 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-3.5 text-xs">
                <span className="text-[10px] text-white/80 font-semibold tracking-wider">
                  {item.handle || socialHandle}
                </span>
                <p className="text-white text-xs font-medium line-clamp-2 leading-relaxed">
                  {item.caption}
                </p>
                <div className="flex items-center gap-1 text-[10px] text-white font-bold uppercase tracking-wider">
                  <span>Shop Piece</span>
                  <ArrowUpRight className="w-3 h-3" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
