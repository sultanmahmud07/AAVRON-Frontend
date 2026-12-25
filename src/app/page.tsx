import {
  getAllCatalogProducts,
  resolveSectionProducts,
} from "@/lib/services/product-service";
import { getStorefrontCms } from "@/lib/services/cms-service";
import { getCategories } from "@/lib/services/category-service";
import { HeroSection } from "@/components/home/hero-section";
import { FeaturedCategories } from "@/components/home/featured-categories";
import { BrandStatement } from "@/components/home/brand-statement";
import { PromoBanner } from "@/components/home/promo-banner";
import { SocialGallery } from "@/components/home/social-gallery";
import { NewsletterSection } from "@/components/home/newsletter-section";
import { ProductSliderSection } from "@/components/home/product-slider-section";
import { CuratedTabSlider } from "@/components/home/curated-tab-slider";
import { OrganizationJsonLd, WebSiteJsonLd } from "@/components/common/json-ld";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [cms, allProducts, categories] = await Promise.all([
    getStorefrontCms(),
    getAllCatalogProducts(),
    getCategories(),
  ]);

  const flaggedTrending = allProducts.filter((p) => p.isTrending).slice(0, 8);
  const flaggedNew = allProducts.filter((p) => p.isNew).slice(0, 8);
  const flaggedBest = allProducts.filter((p) => p.isBestSeller).slice(0, 8);

  const hasAnyFlagged =
    flaggedTrending.length > 0 ||
    flaggedNew.length > 0 ||
    flaggedBest.length > 0;

  // If products exist in DB but none are flagged yet, surface latest catalog products cleanly
  const trendingProducts = flaggedTrending;
  const newArrivals =
    flaggedNew.length > 0
      ? flaggedNew
      : !hasAnyFlagged
        ? allProducts.slice(0, 8)
        : [];
  const bestSellers = flaggedBest;

  const orderedSections = [...(cms.homeSections || [])]
    .filter((s) => s.isVisible !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <>
      <OrganizationJsonLd />
      <WebSiteJsonLd />

      {orderedSections.map((section) => {
        switch (section.type) {
          case "hero":
            return <HeroSection key={section.id} slides={cms.heroBanners} />;

          case "featured_categories":
            return (
              <FeaturedCategories
                key={section.id}
                config={cms.featuredCategories}
                categories={categories}
              />
            );

          case "curated_tabs":
            return (
              <CuratedTabSlider
                key={section.id}
                trendingProducts={trendingProducts}
                newArrivals={newArrivals}
                bestSellers={bestSellers}
              />
            );

          case "product_slider": {
            const sectionProducts = resolveSectionProducts(allProducts, section);
            if (sectionProducts.length === 0) return null;
            return (
              <ProductSliderSection
                key={section.id}
                subtitle={section.subtitle}
                title={section.title || "Featured Collection"}
                description={section.description}
                viewAllHref={section.viewAllHref}
                viewAllLabel={section.viewAllLabel}
                products={sectionProducts}
                sectionBg={section.sectionBg === "gray" ? "bg-[#fafafa]" : "bg-white"}
                hasBorder={Boolean(section.hasBorder)}
                autoPlayInterval={section.autoPlayInterval || 4800}
              />
            );
          }

          case "promo_banner":
            return <PromoBanner key={section.id} config={cms.promoBanner} />;

          case "brand_statement":
            return <BrandStatement key={section.id} />;

          case "social_gallery":
            return (
              <SocialGallery
                key={section.id}
                config={section}
                fallbackProducts={allProducts}
              />
            );

          case "newsletter":
            return <NewsletterSection key={section.id} />;

          default:
            return null;
        }
      })}
    </>
  );
}
