import { getTrendingProducts, getNewArrivals, getBestSellers } from "@/lib/services/product-service";
import { HeroSection } from "@/components/home/hero-section";
import { FeaturedCategories } from "@/components/home/featured-categories";
import { BrandStatement } from "@/components/home/brand-statement";
import { PromoBanner } from "@/components/home/promo-banner";
import { SocialGallery } from "@/components/home/social-gallery";
import { NewsletterSection } from "@/components/home/newsletter-section";
import { ProductSliderSection } from "@/components/home/product-slider-section";
import { CuratedTabSlider } from "@/components/home/curated-tab-slider";
import { OrganizationJsonLd, WebSiteJsonLd } from "@/components/common/json-ld";

export default async function HomePage() {
  const [trendingProducts, newArrivals, bestSellers] = await Promise.all([
    getTrendingProducts(8),
    getNewArrivals(8),
    getBestSellers(8),
  ]);

  return (
    <>
      <OrganizationJsonLd />
      <WebSiteJsonLd />

      {/* 1. Full-Width Hero Banner Slider */}
      <HeroSection />

      {/* 2. Featured Collection Cards */}
      <FeaturedCategories />

      {/* 3. Tabbed Curated Products Slider */}
      <CuratedTabSlider
        trendingProducts={trendingProducts}
        newArrivals={newArrivals}
        bestSellers={bestSellers}
      />

      {/* 4. Dedicated Trending Now Slider */}
      <ProductSliderSection
        subtitle="Popular Essentials"
        title="Trending Now"
        description="Most in-demand silhouettes defining contemporary streetwear this season."
        viewAllHref="/products?sort=trending"
        viewAllLabel="Explore All Trending"
        products={trendingProducts}
        sectionBg="bg-white"
        autoPlayInterval={4400}
      />

      {/* 5. Promotional Capsule Banner */}
      <PromoBanner />

      {/* 6. Dedicated New Arrivals Slider */}
      <ProductSliderSection
        subtitle="Latest Drop"
        title="New Arrivals"
        description="Fresh drop shoulder fits, mineral acid wash tees, and heavyweight fleece releases."
        viewAllHref="/categories/new-arrivals"
        viewAllLabel="View All New Drops"
        products={newArrivals}
        sectionBg="bg-[#fafafa]"
        hasBorder={true}
        autoPlayInterval={4900}
      />

      {/* 7. Dedicated Best Sellers Slider */}
      <ProductSliderSection
        subtitle="Customer Favorites"
        title="Signature Best Sellers"
        description="Customer-favorite pieces praised for fabric weight and everyday comfort."
        viewAllHref="/categories/best-sellers"
        viewAllLabel="View All Best Sellers"
        products={bestSellers}
        sectionBg="bg-white"
        autoPlayInterval={5400}
      />

      {/* 8. Brand Manifesto Section */}
      <BrandStatement />

      {/* 9. Community Lookbook Grid */}
      <SocialGallery />

      {/* 10. Newsletter Section */}
      <NewsletterSection />
    </>
  );
}
