import Link from "next/link";
import Image from "next/image";
import { Instagram, Youtube, MapPin, Phone, Clock, ExternalLink } from "lucide-react";
import { BRAND_CONFIG } from "@/data/seed";
import type { SiteSettings } from "@/lib/types";
import { buildTelUrl, buildWhatsAppUrl } from "@/lib/utils";

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="bg-[#0E0B0C] text-[#FAF6F0] border-t border-[#C9A24B]/25 pb-20 md:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="relative h-14 w-44">
              <Image
                src="/media/photos/logo-transparent.png"
                alt="Glow Lush Salon & Makeover Studio"
                fill
                sizes="176px"
                className="object-contain object-left"
              />
            </div>
            <p className="text-sm text-[#FAF6F0]/75 leading-relaxed">
              {settings.tagline}
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={settings.instagramUrl || BRAND_CONFIG.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-9 h-9 rounded-full border border-[#C9A24B]/35 flex items-center justify-center text-[#E5C983] hover:bg-[#C9A24B] hover:text-[#0E0B0C] transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={settings.youtubeUrl || BRAND_CONFIG.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube Shorts"
                className="w-9 h-9 rounded-full border border-[#C9A24B]/35 flex items-center justify-center text-[#E5C983] hover:bg-[#C9A24B] hover:text-[#0E0B0C] transition-colors"
              >
                <Youtube className="w-4 h-4" />
              </a>
              <a
                href={settings.justdialUrl || BRAND_CONFIG.justdialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 h-9 rounded-full border border-[#C9A24B]/35 flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#E5C983] hover:bg-[#C9A24B] hover:text-[#0E0B0C] transition-colors"
              >
                <span>Justdial</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display text-xl text-[#E5C983] mb-4">Explore</h3>
            <ul className="space-y-2.5 text-sm text-[#FAF6F0]/80">
              <li><Link href="/services" className="hover:text-[#E5C983] transition-colors">Services &amp; Pricing</Link></li>
              <li><Link href="/offers" className="hover:text-[#E5C983] transition-colors">Offers &amp; Packages</Link></li>
              <li><Link href="/gallery" className="hover:text-[#E5C983] transition-colors">Lookbook &amp; Reels</Link></li>
              <li><Link href="/stylists" className="hover:text-[#E5C983] transition-colors">Stylists &amp; Team</Link></li>
              <li><Link href="/about" className="hover:text-[#E5C983] transition-colors">About the Studio</Link></li>
              <li><Link href="/book" className="hover:text-[#E5C983] transition-colors">Book Appointment</Link></li>
            </ul>
          </div>

          {/* Visit Us */}
          <div>
            <h3 className="font-display text-xl text-[#E5C983] mb-4">Visit the Studio</h3>
            <ul className="space-y-3 text-sm text-[#FAF6F0]/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C9A24B] shrink-0 mt-1" aria-hidden="true" />
                <span>
                  {settings.address}
                  {settings.landmark ? ` (${settings.landmark})` : ""}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C9A24B] shrink-0" aria-hidden="true" />
                <a href={buildTelUrl(settings.phone)} className="hover:text-[#E5C983]">
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#C9A24B] shrink-0 mt-1" aria-hidden="true" />
                <span>{settings.timings}</span>
              </li>
            </ul>
          </div>

          {/* Direct Booking CTA */}
          <div className="space-y-4">
            <h3 className="font-display text-xl text-[#E5C983]">Ready for Your Makeover?</h3>
            <p className="text-sm text-[#FAF6F0]/75">
              Reserve your slot online or message us directly on WhatsApp for Bridal, Hair, or Studio bookings.
            </p>
            <div className="flex flex-col gap-2.5">
              <Link
                href="/book"
                className="inline-flex items-center justify-center rounded-full bg-[#C9A24B] hover:bg-[#E5C983] text-[#0E0B0C] font-medium text-xs tracking-widest uppercase py-3 px-5 transition-colors"
              >
                Book Appointment
              </Link>
              <a
                href={buildWhatsAppUrl(
                  "Hello Glow Lush Salon & Makeover Studio! I would like to enquire about an appointment.",
                  settings.whatsapp
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-full border border-[#C9A24B]/45 hover:border-[#E5C983] text-[#FAF6F0] text-xs tracking-widest uppercase py-3 px-5 transition-colors"
              >
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>

        <div className="gold-rule my-8" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#FAF6F0]/60 md:pr-40">
          <p>
            &copy; {new Date().getFullYear()} {BRAND_CONFIG.businessName}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/admin" className="hover:text-[#E5C983] transition-colors">
              Admin
            </Link>
            <span>&middot;</span>
            <span>{BRAND_CONFIG.footerCredit}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
