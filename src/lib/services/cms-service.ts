import { getStorefrontApiUrl, getStorefrontVendorParams } from "@/lib/api-config";
import { ANNOUNCEMENT_MESSAGE, BRAND, DELIVERY_CONFIG, NAV_LINKS } from "@/lib/constants";

export type StorefrontCmsSectionType =
  | "hero"
  | "runway_hero"
  | "featured_categories"
  | "curated_tabs"
  | "product_slider"
  | "promo_banner"
  | "brand_statement"
  | "social_gallery"
  | "newsletter";

export interface StorefrontCmsRunwayPinItem {
  id: string;
  slotLabel: string;
  productId?: string;
  productSlug?: string;
  pinX: number;
  pinY: number;
  tag?: string;
}

export interface StorefrontCmsRunwayLook {
  id: string;
  name: string;
  modelImage: string;
  modelImageAlt?: string;
  bundleDiscountPercent?: number;
  items: StorefrontCmsRunwayPinItem[];
  order: number;
  isActive: boolean;
}

export interface StorefrontCmsRunwayHero {
  enabled: boolean;
  title: string;
  subtitle: string;
  autoplay: boolean;
  autoplaySpeed: number;
  accentColor?: string;
  looks: StorefrontCmsRunwayLook[];
}

export type StorefrontCmsProductSourceType =
  | "trending"
  | "new_arrivals"
  | "best_sellers"
  | "featured"
  | "category"
  | "custom";

export interface StorefrontCmsLookbookItem {
  id: string;
  image: string;
  handle?: string;
  caption?: string;
  href?: string;
}

export interface StorefrontCmsCuratedTabItem {
  id: string;
  label: string;
  title?: string;
  subtitle?: string;
  sourceType: StorefrontCmsProductSourceType;
  categorySlug?: string;
  productIds?: string[];
  limit?: number;
  viewAllLabel?: string;
  viewAllHref?: string;
  order: number;
}

export interface StorefrontCmsHomeSection {
  id: string;
  type: StorefrontCmsSectionType;
  title?: string;
  subtitle?: string;
  description?: string;
  viewAllLabel?: string;
  viewAllHref?: string;
  sourceType?: StorefrontCmsProductSourceType;
  categorySlug?: string;
  productIds?: string[];
  limit?: number;
  sectionBg?: "white" | "gray";
  hasBorder?: boolean;
  autoPlayInterval?: number;
  socialHandle?: string;
  socialUrl?: string;
  lookbookItems?: StorefrontCmsLookbookItem[];
  tabs?: StorefrontCmsCuratedTabItem[];
  order: number;
  isVisible: boolean;
}

export interface StorefrontCmsNavbarItem {
  id: string;
  label: string;
  href: string;
  order: number;
  isVisible: boolean;
  isExternal?: boolean;
}

export interface StorefrontCmsHeroBanner {
  id: string;
  eyebrow?: string;
  headline: string;
  subtitle?: string;
  ctaLabel?: string;
  ctaHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  image: string;
  imageAlt?: string;
  order: number;
  isActive: boolean;
}

export interface StorefrontCmsPromoBanner {
  isActive: boolean;
  badgeText?: string;
  headline: string;
  description?: string;
  primaryCtaLabel?: string;
  primaryCtaHref?: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  image: string;
  imageAlt?: string;
  pillars: string[];
}

export interface StorefrontCmsFeaturedCategory {
  id: string;
  name: string;
  slug: string;
  image: string;
  tagline?: string;
  badge?: string;
  startingPrice?: number;
  order: number;
  isVisible: boolean;
}

export interface StorefrontCmsConfig {
  vendorId?: string;
  branchId?: string;
  announcementBar: {
    enabled: boolean;
    freeDeliveryThreshold?: number;
    text: string;
  };
  navbar: {
    brandName: string;
    tagline?: string;
    logo?: string;
    phone?: string;
    items: StorefrontCmsNavbarItem[];
  };
  heroBanners: StorefrontCmsHeroBanner[];
  promoBanner: StorefrontCmsPromoBanner;
  featuredCategories: {
    sectionEyebrow: string;
    sectionTitle: string;
    showAllActiveCategories: boolean;
    items: StorefrontCmsFeaturedCategory[];
  };
  runwayHero?: StorefrontCmsRunwayHero;
  homeSections: StorefrontCmsHomeSection[];
  seo?: {
    metaTitle?: string;
    metaDescription?: string;
    ogImage?: string;
  };
}

