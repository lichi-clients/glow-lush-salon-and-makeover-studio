import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Sparkles, ArrowRight } from "lucide-react";
import { dataStore } from "@/lib/data";
import { BRAND_CONFIG } from "@/data/seed";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Discover Glow Lush Salon & Makeover Studio beside Sindhu Bhavan, Benz Circle, Vijayawada — bridal artistry, hair styling, draping, and studio beauty care.",
};

export default async function AboutPage() {
  const { settings } = await dataStore.getPublicSnapshot();

  return (
    <div className="bg-[#FAF6F0]">
      <section className="bg-[#0E0B0C] text-[#FAF6F0] py-14 sm:py-20 border-b border-[#C9A24B]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs uppercase tracking-[0.25em] text-[#E5C983]">
            Our Studio Story
          </p>
          <h1 className="font-display text-4xl sm:text-6xl">
            {BRAND_CONFIG.businessName}
          </h1>
          <p className="text-base sm:text-lg text-[#FAF6F0]/80 max-w-2xl">
            {settings.tagline}
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          <div className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-[#C9A24B]/30 bg-[#181315]">
            <Image
              src="/media/photos/bridal-saree-1.webp"
              alt="Kanjeevaram bridal styling at Glow Lush Salon & Makeover Studio"
              fill
              sizes="(max-width: 1024px) 45vw, 20vw"
              className="object-cover object-[center_18%]"
            />
          </div>
          <div className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-[#E8A8B8]/40 bg-[#181315] mt-6">
            <Image
              src="/media/photos/haircut-neon-wall.webp"
              alt="Studio neon sign and colourful tropical flower wall"
              fill
              sizes="(max-width: 1024px) 45vw, 20vw"
              className="object-cover object-[center_28%]"
            />
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#C9A24B] font-medium">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Craft, Comfort &amp; Detail</span>
          </div>
          <h2 className="font-display text-3xl sm:text-5xl text-[#1B1618]">
            Personalised Styling Beside Sindhu Bhavan, Benz Circle
          </h2>
          <p className="text-base text-[#6C6164] leading-relaxed">
            At {BRAND_CONFIG.businessName}, every appointment is shaped around your occasion, outfit palette, and comfort. From traditional South Indian bridal sarees and Christian white-gown looks to precision haircuts, bouncy curls, and radiance skin care, our studio brings calm focus to every detail.
          </p>
          <p className="text-base text-[#6C6164] leading-relaxed">
            {/* TODO_CONFIRM: Client can expand this paragraph with studio story & founding background via copy review */}
            Located conveniently on Siris Raju Street in Brindavan Colony (Sriram Nagar, Benz Circle, Vijayawada), we welcome scheduled bridal consultations, family occasion bookings, and routine salon visits.
          </p>

          <div className="rounded-2xl bg-[#F2EAE0] border border-[#C9A24B]/30 p-5 flex items-start gap-3">
            <MapPin className="w-5 h-5 text-[#C9A24B] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-sm text-[#1B1618]">
              <p className="font-medium">{settings.address}</p>
              <p className="text-[#6C6164] mt-0.5">{settings.landmark} &middot; {settings.timings}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/book"
              className="inline-flex items-center gap-2 rounded-full bg-[#0E0B0C] text-[#FAF6F0] px-6 py-3 text-xs uppercase tracking-widest hover:bg-[#241D20] transition-colors"
            >
              <span>Book an Appointment</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#C9A24B]" aria-hidden="true" />
            </Link>
            <Link
              href="/gallery"
              className="inline-flex items-center gap-2 rounded-full border border-[#C9A24B]/50 text-[#1B1618] px-6 py-3 text-xs uppercase tracking-widest hover:bg-[#F2EAE0] transition-colors"
            >
              <span>Explore Lookbook</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
