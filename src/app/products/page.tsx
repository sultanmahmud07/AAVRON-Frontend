import { Suspense } from "react";
import { Metadata } from "next";
import { getProducts } from "@/lib/services/product-service";
import { ProductFilterState, ProductSize, SortOption } from "@/types/product";
import { ProductGrid } from "@/components/product/product-grid";
import { ProductFilters } from "@/components/filters/product-filters";
import { Breadcrumb } from "@/components/common/breadcrumb";

export const metadata: Metadata = {
  title: "Shop All Collections",
  description:
    "Explore the complete ARVYNO collection: drop shoulder tees, heavyweight hoodies, acid wash tees, and baggy pants. Cash on delivery in Bangladesh.",
  openGraph: {
    title: "Shop All Collections | ARVYNO",
    description:
      "Explore the complete ARVYNO collection. Drop shoulder t-shirts, heavyweight hoodies, and streetwear essentials.",
  },
};

interface ShopPageProps {
  searchParams: Promise<{
    category?: string;
    sort?: SortOption;
    size?: ProductSize;
    color?: string;
    minPrice?: string;
    maxPrice?: string;
    search?: string;
  }>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const resolvedParams = await searchParams;

  const filters: ProductFilterState = {
    category: resolvedParams.category,
    sort: resolvedParams.sort || "featured",
    size: resolvedParams.size,
    color: resolvedParams.color,
    minPrice: resolvedParams.minPrice ? Number(resolvedParams.minPrice) : undefined,
    maxPrice: resolvedParams.maxPrice ? Number(resolvedParams.maxPrice) : undefined,
    search: resolvedParams.search,
  };

  const products = await getProducts(filters);

  return (
    <div className="min-h-screen bg-white pb-20">
      {/* Header Banner */}
      <div className="bg-[#fafafa] border-b border-gray-200 py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: "Shop All Products" }]} />
          <div className="mt-3 space-y-1.5">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900">
              All Collections
            </h1>
            <p className="text-xs sm:text-sm text-neutral-600 max-w-2xl leading-relaxed">
              Explore heavyweight drop shoulder tees, 350+ GSM fleece hoodies,
              acid wash essentials, and interlock baggy pants.
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <Suspense fallback={<div className="py-12 text-center text-xs text-neutral-500">Loading filters...</div>}>
          <ProductFilters totalCount={products.length}>
            <ProductGrid
              products={products}
              columns={3}
              emptyMessage="No garments match your active filters."
            />
          </ProductFilters>
        </Suspense>
      </div>
    </div>
  );
}