export const STATIC_CMS_FALLBACK: StorefrontCmsConfig = {
  announcementBar: {
    enabled: true,
    freeDeliveryThreshold: DELIVERY_CONFIG.freeDeliveryThreshold,
    text: ANNOUNCEMENT_MESSAGE,
  },
  navbar: {
    brandName: BRAND.name,
    tagline: BRAND.tagline,
    logo: "",
    phone: BRAND.contact.phoneDisplay,
    items: NAV_LINKS.map((link, idx) => ({
      id: `default-nav-${idx}`,
      label: link.name,
      href: link.href,
      order: idx,
      isVisible: true,
    })),
  },
  heroBanners: [
    {
      id: "slide-1",
      eyebrow: "WEAR YOUR IDENTITY  •  PREMIUM ESSENTIALS",
      headline: "FEATURED COLLECTION",
      subtitle: "CURATED ARRIVALS & EVERYDAY STAPLES",
      ctaLabel: "SHOP NOW",
      ctaHref: "/products",
      secondaryLabel: "COLLECTIONS",
      secondaryHref: "/categories",
      image: "/images/banners/banner-1.png",
      imageAlt: `${BRAND.name} Featured Collection`,
      order: 0,
      isActive: true,
    },
    {
      id: "slide-2",
      eyebrow: "NEW SEASONAL DROP  •  FACTORY DIRECT QC",
      headline: "SIGNATURE ARCHIVE",
      subtitle: "BUILT FOR QUALITY, STYLE & EVERYDAY PERFORMANCE",
      ctaLabel: "SHOP NOW",
      ctaHref: "/categories/new-arrivals",
      secondaryLabel: "BEST SELLERS",
      secondaryHref: "/categories/best-sellers",
      image: "/images/banners/banner-2.png",
      imageAlt: `${BRAND.name} Seasonal Archive`,
      order: 1,
      isActive: true,
    },
  ],
  promoBanner: {
    isActive: true,
    badgeText: "Featured Capsule",
    headline: "EVERYDAY ESSENTIALS, ELEVATED.",
    description:
      "Explore our signature releases crafted for comfort, durability, and everyday utility with nationwide cash on delivery.",
    primaryCtaLabel: "Shop All Products",
    primaryCtaHref: "/products",
    secondaryCtaLabel: "Browse Collections",
    secondaryCtaHref: "/categories",
    image: "/images/banners/secound-banner-design.png",
    imageAlt: `${BRAND.name} Promotional Banner`,
    pillars: [
      "VERIFIED QUALITY",
      "CURATED ESSENTIALS",
      "DIRECT QC CHECKED",
      "NATIONWIDE COD",
    ],
  },
  featuredCategories: {
    sectionEyebrow: "Curated Categories",
    sectionTitle: "Shop By Collection",
    showAllActiveCategories: true,
    items: [],
  },
  homeSections: [
    {
      id: "sec-hero",
      type: "hero",
      title: "Hero Banner Slider",
      order: 0,
      isVisible: true,
    },
    {
      id: "sec-feat-cats",
      type: "featured_categories",
      title: "Shop By Collection",
      order: 1,
      isVisible: true,
    },
    {
      id: "sec-curated-tabs",
      type: "curated_tabs",
      title: "Trending Now",
      subtitle: "Popular Picks",
      order: 2,
      isVisible: true,
    },
    {
      id: "sec-trending-slider",
      type: "product_slider",
      subtitle: "Popular Essentials",
      title: "Trending Now",
      description:
        "Most in-demand releases and customer favorites this season.",
      viewAllHref: "/products?sort=trending",
      viewAllLabel: "Explore All Trending",
      sourceType: "trending",
      limit: 8,
      sectionBg: "white",
      hasBorder: false,
      autoPlayInterval: 4400,
      order: 3,
      isVisible: true,
    },
    {
      id: "sec-promo-banner",
      type: "promo_banner",
      title: "Promotional Capsule Banner",
      order: 4,
      isVisible: true,
    },
    {
      id: "sec-new-arrivals",
      type: "product_slider",
      subtitle: "Latest Drop",
      title: "New Arrivals",
      description: "Fresh arrivals and latest additions to our catalog.",
      viewAllHref: "/categories/new-arrivals",
      viewAllLabel: "View All New Drops",
      sourceType: "new_arrivals",
      limit: 8,
      sectionBg: "gray",
      hasBorder: true,
      autoPlayInterval: 4900,
      order: 5,
      isVisible: true,
    },
    {
      id: "sec-best-sellers",
      type: "product_slider",
      subtitle: "Customer Favorites",
      title: "Signature Best Sellers",
      description:
        "Customer-favorite pieces praised for quality and everyday performance.",
      viewAllHref: "/categories/best-sellers",
      viewAllLabel: "View All Best Sellers",
      sourceType: "best_sellers",
      limit: 8,
      sectionBg: "white",
      hasBorder: false,
      autoPlayInterval: 5400,
      order: 6,
      isVisible: true,
    },
    {
      id: "sec-brand-statement",
      type: "brand_statement",
      title: "Brand Manifesto",
      order: 7,
      isVisible: true,
    },
    {
      id: "sec-social-gallery",
      type: "social_gallery",
      title: "Styled By The Community",
      subtitle: "Community Lookbook",
      order: 8,
      isVisible: true,
    },
    {
      id: "sec-newsletter",
      type: "newsletter",
      title: "Newsletter",
      order: 9,
      isVisible: true,
    },
  ],
};

