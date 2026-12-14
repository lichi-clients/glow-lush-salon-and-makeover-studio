import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Calendar } from "lucide-react";
import { dataStore } from "@/lib/data";

export const metadata: Metadata = {
  title: "Stylists & Team",
  description:
    "Meet the makeover artists, hair stylists, and beauty specialists at Glow Lush Salon & Makeover Studio in Vijayawada.",
};

export default async function StylistsPage() {
  const { stylists } = await dataStore.getPublicSnapshot();

  return (
    <div className="bg-[#FAF6F0]">
      <section className="bg-[#0E0B0C] text-[#FAF6F0] py-14 sm:py-20 border-b border-[#C9A24B]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs uppercase tracking-[0.25em] text-[#E5C983]">
            Studio Artists
          </p>
          <h1 className="font-display text-4xl sm:text-6xl">
            Stylists &amp; Team
          </h1>
          <p className="text-base text-[#FAF6F0]/80 max-w-2xl">
            Choose a specialist or select &ldquo;Any available stylist&rdquo; when booking your appointment.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {stylists.map((stylist) => (
            <article
              key={stylist.id}
              className="rounded-3xl bg-white border border-[#C9A24B]/25 overflow-hidden shadow-md flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[4/5] bg-[#181315]">
                  {stylist.photoUrl && (
                    <Image
                      src={stylist.photoUrl}
                      alt={stylist.name}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover object-[center_18%]"
                    />
                  )}
                </div>
                <div className="p-6 space-y-3">
                  <div>
                    <h2 className="font-display text-2xl text-[#1B1618]">
                      {stylist.name}
                    </h2>
                    <p className="text-xs uppercase tracking-wider text-[#C9A24B] mt-0.5">
                      {stylist.role}
                    </p>
                  </div>
                  <p className="text-sm text-[#6C6164] leading-relaxed">
                    {stylist.bio}
                  </p>
                  {stylist.specialties.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {stylist.specialties.map((spec) => (
                        <span
                          key={spec}
                          className="rounded-full bg-[#FAF6F0] border border-[#C9A24B]/30 px-2.5 py-0.5 text-[11px] text-[#1B1618]"
                        >
                          {spec}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="px-6 pb-6 pt-2">
                <Link
                  href="/book"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0E0B0C] hover:bg-[#241D20] text-[#FAF6F0] text-xs uppercase tracking-widest py-3 transition-colors"
                >
                  <Calendar className="w-3.5 h-3.5 text-[#C9A24B]" aria-hidden="true" />
                  <span>Book Appointment</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
