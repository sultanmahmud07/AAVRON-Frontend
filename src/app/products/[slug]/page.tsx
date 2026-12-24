import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductBySlug, getRelatedProducts, getProducts } from "@/lib/services/product-service";
import { ProductDetailView } from "@/components/product/product-detail-view";
import { ProductGrid } from "@/components/product/product-grid";
import { SectionHeading } from "@/components/common/section-heading";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { ProductJsonLd } from "@/components/common/json-ld";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({
    slug: p.slug,
  }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return { title: "Product Not Found" };
  }

  const metaTitle = product.metaTitle || `${product.name} | ARVYNO`;
  const metaDescription = product.metaDescription || product.description || product.shortDescription;
  const ogTitle = product.ogTitle || `${product.name} — ARVYNO`;
  const ogDescription = product.ogDescription || metaDescription;
  const ogImage = product.ogImage || product.images[0];
  const imageAlt = product.imageAltText || product.name;

  return {
    title: metaTitle,
    description: metaDescription,
    ...(product.metaKeywords && product.metaKeywords.length > 0
      ? { keywords: product.metaKeywords }
      : {}),
    ...(product.canonicalUrl
      ? { alternates: { canonical: product.canonicalUrl } }
      : {}),
    ...(product.noIndex ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      images: ogImage
        ? [
            {
              url: ogImage,
              width: 1200,
              height: 630,
              alt: imageAlt,
            },
          ]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: product.shortDescription || metaDescription,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = await getRelatedProducts(
    product.id,
    product.categorySlug,
    4
  );

  return (
    <div className="min-h-screen bg-white pb-20">
      <ProductJsonLd product={product} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5">
        <Breadcrumb
          items={[
            { label: "Shop", href: "/products" },
            {
              label: product.category,
              href: `/categories/${product.categorySlug}`,
            },
            { label: product.name },
          ]}
        />

        <div className="mt-4">
          <ProductDetailView product={product} />
        </div>

        {relatedProducts.length > 0 && (
          <div className="mt-20 pt-12 border-t border-gray-200">
            <SectionHeading
              subtitle="Recommendations"
              title="You May Also Like"
              description="Complementary silhouettes designed to pair effortlessly with this piece."
              viewAllHref={`/categories/${product.categorySlug}`}
              viewAllLabel={`Explore All ${product.category}`}
            />
            <ProductGrid products={relatedProducts} />
          </div>
        )}
      </div>
    </div>
  );
}
