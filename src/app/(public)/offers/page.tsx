import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Calendar, MessageCircle, Sparkles } from "lucide-react";
import { dataStore } from "@/lib/data";
import { buildWhatsAppUrl, formatPrice } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Offers & Packages",
  description:
    "Bridal suites, half-saree makeover packages, and salon styling offers at Glow Lush Salon & Makeover Studio, Vijayawada.",
};

export default async function OffersPage() {
  const { offers, settings } = await dataStore.getPublicSnapshot();

  return (
    <div className="bg-[#FAF6F0]">
      <section className="bg-[#0E0B0C] text-[#FAF6F0] py-14 sm:py-20 border-b border-[#C9A24B]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs uppercase tracking-[0.25em] text-[#E5C983]">
            Curated Combos
          </p>
          <h1 className="font-display text-4xl sm:text-6xl">
            Offers &amp; Packages
          </h1>
          <p className="text-base text-[#FAF6F0]/80 max-w-2xl">
            Tailored bridal and studio packages. Tap any package to enquire on WhatsApp or reserve a consultation date.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        {offers.length === 0 ? (
          <p className="text-center text-[#6C6164] py-12">
            No active packages listed right now. Message us on WhatsApp for custom bridal quotes.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {offers.map((offer) => (
              <article
                key={offer.id}
                className="rounded-3xl bg-white border border-[#C9A24B]/25 overflow-hidden shadow-md flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[4/5] bg-[#181315]">
                    {offer.imageUrl && (
                      <Image
                        src={offer.imageUrl}
                        alt={offer.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover object-[center_18%]"
                      />
                    )}
                    {offer.badge && (
                      <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-[#0E0B0C]/85 backdrop-blur-sm border border-[#C9A24B]/40 px-3 py-1 text-[11px] uppercase tracking-widest text-[#E5C983]">
                        <Sparkles className="w-3 h-3 text-[#C9A24B]" aria-hidden="true" />
                        <span>{offer.badge}</span>
                      </span>
                    )}
                  </div>

                  <div className="p-6 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="font-display text-2xl text-[#1B1618]">
                        {offer.title}
                      </h2>
                      <span className="shrink-0 rounded-full bg-[#FAF6F0] border border-[#C9A24B]/40 px-3 py-1 text-xs font-medium text-[#1B1618]">
                        {formatPrice(offer.price)}
                      </span>
                    </div>
                    {offer.subtitle && (
                      <p className="text-xs uppercase tracking-wider text-[#C9A24B]">
                        {offer.subtitle}
                      </p>
                    )}
                    <p className="text-sm text-[#6C6164] leading-relaxed">
                      {offer.description}
                    </p>
                    {offer.validity && (
                      <p className="text-xs text-[#6C6164] pt-1">
                        Availability: <span className="text-[#1B1618]">{offer.validity}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2 flex flex-wrap gap-2.5">
                  <Link
                    href="/book"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0E0B0C] hover:bg-[#241D20] text-[#FAF6F0] text-xs uppercase tracking-wider px-4 py-2.5 transition-colors"
                  >
                    <Calendar className="w-3.5 h-3.5 text-[#C9A24B]" aria-hidden="true" />
                    <span>Book</span>
                  </Link>
                  <a
                    href={buildWhatsAppUrl(
                      `Hello Glow Lush Salon & Makeover Studio, please share details & pricing for the "${offer.title}" package.`,
                      settings.whatsapp
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-[#C9A24B]/45 hover:bg-[#F2EAE0] text-[#1B1618] text-xs uppercase tracking-wider px-4 py-2.5 transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#1B8755]" aria-hidden="true" />
                    <span>Enquire</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
