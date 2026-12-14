import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Calendar,
  MapPin,
  Phone,
  MessageCircle,
  Star,
  Sparkles,
  Instagram,
  Youtube,
  ExternalLink,
} from "lucide-react";
import { dataStore } from "@/lib/data";
import { BRAND_CONFIG, SAMPLE_REVIEW_PLACEHOLDERS } from "@/data/seed";
import { buildTelUrl, buildWhatsAppUrl, cn, formatPrice } from "@/lib/utils";
import { Reveal } from "@/components/ui/Reveal";
import { HeroQuickBook } from "@/components/home/HeroQuickBook";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";

const ACCENT_RING: Record<string, string> = {
  gold: "border-[#C9A24B]/45",
  blush: "border-[#E8A8B8]/55",
  teal: "border-[#5D9A97]/55",
  yellow: "border-[#E7C664]/55",
};

const ACCENT_DOT: Record<string, string> = {
  gold: "bg-[#C9A24B]",
  blush: "bg-[#E8A8B8]",
  teal: "bg-[#5D9A97]",
  yellow: "bg-[#E7C664]",
};

export default async function HomePage() {
  const {
    categories,
    services,
    offers,
    galleryItems,
    reviews,
    settings,
  } = await dataStore.getPublicSnapshot();

  const popularServices = services.filter((s) => s.isPopular).slice(0, 6);
  const reelItems = galleryItems.filter((g) => g.mediaType === "video");
  const photoItems = galleryItems.filter((g) => g.mediaType === "photo");
  const hasRealReviews = reviews.length > 0;
  const displayedReviews = hasRealReviews ? reviews : SAMPLE_REVIEW_PLACEHOLDERS;

  return (
    <div className="bg-[#FAF6F0] text-[#1B1618]">
      {/* 1. HERO SECTION */}
      <section className="relative bg-[#0E0B0C] text-[#FAF6F0] overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 right-0 w-[520px] h-[520px] rounded-full bg-[#C9A24B]/12 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 -left-32 w-[420px] h-[420px] rounded-full bg-[#E8A8B8]/10 blur-[110px]"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Hero Copy + Quick Book */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C9A24B]/35 bg-[#181315] px-4 py-1.5 text-xs uppercase tracking-[0.22em] text-[#E5C983]">
                <MapPin className="w-3.5 h-3.5 text-[#C9A24B]" aria-hidden="true" />
                <span>Benz Circle &middot; Vijayawada</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl leading-[1.08] font-medium tracking-tight text-[#FAF6F0]">
                {settings.heroHeadline}
              </h1>

              <p className="text-base sm:text-lg text-[#FAF6F0]/80 max-w-2xl leading-relaxed">
                {settings.heroSubheadline}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 rounded-full border border-[#C9A24B]/50 hover:border-[#E5C983] text-[#FAF6F0] px-6 py-3 text-xs uppercase tracking-widest transition-colors"
                >
                  <span>Explore Services</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#C9A24B]" aria-hidden="true" />
                </Link>
                <a
                  href={buildWhatsAppUrl(
                    "Hello Glow Lush Salon & Makeover Studio! I would like to book an appointment.",
                    settings.whatsapp
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#1B8755] hover:bg-[#166E45] text-white px-6 py-3 text-xs uppercase tracking-widest transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>WhatsApp Us</span>
                </a>
              </div>

              {/* Quick Book in a Minute Widget */}
              <div className="pt-3">
                <HeroQuickBook services={services} />
              </div>
            </div>

            {/* Hero Portrait Editorial Showcase */}
            <div className="lg:col-span-5">
              <div className="grid grid-cols-12 gap-3 sm:gap-4 items-end">
                <div className="col-span-7 relative aspect-[3/5] rounded-3xl overflow-hidden border border-[#C9A24B]/35 shadow-2xl bg-[#181315]">
                  <Image
                    src="/media/photos/bridal-saree-2.webp"
                    alt="South Indian bridal makeover and gold jewellery styling at Glow Lush Salon & Makeover Studio"
                    fill
                    priority
                    sizes="(max-width: 1024px) 58vw, 28vw"
                    className="object-cover object-[center_18%]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#0E0B0C]/75 via-transparent to-transparent"
                  />
                  <div className="absolute bottom-4 left-4 right-4">
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#E5C983]">
                      Bridal Artistry
                    </p>
                    <p className="font-display text-lg text-white">
                      Traditional &amp; Contemporary Looks
                    </p>
                  </div>
                </div>

                <div className="col-span-5 space-y-3 sm:space-y-4">
                  <div className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-[#E8A8B8]/35 shadow-xl bg-[#181315]">
                    <Image
                      src="/media/photos/hair-curls.webp"
                      alt="Glossy bouncy curls against Glow Lush tropical flower wall"
                      fill
                      priority
                      sizes="(max-width: 1024px) 40vw, 18vw"
                      className="object-cover object-[center_20%]"
                    />
                  </div>
                  <div className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-[#C9A24B]/35 shadow-xl bg-[#181315]">
                    <Image
                      src="/media/photos/bridal-gown-1.webp"
                      alt="White gown bridal makeover look at Glow Lush Studio"
                      fill
                      sizes="(max-width: 1024px) 40vw, 18vw"
                      className="object-cover object-[center_18%]"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SERVICE CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-[#C9A24B] font-medium">
                Curated Specialties
              </p>
              <h2 className="font-display text-3xl sm:text-5xl text-[#1B1618] mt-1">
                Studio Services
              </h2>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#1B1618] hover:text-[#C9A24B] transition-colors"
            >
              <span>View Full Menu</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat, idx) => (
            <Reveal key={cat.id} delayMs={idx * 70}>
              <Link
                href={`/services?category=${encodeURIComponent(cat.slug)}`}
                className={cn(
                  "group block relative aspect-[3/4] rounded-3xl overflow-hidden bg-[#181315] border shadow-md hover:shadow-xl transition-all duration-300",
                  ACCENT_RING[cat.accent] || "border-[#C9A24B]/35"
                )}
              >
                {cat.imageUrl && (
                  <Image
                    src={cat.imageUrl}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover object-[center_18%] transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0E0B0C]/92 via-[#0E0B0C]/30 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 p-6 space-y-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "w-2 h-2 rounded-full",
                        ACCENT_DOT[cat.accent] || "bg-[#C9A24B]"
                      )}
                      aria-hidden="true"
                    />
                    <span className="text-[11px] uppercase tracking-[0.2em] text-[#E5C983]">
                      Explore
                    </span>
                  </div>
                  <h3 className="font-display text-2xl text-[#FAF6F0]">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[#FAF6F0]/75 line-clamp-2">
                    {cat.description}
                  </p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 3. POPULAR SERVICES */}
      <section className="bg-[#F2EAE0] py-16 sm:py-20 border-y border-[#C9A24B]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-[#C9A24B] font-medium">
                  Signature Treatments
                </p>
                <h2 className="font-display text-3xl sm:text-5xl text-[#1B1618] mt-1">
                  Popular Services
                </h2>
              </div>
              <p className="text-sm text-[#6C6164] max-w-md">
                Personalised consultations for bridal &amp; occasion wear. Final pricing is confirmed upon consultation.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {popularServices.map((srv, idx) => (
              <Reveal key={srv.id} delayMs={idx * 60}>
                <article className="h-full rounded-2xl bg-[#FAF6F0] border border-[#C9A24B]/25 p-6 flex flex-col justify-between gap-5 shadow-sm hover:border-[#C9A24B] transition-colors">
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-2xl text-[#1B1618]">
                        {srv.name}
                      </h3>
                      <span className="shrink-0 rounded-full bg-white border border-[#C9A24B]/40 px-3 py-1 text-xs font-medium text-[#1B1618]">
                        {formatPrice(srv.price)}
                      </span>
                    </div>
                    {srv.duration && (
                      <p className="text-xs uppercase tracking-wider text-[#C9A24B]">
                        {srv.duration}
                      </p>
                    )}
                    <p className="text-sm text-[#6C6164] leading-relaxed">
                      {srv.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#E5DACB]">
                    <Link
                      href={`/book?serviceId=${encodeURIComponent(srv.id)}`}
                      className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest font-medium text-[#1B1618] hover:text-[#C9A24B] transition-colors"
                    >
                      <Calendar className="w-3.5 h-3.5 text-[#C9A24B]" aria-hidden="true" />
                      <span>Book Now</span>
                    </Link>
                    <a
                      href={buildWhatsAppUrl(
                        `Hello Glow Lush Salon & Makeover Studio, I'd like to ask about pricing & slots for ${srv.name}.`,
                        settings.whatsapp
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs uppercase tracking-wider text-[#1B8755] hover:underline"
                    >
                      WhatsApp Quote
                    </a>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-full bg-[#0E0B0C] hover:bg-[#241D20] text-[#FAF6F0] px-7 py-3.5 text-xs uppercase tracking-widest transition-colors"
            >
              <span>Browse All Services &amp; Pricing</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#C9A24B]" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. ABOUT THE STUDIO & PACKAGES HIGHLIGHT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-5">
            <Reveal>
              <div className="relative aspect-[3/4] rounded-3xl overflow-hidden border border-[#C9A24B]/35 shadow-xl bg-[#181315]">
                <Image
                  src="/media/photos/saree-half-saree.webp"
                  alt="Traditional half-saree look styled at Glow Lush Salon & Makeover Studio"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover object-[center_18%]"
                />
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <Reveal>
              <p className="text-xs uppercase tracking-[0.25em] text-[#C9A24B] font-medium">
                Welcome to Glow Lush
              </p>
              <h2 className="font-display text-3xl sm:text-5xl text-[#1B1618] mt-1">
                Thoughtful Makeovers in the Heart of Benz Circle
              </h2>
              <p className="text-base text-[#6C6164] leading-relaxed mt-4">
                Located on Siris Raju Street beside Sindhu Bhavan in Brindavan Colony, {BRAND_CONFIG.businessName} blends calm studio hospitality with tailored bridal, occasion, hair, and skin artistry.
              </p>
              <p className="text-base text-[#6C6164] leading-relaxed">
                Whether you are preparing for a traditional Kanjeevaram Muhurtham, a white-gown wedding ceremony, a festive half-saree celebration, or an everyday hair refresh, every appointment begins with listening to your comfort and personal style.
              </p>

              {offers.length > 0 && (
                <div className="rounded-2xl bg-[#F2EAE0] border border-[#C9A24B]/30 p-5 mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="inline-block text-[10px] uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-[#C9A24B]/20 text-[#1B1618] mb-1.5">
                      {offers[0].badge || "Featured Package"}
                    </span>
                    <h3 className="font-display text-2xl text-[#1B1618]">
                      {offers[0].title}
                    </h3>
                    <p className="text-xs text-[#6C6164] mt-0.5">
                      {offers[0].subtitle}
                    </p>
                  </div>
                  <Link
                    href="/offers"
                    className="shrink-0 inline-flex items-center gap-2 rounded-full bg-[#0E0B0C] text-[#FAF6F0] px-5 py-2.5 text-xs uppercase tracking-widest hover:bg-[#241D20] transition-colors"
                  >
                    <span>View Packages</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#C9A24B]" aria-hidden="true" />
                  </Link>
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 rounded-full border border-[#1B1618]/25 hover:border-[#C9A24B] px-6 py-3 text-xs uppercase tracking-widest transition-colors"
                >
                  <span>About the Studio</span>
                </Link>
                <Link
                  href="/stylists"
                  className="inline-flex items-center gap-2 rounded-full border border-[#1B1618]/25 hover:border-[#C9A24B] px-6 py-3 text-xs uppercase tracking-widest transition-colors"
                >
                  <span>Meet the Team</span>
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 5. REELS SHOWCASE ROW */}
      <section className="bg-[#0E0B0C] text-[#FAF6F0] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-[#E5C983]">
                  Studio Reels
                </p>
                <h2 className="font-display text-3xl sm:text-5xl text-[#FAF6F0] mt-1">
                  Transformations in Motion
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={settings.instagramUrl || BRAND_CONFIG.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#C9A24B]/40 px-4 py-2 text-xs uppercase tracking-wider text-[#E5C983] hover:bg-[#C9A24B] hover:text-[#0E0B0C] transition-colors"
                >
                  <Instagram className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Instagram</span>
                </a>
                <a
                  href={settings.youtubeUrl || BRAND_CONFIG.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#C9A24B]/40 px-4 py-2 text-xs uppercase tracking-wider text-[#E5C983] hover:bg-[#C9A24B] hover:text-[#0E0B0C] transition-colors"
                >
                  <Youtube className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>YouTube Shorts</span>
                </a>
              </div>
            </div>
          </Reveal>

          <GalleryGrid items={reelItems} showFilters={false} limit={6} />
        </div>
      </section>

      {/* 6. LOOKBOOK GALLERY PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-[#C9A24B] font-medium">
                Real Studio Portfolio
              </p>
              <h2 className="font-display text-3xl sm:text-5xl text-[#1B1618] mt-1">
                Bridal &amp; Salon Lookbook
              </h2>
            </div>
            <Link
              href="/gallery"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#1B1618] hover:text-[#C9A24B] transition-colors"
            >
              <span>Open Full Gallery</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <GalleryGrid items={photoItems} showFilters={false} limit={4} />
      </section>

      {/* 7. REVIEWS BLOCK (Admin-managed, honest 0-review seed with Sample Preview) */}
      <section className="bg-[#F2EAE0] py-16 sm:py-20 border-y border-[#C9A24B]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-[#C9A24B] font-medium">
                  Client Voices
                </p>
                <h2 className="font-display text-3xl sm:text-5xl text-[#1B1618] mt-1">
                  Reviews &amp; Feedback
                </h2>
                {!hasRealReviews && (
                  <p className="text-sm text-[#6C6164] mt-2 max-w-xl">
                    Verified client reviews will appear here as they are published from Google and the studio Admin panel. Below are sample layout cards for demo preview.
                  </p>
                )}
              </div>
              <a
                href={settings.googleReviewUrl || BRAND_CONFIG.googleReviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 inline-flex items-center gap-2 rounded-full bg-[#0E0B0C] hover:bg-[#241D20] text-[#FAF6F0] px-6 py-3 text-xs uppercase tracking-widest transition-colors"
              >
                <Star className="w-3.5 h-3.5 text-[#C9A24B] fill-[#C9A24B]" aria-hidden="true" />
                <span>Review us on Google</span>
                <ExternalLink className="w-3 h-3 text-[#C9A24B]" aria-hidden="true" />
              </a>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedReviews.map((rev) => (
              <article
                key={rev.id}
                className="rounded-2xl bg-[#FAF6F0] border border-[#C9A24B]/25 p-6 space-y-4 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1" aria-label={`${rev.rating} out of 5 stars`}>
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star
                        key={i}
                        className="w-4 h-4 text-[#C9A24B] fill-[#C9A24B]"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[10px] uppercase tracking-widest border",
                      rev.isSample
                        ? "bg-[#E8A8B8]/25 border-[#E8A8B8] text-[#1B1618]"
                        : "bg-[#C9A24B]/15 border-[#C9A24B]/40 text-[#1B1618]"
                    )}
                  >
                    {rev.isSample ? "Sample Preview" : rev.source}
                  </span>
                </div>
                <p className="text-sm text-[#1B1618]/85 leading-relaxed">
                  &ldquo;{rev.text}&rdquo;
                </p>
                <p className="text-xs uppercase tracking-wider text-[#6C6164] font-medium">
                  &mdash; {rev.authorName}
                </p>
              </article>
            ))}

            <div className="rounded-2xl bg-[#0E0B0C] text-[#FAF6F0] border border-[#C9A24B]/35 p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <Sparkles className="w-5 h-5 text-[#C9A24B]" aria-hidden="true" />
                <h3 className="font-display text-2xl text-[#E5C983]">
                  Visited Glow Lush Recently?
                </h3>
                <p className="text-sm text-[#FAF6F0]/75 leading-relaxed">
                  Share your experience on Google Maps or Justdial to help brides and salon guests in Vijayawada discover us.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={settings.googleReviewUrl || BRAND_CONFIG.googleReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#C9A24B] text-[#0E0B0C] font-medium px-4 py-2 text-xs uppercase tracking-wider"
                >
                  Google Review
                </a>
                <a
                  href={settings.justdialUrl || BRAND_CONFIG.justdialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A24B]/40 text-[#FAF6F0] px-4 py-2 text-xs uppercase tracking-wider"
                >
                  Justdial
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. MAP + CONTACT & FINAL CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-5 rounded-3xl bg-[#0E0B0C] text-[#FAF6F0] p-7 sm:p-9 border border-[#C9A24B]/30 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <p className="text-xs uppercase tracking-[0.25em] text-[#E5C983]">
                Visit Our Studio
              </p>
              <h2 className="font-display text-3xl sm:text-4xl">
                {BRAND_CONFIG.businessName}
              </h2>
              <div className="space-y-3 text-sm text-[#FAF6F0]/80 pt-2">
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
                <p className="text-xs text-[#FAF6F0]/65 pl-6">
                  {settings.timings}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={settings.googleMapsUrl || BRAND_CONFIG.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#C9A24B] hover:bg-[#E5C983] text-[#0E0B0C] font-semibold px-5 py-3 text-xs uppercase tracking-widest transition-colors"
              >
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Get Directions</span>
              </a>
              <Link
                href="/book"
                className="inline-flex items-center gap-2 rounded-full border border-[#C9A24B]/45 hover:border-[#E5C983] text-[#FAF6F0] px-5 py-3 text-xs uppercase tracking-widest transition-colors"
              >
                <span>Book Appointment</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 min-h-[340px] rounded-3xl overflow-hidden border border-[#C9A24B]/30 shadow-md bg-[#F2EAE0]">
            <iframe
              title="Glow Lush Salon & Makeover Studio location on Google Maps"
              src={BRAND_CONFIG.googleMapsEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full min-h-[340px] border-0"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
