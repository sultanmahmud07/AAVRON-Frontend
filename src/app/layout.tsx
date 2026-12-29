import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Navbar } from "@/components/layout/navbar";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { getStorefrontCms } from "@/lib/services/cms-service";
import { getCategories } from "@/lib/services/category-service";
import { Footer } from "@/components/layout/footer";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { SearchOverlay } from "@/components/search/search-overlay";
import { FloatingActions } from "@/components/common/floating-actions";
import { Providers } from "@/components/providers";
import { OrganizationJsonLd, WebSiteJsonLd } from "@/components/common/json-ld";
import { MetaPixel } from "@/components/analytics/meta-pixel";
import { GoogleTagManager } from "@/components/analytics/google-tag-manager";
import { GoogleAnalytics } from "@/components/analytics/google-analytics";

const jakartaSans = localFont({
  src: "./fonts/plus-jakarta-sans-latin.woff2",
  variable: "--font-jakarta",
  display: "swap",
  weight: "300 800",
});

const oswald = localFont({
  src: "./fonts/oswald-latin.woff2",
  variable: "--font-oswald",
  display: "swap",
  weight: "400 700",
});

export const viewport: Viewport = {
  themeColor: "#3b0305",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.arvynobd.com"),
  title: {
    default: "ARVYNO — Wear Your Identity | Premium Apparel & Streetwear",
    template: "%s | ARVYNO",
  },
  description:
    "ARVYNO offers premium drop shoulder tees, heavyweight hoodies, acid wash collections, and baggy pants. Crafted with precision for those who dress with purpose.",
  keywords: [
    "ARVYNO",
    "ARVYNO Fashion",
    "ARVYNO BD",
    "Streetwear Bangladesh",
    "Wear Your Identity",
    "Drop Shoulder T-Shirts Bangladesh",
    "Heavyweight Hoodies BD",
    "Baggy Pants Bangladesh",
    "Cash on Delivery Bangladesh Clothing",
  ],
  authors: [{ name: "ARVYNO" }],
  creator: "ARVYNO",
  publisher: "ARVYNO",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: "./",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://www.arvynobd.com",
    title: "ARVYNO — Wear Your Identity",
    description:
      "Premium essentials and streetwear apparel designed for those who dress with purpose. Free delivery nationwide over ৳3,000.",
    siteName: "ARVYNO",
    images: [
      {
        url: "/images/banners/hero-banner.png",
        width: 1200,
        height: 630,
        alt: "ARVYNO — Wear Your Identity",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ARVYNO — Wear Your Identity",
    description: "Premium fashion essentials crafted with precision.",
    images: ["/images/banners/hero-banner.png"],
  },
  icons: {
    icon: "/images/logo/arvyno-logo.png",
    apple: "/images/logo/arvyno-logo.png",
  },
  manifest: "/manifest.json",
  verification: {
    google: "8mBV51rwtbjn2mY-bb0LcUoIWvIGtCL-JdDXGXbb09Y",
    other: {
      "facebook-domain-verification": "c8jjf4brzjlg78tutknmcerfs2iia8",
    },
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [cms, categories] = await Promise.all([
    getStorefrontCms(),
    getCategories(),
  ]);

  return (
    <html
      lang="en"
      className={`${jakartaSans.variable} ${oswald.variable} scroll-smooth antialiased`}
    >
      <body className="min-h-screen bg-white text-neutral-900 font-sans flex flex-col selection:bg-[#3b0305] selection:text-white">
        {/* Analytics & Tracking (Meta Pixel, Google Tag Manager & Google Analytics) */}
        <MetaPixel />
        <GoogleTagManager />
        <GoogleAnalytics />

        <Providers freeDeliveryThreshold={cms.announcementBar.freeDeliveryThreshold}>
          <OrganizationJsonLd />
          <WebSiteJsonLd />
          <AnnouncementBar
            enabled={cms.announcementBar.enabled}
            text={cms.announcementBar.text}
          />
          <Navbar cms={cms} categories={categories} />
          <main className="flex-1 w-full bg-white">{children}</main>
          <Footer cms={cms} categories={categories} />
          <CartDrawer />
          <SearchOverlay categories={categories} />
          <FloatingActions />
        </Providers>
      </body>
    </html>
  );
}
