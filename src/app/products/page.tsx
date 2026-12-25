import { Suspense } from "react";
import { Metadata } from "next";
import { getAllCatalogProducts, getProducts } from "@/lib/services/product-service";
import { getCategories } from "@/lib/services/category-service";
import { ProductFilterState, ProductSize, SortOption } from "@/types/product";
import { ProductGrid } from "@/components/product/product-grid";
import { ProductFilters } from "@/components/filters/product-filters";
import { Breadcrumb } from "@/components/common/breadcrumb";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop All Collections",
  description:
    "Explore the complete product catalog. Quality pieces crafted for everyday style with nationwide cash on delivery.",
  openGraph: {
    title: "Shop All Collections",
    description: "Explore all products from our store catalog.",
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

  const [products, allProducts, categories] = await Promise.all([
    getProducts(filters),
    getAllCatalogProducts(),
    getCategories(),
  ]);

  const availableSizes = Array.from(
    new Set(
      allProducts.flatMap((p) => [
        ...p.sizes,
        ...(p.variants || []).map((v) => v.optionName),
      ])
    )
  ).filter(Boolean);

  const colorMap = new Map<string, string>();
  for (const p of allProducts) {
    for (const c of p.colors) {
      if (c.name && !colorMap.has(c.name.toLowerCase())) {
        colorMap.set(c.name.toLowerCase(), c.hex || "#111111");
      }
    }
  }
  const availableColors = Array.from(colorMap.entries()).map(([lower, hex]) => ({
    name: lower.replace(/\b\w/g, (ch) => ch.toUpperCase()),
    hex,
  }));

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
              Browse all active products synchronized directly from our live catalog.
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <Suspense
          fallback={
            <div className="py-12 text-center text-xs text-neutral-500">
              Loading filters...
            </div>
          }
        >
          <ProductFilters
            totalCount={products.length}
            categories={categories}
            availableSizes={availableSizes}
            availableColors={availableColors}
          >
            <ProductGrid
              products={products}
              columns={3}
              emptyMessage="No products match your active filters."
            />
          </ProductFilters>
        </Suspense>
      </div>
    </div>
  );
}
