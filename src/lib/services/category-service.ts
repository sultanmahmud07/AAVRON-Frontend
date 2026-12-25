import { getStorefrontApiUrl, getStorefrontVendorParams } from "@/lib/api-config";
import { Category } from "@/types/category";

const SMART_COLLECTIONS: Record<string, Omit<Category, "id" | "image">> = {
  "new-arrivals": {
    name: "New Arrivals",
    slug: "new-arrivals",
    description:
      "Fresh seasonal drops and latest releases direct from our studio.",
    itemCount: 0,
    featured: true,
    tagline: "Latest Studio Releases",
    badge: "NEW DROP",
  },
  "best-sellers": {
    name: "Best Sellers",
    slug: "best-sellers",
    description:
      "Our highest-demand pieces trusted by customers across the country.",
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
};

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

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const normalizedSlug = slug.trim().toLowerCase();
  const apiUrl = getStorefrontApiUrl();
  const { vendorId } = getStorefrontVendorParams();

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
    // Fall through to list or smart collections
  }

  const all = await getCategories();
  const matched = all.find(
    (c) => c.slug.toLowerCase() === normalizedSlug
  );
  if (matched) return matched;

  const smart = SMART_COLLECTIONS[normalizedSlug];
  if (smart) {
    return {
      id: `smart-${normalizedSlug}`,
      ...smart,
      image: all[0]?.image || "/images/banners/banner-1.png",
    };
  }

  return null;
}
