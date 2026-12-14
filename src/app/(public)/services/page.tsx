import type { Metadata } from "next";
import Image from "next/image";
import { dataStore } from "@/lib/data";
import { ServicesCatalog } from "@/components/services/ServicesCatalog";

export const metadata: Metadata = {
  title: "Services & Pricing",
  description:
    "Browse bridal makeup, party makeup, hair styling, haircuts, hair colour, saree draping, facials, waxing, threading, and mehandi services at Glow Lush Salon & Makeover Studio.",
};

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const { categories, services, settings } = await dataStore.getPublicSnapshot();

  return (
    <div className="bg-[#FAF7F2]">
      <section className="relative overflow-hidden bg-[#0F0E0D] text-[#FAF7F2]">
        <div className="pointer-events-none absolute -left-36 -top-48 h-[34rem] w-[34rem] rounded-full border border-[#C89B3C]/10" />
        <div className="pointer-events-none absolute -left-20 -top-32 h-[26rem] w-[26rem] rounded-full border border-[#C89B3C]/10" />
        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-8 lg:py-16">
          <div className="space-y-5 sm:space-y-6">
            <p className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.28em] text-[#E5C983]">
              <span className="h-px w-8 bg-[#C89B3C]" />
              The Glow Lush Edit
            </p>
            <h1 className="max-w-2xl font-display text-5xl leading-[0.98] sm:text-6xl lg:text-7xl">
              Services &amp;
              <span className="block italic text-[#E5C983]">Pricing</span>
            </h1>
            <p className="max-w-xl text-sm leading-7 text-[#FAF7F2]/75 sm:text-base">
              Explore our salon and makeover menu. Customised quotes are shared
              on consultation or WhatsApp whenever pricing shows &ldquo;Ask for
              price&rdquo;.
            </p>
            <div className="flex items-center gap-3 pt-1 text-[10px] uppercase tracking-[0.2em] text-[#FAF7F2]/55">
              <span>Artistry</span>
              <span className="h-1 w-1 rounded-full bg-[#C89B3C]" />
              <span>Ritual</span>
              <span className="h-1 w-1 rounded-full bg-[#C89B3C]" />
              <span>Glow</span>
            </div>
          </div>
          <div className="relative min-h-[260px] overflow-hidden rounded-[1.5rem] border border-[#D4AF37]/30 bg-[#241D20] shadow-2xl sm:min-h-[340px] lg:min-h-[390px]">
            <Image
              src="/media/photos/bridal-saree-2.webp"
              alt="Bridal artistry and traditional styling at Glow Lush"
              fill
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover object-[center_24%] opacity-90"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F0E0D]/85 via-[#0F0E0D]/5 to-[#0F0E0D]/10" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-7">
              <div>
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#E5C983]">Made for your moment</p>
                <p className="mt-1 font-display text-2xl text-white sm:text-3xl">Artistry, with intention.</p>
              </div>
              <span className="hidden rounded-full border border-white/25 bg-black/20 px-3 py-1.5 text-[10px] uppercase tracking-wider text-white/85 backdrop-blur-sm sm:inline-flex">
                Benz Circle · Vijayawada
              </span>
            </div>
            <span className="absolute right-4 top-4 rounded-full border border-[#E5C983]/50 bg-[#0F0E0D]/55 px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] text-[#F2DCA4] backdrop-blur-sm">
              Glow Lush Studio
            </span>
          </div>
        </div>
      </section>

      <section id="service-menu" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <ServicesCatalog
          categories={categories}
          services={services}
          whatsapp={settings.whatsapp}
          initialCategorySlug={params.category}
        />
      </section>
    </div>
  );
}
