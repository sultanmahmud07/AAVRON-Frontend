import { getStorefrontApiUrl, getStorefrontVendorParams } from "@/lib/api-config";

export interface StorefrontBlogPost {
  _id: string;
  title: string;
  slug: string;
  categoryName?: string;
  description: string;
  content: string;
  thumbnail?: string;
  metaTitle?: string;
  metaDescription?: string;
  tags?: string[];
  readTime?: number;
  views?: number;
  isPublished?: boolean;
  createdAt: string;
  updatedAt: string;
}

export async function getPublishedBlogs(limit = 24): Promise<StorefrontBlogPost[]> {
  const apiUrl = getStorefrontApiUrl();
  const { vendorId, vendorSlug } = getStorefrontVendorParams();

  try {
    const query = new URLSearchParams({
      limit: String(limit),
      sort: "-createdAt",
    });
    if (vendorId) query.set("vendor", vendorId);
    if (vendorSlug) query.set("vendorSlug", vendorSlug);

    const res = await fetch(`${apiUrl}/blog?${query.toString()}`, {
      cache: "no-store",
      headers: vendorId ? { "x-vendor-id": vendorId } : undefined,
    });
    if (!res.ok) return [];
    const json = (await res.json()) as { data?: StorefrontBlogPost[] };
    return Array.isArray(json.data)
      ? json.data.filter((b) => b.isPublished !== false)
      : [];
  } catch {
    return [];
  }
}

export async function getBlogBySlug(slug: string): Promise<StorefrontBlogPost | null> {
  const apiUrl = getStorefrontApiUrl();
  try {
    const res = await fetch(`${apiUrl}/blog/${encodeURIComponent(slug)}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      data?: { data?: StorefrontBlogPost } | StorefrontBlogPost;
    };
    const nested = json.data && "data" in json.data ? json.data.data : json.data;
    return (nested as StorefrontBlogPost) || null;
  } catch {
    return null;
  }
}
