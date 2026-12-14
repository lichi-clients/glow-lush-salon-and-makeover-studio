import type { Metadata } from "next";
import { MapPin, Phone, Clock, MessageCircle } from "lucide-react";
import { dataStore } from "@/lib/data";
import { BookingForm } from "@/components/booking/BookingForm";
import { buildTelUrl, buildWhatsAppUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Book Appointment",
  description:
    "Request a salon, hair, or bridal makeover appointment online at Glow Lush Salon & Makeover Studio, Benz Circle, Vijayawada.",
};

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ serviceId?: string; date?: string }>;
}) {
  const params = await searchParams;
  const { services, stylists, settings } = await dataStore.getPublicSnapshot();

  return (
    <div className="bg-[#FAF6F0]">
      <section className="bg-[#0E0B0C] text-[#FAF6F0] py-14 sm:py-16 border-b border-[#C9A24B]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs uppercase tracking-[0.25em] text-[#E5C983]">
            Reserve Your Slot
          </p>
          <h1 className="font-display text-4xl sm:text-6xl">
            Book an Appointment
          </h1>
          <p className="text-base text-[#FAF6F0]/80 max-w-2xl">
            Select your service, preferred date, and time. Every request receives a booking reference ID with instant WhatsApp confirmation.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8">
          <BookingForm
            services={services}
            stylists={stylists}
            whatsapp={settings.whatsapp}
            phone={settings.phone}
            initialServiceId={params.serviceId}
            initialDate={params.date}
          />
        </div>

        <aside className="lg:col-span-4 space-y-5">
          <div className="rounded-3xl bg-[#0E0B0C] text-[#FAF6F0] p-6 sm:p-7 border border-[#C9A24B]/30 space-y-5">
            <h2 className="font-display text-2xl text-[#E5C983]">
              Studio Information
            </h2>
            <div className="space-y-3 text-sm text-[#FAF6F0]/80">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C9A24B] shrink-0 mt-1" aria-hidden="true" />
                <span>
                  {settings.address} ({settings.landmark})
                </span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C9A24B] shrink-0" aria-hidden="true" />
                <a href={buildTelUrl(settings.phone)} className="hover:text-[#E5C983]">
                  {settings.phone}
                </a>
              </p>
              <p className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#C9A24B] shrink-0 mt-1" aria-hidden="true" />
                <span>{settings.timings}</span>
              </p>
            </div>
            <a
              href={buildWhatsAppUrl(
                "Hello Glow Lush Salon & Makeover Studio! I'd like to discuss bridal/salon slot availability.",
                settings.whatsapp
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#1B8755] hover:bg-[#166E45] text-white py-3 text-xs uppercase tracking-widest font-medium transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </aside>
      </section>
    </div>
  );
}
