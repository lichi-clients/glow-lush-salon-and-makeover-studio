import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { dataStore } from "@/lib/data";

export default async function NotFound() {
  const { settings } = await dataStore.getPublicSnapshot();

  return (
    <>
      <SiteHeader phone={settings.phone} />
      <main className="flex-1 flex items-center justify-center px-4 py-24 bg-[#FAF6F0]">
        <div className="max-w-lg text-center space-y-6">
          <p className="text-xs uppercase tracking-[0.28em] text-[#C9A24B] font-medium">
            404 &middot; Page Not Found
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-[#1B1618]">
            This studio lookbook page could not be found
          </h1>
          <p className="text-sm sm:text-base text-[#6C6164]">
            Explore our bridal &amp; salon services, gallery reels, or book an appointment directly with our Benz Circle studio.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/"
              className="rounded-full bg-[#0E0B0C] text-[#FAF6F0] px-6 py-3 text-xs uppercase tracking-widest hover:bg-[#241D20] transition-colors"
            >
              Return Home
            </Link>
            <Link
              href="/book"
              className="rounded-full bg-[#C9A24B] text-[#0E0B0C] font-medium px-6 py-3 text-xs uppercase tracking-widest hover:bg-[#E5C983] transition-colors"
            >
              Book Appointment
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter settings={settings} />
    </>
  );
}
