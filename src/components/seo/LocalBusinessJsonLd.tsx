import { BRAND_CONFIG } from "@/data/seed";
import type { SiteSettings } from "@/lib/types";

export function LocalBusinessJsonLd({ settings }: { settings: SiteSettings }) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": ["BeautySalon", "HairSalon"],
    name: settings.businessName || BRAND_CONFIG.businessName,
    url: siteUrl,
    image: `${siteUrl}/media/photos/bridal-saree-2.webp`,
    logo: `${siteUrl}/media/photos/logo.webp`,
    telephone: settings.phone || BRAND_CONFIG.phoneDisplay,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Siris Raju St, Brindavan Colony, Sriram Nagar, Benz Circle (beside Sindhu Bhavan)",
      addressLocality: "Vijayawada",
      addressRegion: "Andhra Pradesh",
      postalCode: "520010",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: BRAND_CONFIG.geo.lat,
      longitude: BRAND_CONFIG.geo.lng,
    },
    hasMap: settings.googleMapsUrl || BRAND_CONFIG.googleMapsUrl,
    sameAs: [
      settings.instagramUrl || BRAND_CONFIG.instagramUrl,
      settings.youtubeUrl || BRAND_CONFIG.youtubeUrl,
      settings.justdialUrl || BRAND_CONFIG.justdialUrl,
    ].filter(Boolean),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
