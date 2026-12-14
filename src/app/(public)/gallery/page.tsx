import type { Metadata } from "next";
import { dataStore } from "@/lib/data";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";

export const metadata: Metadata = {
  title: "Gallery & Reels",
  description:
    "Explore bridal sarees, white-gown looks, half-saree styling, bouncy curls, haircuts, and studio reels from Glow Lush Salon & Makeover Studio.",
};

export default async function GalleryPage() {
  const { galleryItems } = await dataStore.getPublicSnapshot();

  return (
    <div className="bg-[#FAF6F0]">
      <section className="bg-[#0E0B0C] text-[#FAF6F0] py-14 sm:py-20 border-b border-[#C9A24B]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs uppercase tracking-[0.25em] text-[#E5C983]">
            Studio Lookbook
          </p>
          <h1 className="font-display text-4xl sm:text-6xl">
            Gallery &amp; Reels
          </h1>
          <p className="text-base text-[#FAF6F0]/80 max-w-2xl">
            Browse real bridal transformations, saree draping, hair styling, and studio reels. Tap any card to open the full lightbox.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <GalleryGrid items={galleryItems} showFilters />
      </section>
    </div>
  );
}
