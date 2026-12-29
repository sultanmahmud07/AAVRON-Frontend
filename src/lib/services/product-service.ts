import { getStorefrontApiUrl, getStorefrontVendorParams } from "@/lib/api-config";
import { Product, ProductFilterState } from "@/types/product";
import type { StorefrontCmsHomeSection } from "./cms-service";

export function normalizeApiProduct(raw: Record<string, unknown>): Product {
  const brandObj =
    raw.brand && typeof raw.brand === "object"
      ? (raw.brand as Record<string, unknown>)
      : null;

  const images =
    Array.isArray(raw.images) && raw.images.length > 0
      ? (raw.images as string[]).filter(
          (img) => typeof img === "string" && img.trim().length > 0
        )
      : [];

  return {
    id: String(raw._id || raw.id || ""),
    slug: String(raw.slug || ""),
    name: String(raw.name || ""),
    subtitle: typeof raw.subtitle === "string" ? raw.subtitle : undefined,
    sku: typeof raw.sku === "string" ? raw.sku : undefined,
    brandName:
      typeof raw.brandName === "string" && raw.brandName
        ? raw.brandName
        : typeof brandObj?.name === "string"
          ? brandObj.name
          : undefined,
    unit: typeof raw.unit === "string" ? raw.unit : undefined,
    description: String(raw.description || raw.shortDescription || ""),
    shortDescription: String(raw.shortDescription || raw.subtitle || ""),
    price: Number(raw.price || 0),
    compareAtPrice: raw.compareAtPrice ? Number(raw.compareAtPrice) : undefined,
    category: String(raw.category || "Collections"),
    categorySlug: String(raw.categorySlug || "collections"),
    images: images.length > 0 ? images : ["/images/banners/banner-1.png"],
    colors: Array.isArray(raw.colors) ? (raw.colors as Product["colors"]) : [],
    sizes: Array.isArray(raw.sizes) ? (raw.sizes as string[]) : [],
    stock: Number(raw.stock || 0),
    rating: Number(raw.rating || 0),
    reviewCount: Number(raw.reviewCount || 0),
    tags: Array.isArray(raw.tags) ? (raw.tags as string[]) : [],
    details: Array.isArray(raw.details) ? (raw.details as string[]) : [],
    fabricCare: Array.isArray(raw.fabricCare) ? (raw.fabricCare as string[]) : [],
    isNew: Boolean(raw.isNew),
    isTrending: Boolean(raw.isTrending),
    isBestSeller: Boolean(raw.isBestSeller),
    isFeatured: Boolean(raw.isFeatured),
    metaTitle: typeof raw.metaTitle === "string" ? raw.metaTitle : undefined,
    metaDescription:
      typeof raw.metaDescription === "string" ? raw.metaDescription : undefined,
    metaKeywords: Array.isArray(raw.metaKeywords)
      ? (raw.metaKeywords as string[])
      : undefined,
    focusKeyword:
      typeof raw.focusKeyword === "string" ? raw.focusKeyword : undefined,
    canonicalUrl:
      typeof raw.canonicalUrl === "string" ? raw.canonicalUrl : undefined,
    ogTitle: typeof raw.ogTitle === "string" ? raw.ogTitle : undefined,
    ogDescription:
      typeof raw.ogDescription === "string" ? raw.ogDescription : undefined,
    ogImage: typeof raw.ogImage === "string" ? raw.ogImage : undefined,
    imageAltText:
      typeof raw.imageAltText === "string" ? raw.imageAltText : undefined,
    noIndex: Boolean(raw.noIndex),
    warrantyType:
      typeof raw.warrantyType === "string" ? raw.warrantyType : undefined,
    warrantyPeriod:
      typeof raw.warrantyPeriod === "string" ? raw.warrantyPeriod : undefined,
    variants: Array.isArray(raw.variants)
      ? (raw.variants as Product["variants"])
      : undefined,
    createdAt: String(raw.createdAt || new Date().toISOString()),
  };
}

