import { Suspense } from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import { getCategoryBySlug, getDynamicCollections } from "@/lib/services/category-service";
import { getAllCatalogProducts, getProducts } from "@/lib/services/product-service";
import { ProductFilterState, ProductSize, SortOption } from "@/types/product";
import { ProductGrid } from "@/components/product/product-grid";
import { ProductFilters } from "@/components/filters/product-filters";
import { Breadcrumb } from "@/components/common/breadcrumb";

export const dynamic = "force-dynamic";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    sort?: SortOption;
    size?: ProductSize;
    color?: string;
    minPrice?: string;
    maxPrice?: string;
  }>;
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);

  if (!category) {
    return { title: "Category Not Found" };
  }

  return {
    title: `${category.name} Collection`,
    description: category.description,
    openGraph: {
      title: category.name,
      description: category.description,
      images: [
        {
          url: category.image,
          width: 1200,
          height: 630,
          alt: category.name,
        },
      ],
    },
  };
}

export default async function CategoryDetailPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const { slug } = await params;
  const resolvedParams = await searchParams;

  const [category, allCategories, allProducts] = await Promise.all([
    getCategoryBySlug(slug),
    getDynamicCollections(),
    getAllCatalogProducts(),
  ]);

  if (!category) {
    notFound();
  }

  const filters: ProductFilterState = {
    category: category.slug || slug,
    sort: resolvedParams.sort || "featured",
    size: resolvedParams.size,
    color: resolvedParams.color,
    minPrice: resolvedParams.minPrice ? Number(resolvedParams.minPrice) : undefined,
    maxPrice: resolvedParams.maxPrice ? Number(resolvedParams.maxPrice) : undefined,
  };

  const products = await getProducts(filters);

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
      {/* Category Header Banner */}
      <div className="relative bg-[#3b0305] text-white overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <Image
            src={category.image}
            alt={category.name}
            fill
            sizes="100vw"
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#3b0305] via-[#3b0305]/90 to-[#3b0305]/50" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="[&_nav_ol]:text-white/75 [&_nav_a]:text-white/80 [&_nav_a:hover]:text-white [&_nav_span]:text-white [&_svg]:text-white/60">
            <Breadcrumb
              items={[
                { label: "Categories", href: "/categories" },
                { label: category.name },
              ]}
            />
          </div>
          <div className="mt-3 space-y-2 max-w-2xl">
            <span className="text-[11px] uppercase tracking-[0.25em] font-bold text-white/80">
              Collection
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
              {category.name}
            </h1>
            <p className="text-xs sm:text-sm text-white/85 leading-relaxed pt-1">
              {category.description}
            </p>
          </div>
        </div>
      </div>

      {/* Main Filter & Grid Section */}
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
            activeCategorySlug={category.slug}
            categories={allCategories}
            availableSizes={availableSizes}
            availableColors={availableColors}
          >
            <ProductGrid
              products={products}
              columns={4}
              emptyMessage={`No products found in ${category.name} matching your active filters.`}
            />
          </ProductFilters>
        </Suspense>
      </div>
    </div>
  );
}
