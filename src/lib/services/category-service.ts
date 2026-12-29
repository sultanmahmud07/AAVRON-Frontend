import { getStorefrontApiUrl, getStorefrontVendorParams } from "@/lib/api-config";
import { Category } from "@/types/category";
import { getStorefrontCms } from "./cms-service";

const SMART_COLLECTIONS: Record<string, Omit<Category, "id" | "image">> = {
  "new-arrivals": {
    name: "New Arrivals",
    slug: "new-arrivals",
    description: "Fresh seasonal drops and latest releases direct from our studio.",
    itemCount: 0,
    featured: true,
    tagline: "Latest Studio Releases",
    badge: "NEW DROP",
  },
  "new-collection": {
    name: "New Collection",
    slug: "new-collection",
    description: "Newly released silhouettes curated for this season.",
    itemCount: 0,
    featured: true,
    tagline: "Seasonal Capsule",
    badge: "NEW",
  },
  "best-sellers": {
    name: "Best Sellers",
    slug: "best-sellers",
    description: "Our highest-demand pieces trusted by customers across the country.",
    itemCount: 0,
    featured: true,
    tagline: "Customer Favorites",
    badge: "TOP RATED",
  },
  trending: {
    name: "Trending Now",
    slug: "trending",
    description: "Popular essentials trending right now in our catalog.",
    itemCount: 0,
    featured: true,
    tagline: "Popular Picks",
    badge: "TRENDING",
  },
  featured: {
    name: "Featured Collection",
    slug: "featured",
    description: "Hand-picked featured products from our curated collection.",
    itemCount: 0,
    featured: true,
    tagline: "Curated Selection",
    badge: "FEATURED",
  },
  "special-offers": {
    name: "Special Offers",
    slug: "special-offers",
    description: "Limited-time promotional pricing, seasonal markdowns, and exclusive value deals.",
    itemCount: 0,
    featured: true,
    tagline: "Exclusive Deals & Markdowns",
    badge: "OFFER",
  },
  offers: {
    name: "Special Offers",
    slug: "offers",
    description: "Limited-time promotional pricing and exclusive store deals.",
    itemCount: 0,
    featured: true,
    tagline: "Exclusive Deals",
    badge: "OFFER",
  },
  sale: {
    name: "Sale Collection",
    slug: "sale",
    description: "Discounted apparel and accessories available while stock lasts.",
    itemCount: 0,
    featured: true,
    tagline: "Limited Time Savings",
    badge: "SALE",
  },
};

