import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getDynamicCollections } from "@/lib/services/category-service";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Categories & Collections",
  description:
    "Explore our active categories and curated product collections.",
};

export default async function CategoriesPage() {
  const categories = await getDynamicCollections();

  return (
    <div className="min-h-screen bg-white pb-20">
      {/* Header Banner */}
      <div className="bg-[#fafafa] border-b border-gray-200 py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: "Categories" }]} />
          <div className="mt-3 space-y-1.5">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900">
              Curated Categories
            </h1>
            <p className="text-xs sm:text-sm text-neutral-600 max-w-2xl leading-relaxed">
              Explore all active product categories managed from our live storefront catalog.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        {categories.length === 0 ? (
          <div className="py-16 text-center bg-neutral-50 rounded-xl border border-gray-200">
            <h2 className="text-lg font-bold text-neutral-900">
              No active categories available yet
            </h2>
            <p className="text-xs text-neutral-500 mt-1 mb-5">
              Categories added in the dashboard will appear here automatically.
            </p>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#3b0305] text-white text-xs font-bold uppercase tracking-wider rounded"
            >
              <span>Browse All Products</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/categories/${category.slug}`}
                className="group bg-white rounded-md border border-gray-200 hover:border-[#3b0305] overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f5f5f5]">
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                  />
                  {category.badge && (
                    <span className="absolute top-3 left-3 bg-[#3b0305] text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded">
                      {category.badge}
                    </span>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    {category.itemCount > 0 ? (
                      <span className="text-[11px] font-bold tracking-wider text-[#3b0305] uppercase">
                        {category.itemCount}{" "}
                        {category.itemCount === 1 ? "Product" : "Products"} Available
                      </span>
                    ) : category.tagline ? (
                      <span className="text-[11px] font-bold tracking-wider text-[#3b0305] uppercase">
                        {category.tagline}
                      </span>
                    ) : null}
                    <h2 className="text-xl font-bold text-neutral-900 group-hover:text-[#3b0305] transition-colors">
                      {category.name}
                    </h2>
                    <p className="text-xs text-neutral-600 line-clamp-2 leading-relaxed">
                      {category.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-bold text-[#3b0305]">
                    <span>Browse Collection</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