export async function getStorefrontCms(): Promise<StorefrontCmsConfig> {
  const apiUrl = getStorefrontApiUrl();
  const { vendorId, vendorSlug } = getStorefrontVendorParams();

  try {
    const params = new URLSearchParams();
    if (vendorId) params.set("vendor", vendorId);
    if (vendorSlug) params.set("vendorSlug", vendorSlug);
    const qs = params.toString() ? `?${params.toString()}` : "";

    const res = await fetch(`${apiUrl}/cms${qs}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return STATIC_CMS_FALLBACK;
    const json = (await res.json()) as {
      data?: Partial<StorefrontCmsConfig> & {
        vendor?: string | { _id?: string };
        branch?: string | { _id?: string };
      };
    };
    if (!json?.data) return STATIC_CMS_FALLBACK;

    const resolvedVendorId =
      typeof json.data.vendor === "string"
        ? json.data.vendor
        : json.data.vendor?._id || vendorId || undefined;
    const resolvedBranchId =
      typeof json.data.branch === "string"
        ? json.data.branch
        : json.data.branch?._id || undefined;

    return {
      vendorId: resolvedVendorId,
      branchId: resolvedBranchId,
      announcementBar:
        json.data.announcementBar || STATIC_CMS_FALLBACK.announcementBar,
      navbar: {
        ...STATIC_CMS_FALLBACK.navbar,
        ...(json.data.navbar || {}),
        items:
          json.data.navbar?.items && json.data.navbar.items.length > 0
            ? json.data.navbar.items
            : STATIC_CMS_FALLBACK.navbar.items,
      },
      heroBanners:
        json.data.heroBanners && json.data.heroBanners.length > 0
          ? json.data.heroBanners
          : STATIC_CMS_FALLBACK.heroBanners,
      promoBanner: json.data.promoBanner || STATIC_CMS_FALLBACK.promoBanner,
      featuredCategories: {
        ...STATIC_CMS_FALLBACK.featuredCategories,
        ...(json.data.featuredCategories || {}),
        items:
          json.data.featuredCategories?.items &&
          json.data.featuredCategories.items.length > 0
            ? json.data.featuredCategories.items
            : STATIC_CMS_FALLBACK.featuredCategories.items,
      },
      runwayHero: json.data.runwayHero,
      homeSections:
        json.data.homeSections && json.data.homeSections.length > 0
          ? json.data.homeSections
          : STATIC_CMS_FALLBACK.homeSections,
      seo: json.data.seo,
    };
  } catch {
    return STATIC_CMS_FALLBACK;
  }
}