export async function getAllCatalogProducts(): Promise<Product[]> {
  const apiUrl = getStorefrontApiUrl();
  const { vendorId } = getStorefrontVendorParams();

  try {
    const qs = vendorId
      ? `?limit=200&status=Active&vendor=${encodeURIComponent(vendorId)}`
      : "?limit=200&status=Active";
    const res = await fetch(`${apiUrl}/product${qs}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as { data?: Record<string, unknown>[] };
    if (Array.isArray(json?.data)) {
      return json.data.map(normalizeApiProduct);
    }
    return [];
  } catch {
    return [];
  }
}

export async function searchCatalogProducts(
  query: string,
  limit = 6,
  signal?: AbortSignal
): Promise<Product[]> {
  const q = query.trim();
  if (!q) return [];

  const apiUrl = getStorefrontApiUrl();
  const { vendorId } = getStorefrontVendorParams();
  const params = new URLSearchParams({
    status: "Active",
    searchTerm: q,
    limit: String(limit),
  });
  if (vendorId) params.set("vendor", vendorId);

  try {
    const res = await fetch(`${apiUrl}/product?${params.toString()}`, {
      cache: "no-store",
      signal: signal || AbortSignal.timeout(4000),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as { data?: Record<string, unknown>[] };
    if (Array.isArray(json?.data)) {
      return json.data.map(normalizeApiProduct);
    }
    return [];
  } catch {
    return [];
  }
}

export function resolveSectionProducts(
  allProducts: Product[],
  section: StorefrontCmsHomeSection
): Product[] {
  const limit = section.limit || 8;
  switch (section.sourceType) {
    case "trending":
      return allProducts.filter((p) => p.isTrending).slice(0, limit);
    case "new_arrivals":
      return allProducts.filter((p) => p.isNew).slice(0, limit);
    case "best_sellers":
      return allProducts.filter((p) => p.isBestSeller).slice(0, limit);
    case "featured":
      return allProducts.filter((p) => p.isFeatured).slice(0, limit);
    case "category": {
      const cat = (section.categorySlug || "").toLowerCase();
      if (!cat) return allProducts.slice(0, limit);
      return allProducts
        .filter(
          (p) =>
            p.categorySlug.toLowerCase() === cat ||
            p.category.toLowerCase() === cat ||
            p.tags.some((t) => t.toLowerCase() === cat)
        )
        .slice(0, limit);
    }
    case "custom": {
      const ids = section.productIds || [];
      if (ids.length === 0) return allProducts.slice(0, limit);
      const mapped = ids
        .map((id) => allProducts.find((p) => p.id === id || p.slug === id))
        .filter((p): p is Product => Boolean(p));
      return mapped.slice(0, limit);
    }
    default:
      return allProducts.slice(0, limit);
  }
}

export async function getProducts(
  filters?: ProductFilterState
): Promise<Product[]> {
  let results = await getAllCatalogProducts();

  if (!filters) return results;

  if (filters.category) {
    const cat = filters.category.toLowerCase().trim();
    if (cat === "new-arrivals" || cat === "new-collection" || cat === "new-drop" || cat === "new-drops") {
      const flagged = results.filter((p) => p.isNew);
      results =
        flagged.length > 0
          ? flagged
          : [...results].sort(
              (a, b) =>
                new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            );
    } else if (cat === "best-sellers" || cat === "bestsellers") {
      results = results.filter((p) => p.isBestSeller);
    } else if (cat === "trending" || cat === "trending-now") {
      results = results.filter((p) => p.isTrending);
    } else if (cat === "featured") {
      results = results.filter((p) => p.isFeatured);
    } else if (
      cat === "special-offers" ||
      cat === "offers" ||
      cat === "deals" ||
      cat === "sale" ||
      cat === "flash-sale"
    ) {
      results = results.filter(
        (p) =>
          (typeof p.compareAtPrice === "number" && p.compareAtPrice > p.price) ||
          p.tags.some((t) =>
            ["offer", "sale", "discount", "special", "deal"].includes(t.toLowerCase())
          )
      );
    } else {
      const catWords = cat.replace(/-/g, " ");
      results = results.filter(
        (p) =>
          p.categorySlug.toLowerCase() === cat ||
          p.category.toLowerCase() === cat ||
          p.categorySlug.toLowerCase().includes(cat) ||
          p.category.toLowerCase().includes(catWords) ||
          p.name.toLowerCase().includes(catWords) ||
          p.tags.some(
            (t) =>
              t.toLowerCase() === cat ||
              t.toLowerCase() === catWords ||
              t.toLowerCase().includes(catWords)
          )
      );
    }
  }

  if (filters.search) {
    const q = filters.search.toLowerCase().trim();
    results = results.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.subtitle || "").toLowerCase().includes(q) ||
        (p.brandName || "").toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)) ||
        p.category.toLowerCase().includes(q)
    );
  }

  if (filters.minPrice !== undefined) {
    results = results.filter((p) => p.price >= (filters.minPrice ?? 0));
  }

  if (filters.maxPrice !== undefined) {
    results = results.filter((p) => p.price <= (filters.maxPrice ?? Infinity));
  }

  if (filters.size) {
    const sizeLower = filters.size.toLowerCase();
    results = results.filter(
      (p) =>
        p.sizes.some((s) => s.toLowerCase() === sizeLower) ||
        (p.variants || []).some(
          (v) => v.optionName.toLowerCase() === sizeLower
        )
    );
  }

  if (filters.color) {
    const colorLower = filters.color.toLowerCase();
    results = results.filter((p) =>
      p.colors.some((c) => c.name.toLowerCase().includes(colorLower))
    );
  }

  if (filters.inStockOnly) {
    results = results.filter((p) => p.stock > 0);
  }

  if (filters.sort) {
    switch (filters.sort) {
      case "newest":
        results.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        break;
      case "price-asc":
        results.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        results.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        results.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case "bestselling":
        results.sort(
          (a, b) => (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0)
        );
        break;
      case "featured":
      default:
        results.sort(
          (a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0)
        );
        break;
    }
  }

  return results;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const apiUrl = getStorefrontApiUrl();
  const { vendorId } = getStorefrontVendorParams();

  try {
    const qs = vendorId ? `?vendor=${encodeURIComponent(vendorId)}` : "";
    const res = await fetch(`${apiUrl}/product/${encodeURIComponent(slug)}${qs}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) {
      const json = (await res.json()) as { data?: Record<string, unknown> };
      if (json?.data && (json.data._id || json.data.slug)) {
        return normalizeApiProduct(json.data);
      }
    }
  } catch {
    // Fall through to catalog search
  }

  const all = await getAllCatalogProducts();
  return all.find((p) => p.slug === slug || p.id === slug) || null;
}

