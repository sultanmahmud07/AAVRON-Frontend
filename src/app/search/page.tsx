import { Metadata } from "next";
import { getProducts } from "@/lib/services/product-service";
import { ProductGrid } from "@/components/product/product-grid";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { Search } from "lucide-react";

export const dynamic = "force-dynamic";

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

export async function generateMetadata({
  searchParams,
}: SearchPageProps): Promise<Metadata> {
  const { q } = await searchParams;
  return {
    title: q ? `Search results for "${q}"` : "Search Collection",
    description: `Browse ARVYNO search results for ${q || "collections"}.`,
  };
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q = "" } = await searchParams;
  const products = await getProducts({ search: q });

  return (
    <div className="min-h-screen bg-white pb-20">
      <div className="bg-[#fafafa] border-b border-gray-200 py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: "Search" }]} />
          <div className="mt-3 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#3b0305]">
              <Search className="w-4 h-4" />
              <span>Search Results</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900">
              {q ? `"${q}"` : "All Products"}
            </h1>
            <p className="text-xs sm:text-sm text-neutral-600">
              Found {products.length} {products.length === 1 ? "item" : "items"}{" "}
              matching your search.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <ProductGrid
          products={products}
          emptyMessage={`We couldn't find any items matching "${q}". Try searching for "hoodie", "baggy", or "drop shoulder".`}
        />
      </div>
    </div>
  );
}
