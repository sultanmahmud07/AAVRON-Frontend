const DEFAULT_DEV_API_URL = "http://localhost:9000/api/v1";

export function getStorefrontApiUrl(): string {
  const configured =
    process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || "";
  if (configured.trim()) {
    return configured.trim().replace(/\/$/, "");
  }
  return DEFAULT_DEV_API_URL;
}

export function getStorefrontVendorParams(): {
  vendorId: string;
  vendorSlug: string;
} {
  return {
    vendorId: (process.env.NEXT_PUBLIC_VENDOR_ID || "").trim(),
    vendorSlug: (process.env.NEXT_PUBLIC_VENDOR_SLUG || "").trim(),
  };
}