export async function getFeaturedProducts(limit = 4): Promise<Product[]> {
  const all = await getAllCatalogProducts();
  return all.filter((p) => p.isFeatured).slice(0, limit);
}

export async function getTrendingProducts(limit = 8): Promise<Product[]> {
  const all = await getAllCatalogProducts();
  return all.filter((p) => p.isTrending).slice(0, limit);
}

export async function getNewArrivals(limit = 8): Promise<Product[]> {
  const all = await getAllCatalogProducts();
  return all.filter((p) => p.isNew).slice(0, limit);
}

export async function getBestSellers(limit = 8): Promise<Product[]> {
  const all = await getAllCatalogProducts();
  return all.filter((p) => p.isBestSeller).slice(0, limit);
}

export async function getRelatedProducts(
  currentProductId: string,
  categorySlug: string,
  limit = 4
): Promise<Product[]> {
  const apiUrl = getStorefrontApiUrl();
  const { vendorId } = getStorefrontVendorParams();

  const all = await getAllCatalogProducts();
  const current = all.find((p) => p.id === currentProductId);

  if (current?.slug) {
    try {
      const qs = new URLSearchParams({ limit: String(limit) });
      if (vendorId) qs.set("vendor", vendorId);
      const res = await fetch(
        `${apiUrl}/product/related/${encodeURIComponent(current.slug)}?${qs.toString()}`,
        {
          cache: "no-store",
          signal: AbortSignal.timeout(4000),
        }
      );
      if (res.ok) {
        const json = (await res.json()) as { data?: Record<string, unknown>[] };
        if (Array.isArray(json?.data) && json.data.length > 0) {
          return json.data.map(normalizeApiProduct);
        }
      }
    } catch {
      // Fallback to local filter below
    }
  }

  return all
    .filter(
      (p) =>
        p.id !== currentProductId &&
        p.categorySlug.toLowerCase() === categorySlug.toLowerCase()
    )
    .slice(0, limit);
}
