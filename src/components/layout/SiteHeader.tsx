"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, Calendar, Phone } from "lucide-react";
import { cn, buildTelUrl } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/offers", label: "Packages" },
  { href: "/gallery", label: "Gallery" },
  { href: "/stylists", label: "Stylists" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({ phone }: { phone: string }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#0E0B0C]/95 backdrop-blur-md border-b border-[#C9A24B]/25 text-[#FAF6F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-18 sm:h-20 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex items-center gap-3 shrink-0 group"
            aria-label="Glow Lush Salon & Makeover Studio — Home"
          >
            <div className="relative h-12 w-32 sm:h-14 sm:w-40 overflow-hidden">
              <Image
                src="/media/photos/logo-transparent.png"
                alt="Glow Lush Salon & Makeover Studio logo"
                fill
                priority
                sizes="(max-width: 640px) 128px, 160px"
                className="object-contain object-left transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-6">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "text-sm tracking-wider uppercase transition-colors relative py-1",
                    active
                      ? "text-[#E5C983]"
                      : "text-[#FAF6F0]/85 hover:text-[#E5C983]"
                  )}
                >
                  {link.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 right-0 h-px bg-[#C9A24B]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-3">
            <a
              href={buildTelUrl(phone)}
              className="inline-flex items-center gap-2 text-xs tracking-wider uppercase text-[#FAF6F0]/80 hover:text-[#E5C983] transition-colors px-3 py-2"
            >
              <Phone className="w-3.5 h-3.5 text-[#C9A24B]" aria-hidden="true" />
              <span>{phone}</span>
            </a>
            <Link
              href="/book"
              className="inline-flex items-center gap-2 rounded-full bg-[#C9A24B] hover:bg-[#E5C983] text-[#0E0B0C] font-medium text-xs tracking-widest uppercase px-5 py-2.5 transition-colors shadow-sm"
            >
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Book Appointment</span>
            </Link>
          </div>

          {/* Mobile Hamburger + Quick Book */}
          <div className="flex lg:hidden items-center gap-2">
            <Link
              href="/book"
              className="md:hidden inline-flex items-center gap-1.5 rounded-full bg-[#C9A24B] text-[#0E0B0C] font-medium text-xs tracking-wider uppercase px-3.5 py-2"
            >
              Book
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className="p-2 rounded-lg text-[#FAF6F0] hover:bg-white/10 transition-colors"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#0E0B0C] border-t border-[#C9A24B]/20 px-4 py-5 space-y-1">
          <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "px-3 py-2.5 rounded-lg text-sm uppercase tracking-wider transition-colors",
                    active
                      ? "bg-[#C9A24B]/15 text-[#E5C983]"
                      : "text-[#FAF6F0]/90 hover:bg-white/5"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/book"
              onClick={() => setMobileOpen(false)}
              className="mt-3 inline-flex items-center justify-center gap-2 rounded-full bg-[#C9A24B] text-[#0E0B0C] font-medium text-sm uppercase tracking-widest py-3"
            >
              <Calendar className="w-4 h-4" aria-hidden="true" />
              Book Appointment
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
