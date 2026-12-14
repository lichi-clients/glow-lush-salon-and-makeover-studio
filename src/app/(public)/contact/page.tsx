import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, Phone, Clock, MessageCircle, Instagram, Youtube, ExternalLink } from "lucide-react";
import { dataStore } from "@/lib/data";
import { BRAND_CONFIG } from "@/data/seed";
import { buildTelUrl, buildWhatsAppUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Contact & Directions",
  description:
    "Visit Glow Lush Salon & Makeover Studio on Siris Raju St, Brindavan Colony, Benz Circle, Vijayawada (beside Sindhu Bhavan). Call or WhatsApp +91 99632 30751.",
};

export default async function ContactPage() {
  const { settings } = await dataStore.getPublicSnapshot();

  return (
    <div className="bg-[#FAF6F0]">
      <section className="bg-[#0E0B0C] text-[#FAF6F0] py-14 sm:py-20 border-b border-[#C9A24B]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs uppercase tracking-[0.25em] text-[#E5C983]">
            Find Us in Vijayawada
          </p>
          <h1 className="font-display text-4xl sm:text-6xl">
            Contact &amp; Directions
          </h1>
          <p className="text-base text-[#FAF6F0]/80 max-w-2xl">
            Located beside Sindhu Bhavan in Brindavan Colony, Benz Circle. Reach us by phone, WhatsApp, or visit the studio.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-5 rounded-3xl bg-white border border-[#C9A24B]/30 p-7 sm:p-9 shadow-sm flex flex-col justify-between gap-8">
          <div className="space-y-6">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#C9A24B] font-medium">
                Studio Address
              </p>
              <p className="flex items-start gap-2.5 text-base text-[#1B1618] mt-2">
                <MapPin className="w-5 h-5 text-[#C9A24B] shrink-0 mt-1" aria-hidden="true" />
                <span>
                  {settings.address}
                  <span className="block text-sm text-[#6C6164] mt-0.5">
                    ({settings.landmark})
                  </span>
                </span>
              </p>
            </div>

            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#C9A24B] font-medium">
                Phone &amp; WhatsApp
              </p>
              <a
                href={buildTelUrl(settings.phone)}
                className="inline-flex items-center gap-2 text-lg font-medium text-[#1B1618] hover:text-[#C9A24B] mt-2"
              >
                <Phone className="w-4 h-4 text-[#C9A24B]" aria-hidden="true" />
                <span>{settings.phone}</span>
              </a>
            </div>

            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#C9A24B] font-medium">
                Studio Hours
              </p>
              <p className="flex items-start gap-2.5 text-sm text-[#6C6164] mt-2">
                <Clock className="w-4 h-4 text-[#C9A24B] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{settings.timings}</span>
              </p>
            </div>

            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#C9A24B] font-medium mb-3">
                Social &amp; Listings
              </p>
              <div className="flex flex-wrap gap-2.5">
                <a
                  href={settings.instagramUrl || BRAND_CONFIG.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#C9A24B]/40 px-4 py-2 text-xs uppercase tracking-wider text-[#1B1618] hover:bg-[#F2EAE0]"
                >
                  <Instagram className="w-3.5 h-3.5 text-[#C9A24B]" aria-hidden="true" />
                  <span>Instagram</span>
                </a>
                <a
                  href={settings.youtubeUrl || BRAND_CONFIG.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#C9A24B]/40 px-4 py-2 text-xs uppercase tracking-wider text-[#1B1618] hover:bg-[#F2EAE0]"
                >
                  <Youtube className="w-3.5 h-3.5 text-[#C9A24B]" aria-hidden="true" />
                  <span>YouTube</span>
                </a>
                <a
                  href={settings.justdialUrl || BRAND_CONFIG.justdialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#C9A24B]/40 px-4 py-2 text-xs uppercase tracking-wider text-[#1B1618] hover:bg-[#F2EAE0]"
                >
                  <span>Justdial</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href={settings.googleMapsUrl || BRAND_CONFIG.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#0E0B0C] text-[#FAF6F0] px-5 py-3 text-xs uppercase tracking-widest hover:bg-[#241D20] transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-[#C9A24B]" aria-hidden="true" />
              <span>Get Directions</span>
            </a>
            <a
              href={buildWhatsAppUrl(
                "Hello Glow Lush Salon & Makeover Studio! I'd like to connect regarding an appointment.",
                settings.whatsapp
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#1B8755] text-white px-5 py-3 text-xs uppercase tracking-widest hover:bg-[#166E45] transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
          </div>
          <Link
            href="/book"
            className="text-center text-xs uppercase tracking-widest text-[#C9A24B] hover:underline"
          >
            Or book an appointment online &rarr;
          </Link>
        </div>

        <div className="lg:col-span-7 min-h-[420px] rounded-3xl overflow-hidden border border-[#C9A24B]/30 shadow-md bg-[#F2EAE0]">
          <iframe
            title="Glow Lush Salon & Makeover Studio map — Benz Circle, Vijayawada"
            src={BRAND_CONFIG.googleMapsEmbedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="w-full h-full min-h-[420px] border-0"
          />
        </div>
      </section>
    </div>
  );
}
