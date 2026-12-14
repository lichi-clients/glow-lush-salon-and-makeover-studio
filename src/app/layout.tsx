import type { Metadata } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import "./globals.css";
import { BRAND_CONFIG } from "@/data/seed";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-jost",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${BRAND_CONFIG.businessName} | Benz Circle, Vijayawada`,
    template: `%s | ${BRAND_CONFIG.businessName}`,
  },
  description:
    "Bridal makeup, saree & half-saree draping, hair styling, haircuts, facials and studio makeovers at Glow Lush Salon & Makeover Studio beside Sindhu Bhavan, Benz Circle, Vijayawada.",
  keywords: [
    "Glow Lush Salon & Makeover Studio",
    "Bridal makeup Vijayawada",
    "Salon Benz Circle Vijayawada",
    "Hair styling Vijayawada",
    "Saree draping Vijayawada",
    "Makeover studio Brindavan Colony",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: BRAND_CONFIG.businessName,
    title: `${BRAND_CONFIG.businessName} — Bridal, Hair & Makeovers in Vijayawada`,
    description:
      "Bespoke bridal makeovers, saree draping, hair styling and salon services beside Sindhu Bhavan, Benz Circle, Vijayawada.",
    images: [
      {
        url: "/media/photos/bridal-saree-2.webp",
        width: 764,
        height: 1600,
        alt: "Bridal makeover at Glow Lush Salon & Makeover Studio, Vijayawada",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND_CONFIG.businessName} | Vijayawada`,
    description:
      "Bridal makeup, hair styling, saree draping & salon services in Benz Circle, Vijayawada.",
    images: ["/media/photos/bridal-saree-2.webp"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jost.variable}`}>
      <body className="min-h-screen flex flex-col bg-[#FAF6F0] text-[#1B1618] antialiased">
        {children}
      </body>
    </html>
  );
}
