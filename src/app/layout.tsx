import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { QuickViewModal } from "@/components/product/QuickViewModal";
import { SearchModal } from "@/components/ui/SearchModal";
import { Toast } from "@/components/ui/Toast";
import { BRAND_INFO } from "@/lib/constants/store";
import { getSiteSettingsFromDb } from "@/lib/db/supabase-store";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettingsFromDb();
  const title =
    settings.defaultMetaTitle ||
    "SPOGMAI | Premium Men's Clothing & Menswear in Karachi";
  const description =
    settings.defaultMetaDescription ||
    "Discover SPOGMAI — premium men's clothing in Karachi. Explore modern T-shirts, trousers, formal shirts and tracksuits. Visit us at RJ Shopping Mall, Gulistan-e-Johar, Karachi.";
  const ogImage = settings.socialShareImage || "/images/products/tracksuit-woodland-camo.jpg";
  const googleVerification =
    settings.googleVerificationCode || process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined;

  return {
    metadataBase: new URL(BRAND_INFO.website),
    title: {
      default: title,
      template: "%s | SPOGMAI",
    },
    description,
    alternates: {
      canonical: "/",
    },
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
        { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      ],
      apple: [
        { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
      ],
      shortcut: ["/favicon.ico"],
    },
    manifest: "/manifest.webmanifest",
    robots:
      settings.allowIndexing === false
        ? { index: false, follow: false }
        : { index: true, follow: true },
    verification: googleVerification ? { google: googleVerification } : undefined,
    openGraph: {
      title,
      description,
      type: "website",
      locale: "en_PK",
      url: BRAND_INFO.website,
      siteName: "SPOGMAI",
      images: [{ url: ogImage, alt: "SPOGMAI — WEAR THE LEGACY." }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettingsFromDb();
  const ga4Id = settings.ga4MeasurementId || process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "";

  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "ClothingStore",
    name: "SPOGMAI",
    slogan: "WEAR THE LEGACY.",
    url: BRAND_INFO.website,
    telephone: "+923700349146",
    email: BRAND_INFO.email,
    priceRange: "PKR 3,000 - PKR 52,000",
    address: {
      "@type": "PostalAddress",
      streetAddress:
        "RJ Shopping Mall, Gulistan e Johar, Main Rashid Minhas Road, Near Millennium Mall, Lower Ground Floor, Shop LG-81",
      addressLocality: "Karachi",
      addressRegion: "Sindh",
      addressCountry: "PK",
    },
    sameAs: [
      BRAND_INFO.socials.instagram,
      BRAND_INFO.socials.facebook,
      BRAND_INFO.socials.tiktok,
    ],
  };

  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
        />
      </head>
      <body className="bg-white text-black min-h-screen flex flex-col antialiased selection:bg-black selection:text-white">
        {ga4Id && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`}
              strategy="afterInteractive"
            />
            <Script id="spogmai-ga4" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${ga4Id}');`}
            </Script>
          </>
        )}
        <CartProvider>
          <header className="sticky top-0 left-0 right-0 w-full z-50">
            <AnnouncementBar />
            <Navbar />
          </header>
          <main className="flex-grow">{children}</main>
          <Footer />
          <CartDrawer />
          <QuickViewModal />
          <SearchModal />
          <Toast />
        </CartProvider>
      </body>
    </html>
  );
}