function slugToTitle(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function normalizeApiCategory(raw: Record<string, unknown>): Category {
  const name = String(raw.name || "");
  return {
    id: String(raw._id || raw.id || ""),
    name,
    slug: String(raw.slug || ""),
    description: String(
      raw.description || raw.tagline || `Explore our ${name} collection.`
    ),
    image: String(raw.image || raw.thumbnail || "/images/banners/banner-1.png"),
    itemCount: Number(raw.itemCount || 0),
    featured: Boolean(raw.featured),
    tagline: typeof raw.tagline === "string" ? raw.tagline : undefined,
    badge: typeof raw.badge === "string" ? raw.badge : undefined,
    startingPrice: raw.startingPrice ? Number(raw.startingPrice) : undefined,
  };
}

export async function getCategories(): Promise<Category[]> {
  const apiUrl = getStorefrontApiUrl();
  const { vendorId } = getStorefrontVendorParams();

  try {
    const params = new URLSearchParams({
      status: "Active",
      limit: "100",
      sort: "createdAt",
    });
    if (vendorId) params.set("vendor", vendorId);

    const res = await fetch(`${apiUrl}/category?${params.toString()}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as { data?: Record<string, unknown>[] };
    if (Array.isArray(json?.data)) {
      return json.data.map(normalizeApiCategory);
    }
    return [];
  } catch {
    return [];
  }
}

/**
 * Combines live DB categories with custom CMS featured/navbar category entries
 * so /categories lists every collection configured in the dashboard CMS.
 */
export async function getDynamicCollections(): Promise<Category[]> {
  const [dbCategories, cms] = await Promise.all([getCategories(), getStorefrontCms()]);
  const seenSlugs = new Set(dbCategories.map((c) => c.slug.toLowerCase()));
  const extras: Category[] = [];

  const cmsFeatured = (cms.featuredCategories?.items || [])
    .filter((item) => item.isVisible !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  for (const item of cmsFeatured) {
    const slug = (item.slug || "").trim().toLowerCase();
    if (!slug || seenSlugs.has(slug)) continue;
    seenSlugs.add(slug);
    extras.push({
      id: item.id || `cms-${slug}`,
      name: item.name,
      slug,
      description: item.tagline || `Explore our ${item.name} collection.`,
      image: item.image || dbCategories[0]?.image || "/images/banners/banner-1.png",
      itemCount: 0,
      featured: true,
      tagline: item.tagline,
      badge: item.badge || undefined,
      startingPrice: item.startingPrice,
    });
  }

  for (const nav of cms.navbar?.items || []) {
    if (nav.isVisible === false) continue;
    if (!nav.href.startsWith("/categories/")) continue;
    const slug = nav.href.replace(/^\/categories\//, "").split(/[/?#]/)[0]?.toLowerCase();
    if (!slug || seenSlugs.has(slug)) continue;
    seenSlugs.add(slug);
    const smart = SMART_COLLECTIONS[slug];
    extras.push({
      id: `nav-${slug}`,
      name: nav.label || smart?.name || slugToTitle(slug),
      slug,
      description:
        smart?.description || `Explore our ${nav.label || slugToTitle(slug)} collection.`,
      image: dbCategories[0]?.image || "/images/banners/banner-1.png",
      itemCount: 0,
      featured: true,
      tagline: smart?.tagline,
      badge: smart?.badge,
    });
  }

  return [...dbCategories, ...extras];
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const normalizedSlug = decodeURIComponent(slug).trim().toLowerCase();
  const apiUrl = getStorefrontApiUrl();
  const { vendorId } = getStorefrontVendorParams();

  // 1. Exact API lookup on active DB categories
  try {
    const qs = vendorId ? `?vendor=${encodeURIComponent(vendorId)}` : "";
    const res = await fetch(
      `${apiUrl}/category/${encodeURIComponent(normalizedSlug)}${qs}`,
      {
        cache: "no-store",
        signal: AbortSignal.timeout(4000),
      }
    );
    if (res.ok) {
      const json = (await res.json()) as { data?: Record<string, unknown> };
      if (json?.data && (json.data._id || json.data.slug)) {
        return normalizeApiCategory(json.data);
      }
    }
  } catch {
    // Fall through to dynamic resolvers
  }

  // 2. Match against DB categories + CMS dynamic collections
  const [dbCategories, cms] = await Promise.all([getCategories(), getStorefrontCms()]);
  const exactDb = dbCategories.find((c) => c.slug.toLowerCase() === normalizedSlug);
  if (exactDb) return exactDb;

  const cmsFeat = (cms.featuredCategories?.items || []).find(
    (item) => (item.slug || "").toLowerCase() === normalizedSlug
  );
  const cmsNav = (cms.navbar?.items || []).find(
    (item) => item.href.toLowerCase() === `/categories/${normalizedSlug}`
  );
  const smart = SMART_COLLECTIONS[normalizedSlug];

  if (cmsFeat || cmsNav || smart) {
    return {
      id: cmsFeat?.id || cmsNav?.id || `dynamic-${normalizedSlug}`,
      name: cmsFeat?.name || cmsNav?.label || smart?.name || slugToTitle(normalizedSlug),
      slug: normalizedSlug,
      description:
        smart?.description ||
        cmsFeat?.tagline ||
        `Explore our ${cmsFeat?.name || cmsNav?.label || slugToTitle(normalizedSlug)} selection.`,
      image:
        cmsFeat?.image || dbCategories[0]?.image || "/images/banners/banner-1.png",
      itemCount: 0,
      featured: true,
      tagline: cmsFeat?.tagline || smart?.tagline,
      badge: cmsFeat?.badge || smart?.badge,
      startingPrice: cmsFeat?.startingPrice,
    };
  }

  // 3. Fuzzy match to an active DB category slug (e.g. "hoodies" -> "heavyweight-hoodies")
  const fuzzyDb = dbCategories.find(
    (c) =>
      c.slug.toLowerCase().includes(normalizedSlug) ||
      c.name.toLowerCase().includes(normalizedSlug.replace(/-/g, " "))
  );
  if (fuzzyDb) return fuzzyDb;

  // 4. Generic dynamic category fallback so any navbar/banner link renders dynamically
  return {
    id: `dynamic-${normalizedSlug}`,
    name: slugToTitle(normalizedSlug),
    slug: normalizedSlug,
    description: `Browse products matching ${slugToTitle(normalizedSlug)}.`,
    image: dbCategories[0]?.image || "/images/banners/banner-1.png",
    itemCount: 0,
    featured: false,
  };
}
