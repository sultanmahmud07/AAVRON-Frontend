import {
  getAllCatalogProducts,
  resolveSectionProducts,
} from "@/lib/services/product-service";
import { getStorefrontCms } from "@/lib/services/cms-service";
import { getCategories } from "@/lib/services/category-service";
import { HeroSection } from "@/components/home/hero-section";
import { RunwayHeroSection } from "@/components/home/runway-hero-section";
import { FeaturedCategories } from "@/components/home/featured-categories";
import { BrandStatement } from "@/components/home/brand-statement";
import { PromoBanner } from "@/components/home/promo-banner";
import { SocialGallery } from "@/components/home/social-gallery";
import { NewsletterSection } from "@/components/home/newsletter-section";
import { ProductSliderSection } from "@/components/home/product-slider-section";
import {
  CuratedTabSlider,
  ResolvedCuratedTab,
} from "@/components/home/curated-tab-slider";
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

  const productIdSet = new Set(allProducts.map((p) => p.id));
  const productSlugSet = new Set(allProducts.map((p) => p.slug));
  const hasRealRunwayLooks =
    cms.runwayHero?.enabled !== false &&
    (cms.runwayHero?.looks || []).some(
      (look) =>
        look.isActive !== false &&
        Boolean(look.modelImage) &&
        (look.items || []).some(
          (item) =>
            (item.productId &&
              (productIdSet.has(item.productId) ||
                productSlugSet.has(item.productId))) ||
            (item.productSlug && productSlugSet.has(item.productSlug))
        )
    );

  const hasExplicitHeroSlot = (cms.homeSections || []).some(
    (s) => s.type === "runway_hero" || s.type === "hero"
  );
  const hasExplicitCategoriesSlot = (cms.homeSections || []).some(
    (s) => s.type === "featured_categories"
  );
  const hasExplicitPromoBannerSlot = (cms.homeSections || []).some(
    (s) => s.type === "promo_banner"
  );
  const hasExplicitBrandStatementSlot = (cms.homeSections || []).some(
    (s) => s.type === "brand_statement"
  );
  const hasExplicitNewsletterSlot = (cms.homeSections || []).some(
    (s) => s.type === "newsletter"
  );
  const hasExplicitRunwaySection = orderedSections.some(
    (s) => s.type === "runway_hero"
  );
  const useRunwayForHeroSlot = !hasExplicitRunwaySection && hasRealRunwayLooks;
  const shouldPrependRunwayHero = hasRealRunwayLooks && !hasExplicitHeroSlot;
  const shouldRenderDefaultCategories =
    !hasExplicitCategoriesSlot &&
    (categories.length > 0 || (cms.featuredCategories?.items || []).length > 0);

  const renderCmsSection = (section: (typeof orderedSections)[number]) => {
    switch (section.type) {
      case "runway_hero":
        if (!hasRealRunwayLooks) return null;
        return (
          <RunwayHeroSection
            key={section.id}
            cmsRunway={cms.runwayHero}
            products={allProducts}
          />
        );

      case "hero":
        if (useRunwayForHeroSlot) {
          return (
            <RunwayHeroSection
              key={section.id}
              cmsRunway={cms.runwayHero}
              products={allProducts}
            />
          );
        }
        return <HeroSection key={section.id} slides={cms.heroBanners} />;

      case "featured_categories":
        return (
          <FeaturedCategories
            key={section.id}
            config={cms.featuredCategories}
            categories={categories}
          />
        );

      case "curated_tabs": {
        const configuredTabs: ResolvedCuratedTab[] | undefined =
          section.tabs && section.tabs.length > 0
            ? [...section.tabs]
                .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                .map((tab) => {
                  const resolvedProds = resolveSectionProducts(allProducts, {
                    ...section,
                    sourceType: tab.sourceType,
                    categorySlug: tab.categorySlug,
                    productIds: tab.productIds,
                    limit: tab.limit || 8,
                  });
                  const defaultHref =
                    tab.sourceType === "category" && tab.categorySlug
                      ? `/categories/${tab.categorySlug}`
                      : tab.sourceType === "trending"
                        ? "/products?sort=trending"
                        : tab.sourceType === "new_arrivals"
                          ? "/categories/new-arrivals"
                          : tab.sourceType === "best_sellers"
                            ? "/categories/best-sellers"
                            : "/products";

                  return {
                    id: tab.id,
                    label: tab.label,
                    title: tab.title || section.title || tab.label,
                    subtitle:
                      tab.subtitle || section.subtitle || "Curated Picks",
                    viewAllLabel:
                      tab.viewAllLabel || `View All ${tab.label}`,
                    viewAllHref: tab.viewAllHref || defaultHref,
                    sourceType: tab.sourceType,
                    products: resolvedProds,
                  };
                })
            : undefined;

        return (
          <CuratedTabSlider
            key={section.id}
            tabs={configuredTabs}
            sectionTitle={section.title}
            sectionSubtitle={section.subtitle}
            trendingProducts={trendingProducts}
            newArrivals={newArrivals}
            bestSellers={bestSellers}
          />
        );
      }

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
        return (
          <BrandStatement
            key={section.id}
            brandName={cms.navbar?.brandName}
            config={section}
          />
        );

      case "social_gallery":
        return (
          <SocialGallery
            key={section.id}
            config={section}
            fallbackProducts={allProducts}
          />
        );

      case "newsletter":
        return (
          <NewsletterSection
            key={section.id}
            brandName={cms.navbar?.brandName}
            vendorId={cms.vendorId}
            branchId={cms.branchId}
            config={section}
          />
        );

      default:
        return null;
    }
  };

  const renderedDynamicSections = orderedSections
    .map(renderCmsSection)
    .filter((node): node is React.ReactElement => node !== null);
  const dynamicMidIndex = Math.ceil(renderedDynamicSections.length / 2);

  return (
    <>
      <OrganizationJsonLd />
      <WebSiteJsonLd />

      {shouldPrependRunwayHero && (
        <RunwayHeroSection cmsRunway={cms.runwayHero} products={allProducts} />
      )}

      {shouldRenderDefaultCategories && (
        <FeaturedCategories
          config={cms.featuredCategories}
          categories={categories}
        />
      )}

      {renderedDynamicSections.slice(0, dynamicMidIndex)}

      {!hasExplicitPromoBannerSlot && cms.promoBanner?.isActive !== false && (
        <PromoBanner config={cms.promoBanner} />
      )}

      {!hasExplicitBrandStatementSlot && (
        <BrandStatement brandName={cms.navbar?.brandName} />
      )}

      {renderedDynamicSections.slice(dynamicMidIndex)}

      {!hasExplicitNewsletterSlot && (
        <NewsletterSection
          brandName={cms.navbar?.brandName}
          vendorId={cms.vendorId}
          branchId={cms.branchId}
        />
      )}
    </>
  );
}
