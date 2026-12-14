"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, Clock, MessageCircle, Calendar, Sparkles } from "lucide-react";
import type { Category, Service } from "@/lib/types";
import { buildWhatsAppUrl, cn, formatPrice } from "@/lib/utils";

const SERVICE_IMAGES: Record<string, string> = {
  "srv-bridal-makeup": "/media/photos/bridal-saree-2.webp",
  "srv-christian-bridal": "/media/photos/bridal-gown-1.webp",
  "srv-party-makeup": "/media/photos/bridal-gown-2.webp",
  "srv-hair-styling": "/media/photos/hair-curls.webp",
  "srv-haircut": "/media/photos/haircut-neon-wall.webp",
  "srv-saree-draping": "/media/photos/saree-half-saree.webp",
  "srv-mehandi": "/media/photos/bridal-saree-1.webp",
};

const PLACEHOLDER_VARIANTS: Record<string, number> = {
  "srv-hair-colour": 0,
  "srv-facial": 1,
  "srv-waxing": 2,
  "srv-threading": 3,
};

const PLACEHOLDER_BACKGROUNDS = [
  "radial-gradient(ellipse at 24% 22%, rgba(212,175,55,.33), transparent 38%), linear-gradient(135deg, #211B18, #604C38)",
  "radial-gradient(ellipse at 78% 24%, rgba(232,194,163,.52), transparent 36%), linear-gradient(140deg, #F0E7D7, #A68A68)",
  "radial-gradient(ellipse at 18% 82%, rgba(212,175,55,.28), transparent 40%), linear-gradient(135deg, #312923, #887258)",
  "radial-gradient(ellipse at 76% 75%, rgba(245,226,187,.5), transparent 35%), linear-gradient(145deg, #D9C9AE, #6A5747)",
  "radial-gradient(ellipse at 50% 20%, rgba(212,175,55,.38), transparent 40%), linear-gradient(135deg, #171615, #786449)",
  "radial-gradient(ellipse at 20% 28%, rgba(243,214,177,.55), transparent 38%), linear-gradient(145deg, #9C7654, #29211D)",
];

function isAllowedImageUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  if (value.startsWith("/") && !value.startsWith("//")) return true;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl) return false;

  try {
    const imageUrl = new URL(value);
    const storageOrigin = new URL(supabaseUrl).origin;
    return (
      imageUrl.protocol === "https:" &&
      imageUrl.origin === storageOrigin &&
      imageUrl.pathname.startsWith("/storage/v1/object/public/salon-media/")
    );
  } catch {
    return false;
  }
}

function getServiceImage(service: Service) {
  const imageFields: Service & {
    image?: unknown;
    imageUrl?: unknown;
    thumbnail?: unknown;
  } = service;
  const suppliedImage = [
    imageFields.image,
    imageFields.imageUrl,
    imageFields.thumbnail,
  ].find(isAllowedImageUrl);

  return suppliedImage || SERVICE_IMAGES[service.id] || null;
}

function getPlaceholderVariant(serviceId: string) {
  const configuredVariant = PLACEHOLDER_VARIANTS[serviceId];
  if (configuredVariant !== undefined) return configuredVariant;
  return Array.from(serviceId).reduce((sum, character) => sum + character.charCodeAt(0), 0) % PLACEHOLDER_BACKGROUNDS.length;
}

function ServiceCard({
  service,
  category,
  whatsapp,
}: {
  service: Service;
  category: Category;
  whatsapp: string;
}) {
  const image = getServiceImage(service);
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = image !== null && !imageFailed;
  const placeholderVariant = getPlaceholderVariant(service.id);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#EAE2D3] bg-white shadow-[0_8px_24px_rgba(47,37,24,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-[#C89B3C]/60 hover:shadow-[0_18px_38px_rgba(47,37,24,0.13)]">
      <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-[#3D3027] via-[#75604A] to-[#C7AA77]">
        {showImage ? (
          <Image
            src={image}
            alt={`${service.name} at Glow Lush Salon & Makeover Studio`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center overflow-hidden transition-transform duration-500 ease-out group-hover:scale-105"
            style={{ backgroundImage: PLACEHOLDER_BACKGROUNDS[placeholderVariant] }}
          >
            <span className="absolute h-44 w-44 rounded-full border border-white/20" />
            <span className="absolute h-32 w-32 rounded-full border border-[#E5C983]/35" />
            <span className="font-display text-[8rem] leading-none text-white/20">
              {service.name.trim().charAt(0).toUpperCase()}
            </span>
            <span className="absolute bottom-7 max-w-[80%] truncate text-[10px] uppercase tracking-[0.24em] text-white/75">
              {service.name}
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F0E0D]/70 via-[#0F0E0D]/5 to-[#0F0E0D]/10" />
        <span className="absolute left-4 top-4 inline-flex max-w-[75%] items-center gap-1.5 truncate rounded-full border border-white/25 bg-[#0F0E0D]/45 px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] text-white backdrop-blur-sm">
          <Sparkles className="h-3 w-3 shrink-0 text-[#E5C983]" aria-hidden="true" />
          {category.name}
        </span>
        {service.isPopular && (
          <span className="absolute bottom-4 left-4 rounded-full border border-[#E5C983]/50 bg-[#0F0E0D]/55 px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] text-[#F2DCA4] backdrop-blur-sm">
            Studio favourite
          </span>
        )}
        <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-[#FAF7F2] px-3 py-1.5 text-xs font-semibold text-[#241D20] shadow-lg tabular-nums">
          {formatPrice(service.price)}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="min-h-[3.5rem] font-display text-[1.65rem] leading-tight text-[#0F0E0D] sm:text-[1.8rem]">
            {service.name}
          </h3>
        </div>
        <div className="mt-1 min-h-7">
          {service.duration && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF7F2] px-2.5 py-1 text-[11px] font-medium text-[#6C6164]">
              <Clock className="h-3.5 w-3.5 text-[#B1842E]" aria-hidden="true" />
              <span>{service.duration}</span>
            </span>
          )}
        </div>
        <p className="mt-3 min-h-[3rem] line-clamp-2 text-sm leading-6 text-[#6C6164]">
          {service.description}
        </p>

        <div className="mt-auto grid grid-cols-1 gap-2.5 border-t border-[#F0EADD] pt-5 sm:grid-cols-2">
          <Link
            href={`/book?serviceId=${encodeURIComponent(service.id)}`}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-[#0F0E0D] px-3 py-2.5 text-[10px] font-medium uppercase tracking-[0.13em] text-[#FAF7F2] transition-colors hover:bg-[#2B2521] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89B3C] sm:text-[11px]"
          >
            <Calendar className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
            <span>Book Slot</span>
          </Link>
          <a
            href={buildWhatsAppUrl(
              `Hi Glow Lush Salon & Makeover Studio, could you please share pricing and availability for "${service.name}"?`,
              whatsapp
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-[#D8CEBC] bg-white px-3 py-2.5 text-[10px] font-medium uppercase tracking-[0.13em] text-[#3F3733] transition-colors hover:border-[#C89B3C] hover:bg-[#FAF7F2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89B3C] sm:text-[11px]"
          >
            <MessageCircle className="h-3.5 w-3.5 text-[#1B8755]" aria-hidden="true" />
            <span>Ask on WhatsApp</span>
          </a>
        </div>
      </div>
    </article>
  );
}

export function ServicesCatalog({
  categories,
  services,
  whatsapp,
  initialCategorySlug,
}: {
  categories: Category[];
  services: Service[];
  whatsapp: string;
  initialCategorySlug?: string;
}) {
  const [selectedSlug, setSelectedSlug] = useState<string>(
    initialCategorySlug && categories.some((c) => c.slug === initialCategorySlug)
      ? initialCategorySlug
      : "all"
  );
  const [query, setQuery] = useState("");

  const filteredCategories = useMemo(() => {
    return selectedSlug === "all"
      ? categories
      : categories.filter((c) => c.slug === selectedSlug);
  }, [categories, selectedSlug]);

  const normalizedQuery = query.trim().toLowerCase();

  function getCategoryServices(category: Category) {
    return services.filter((service) => {
      if (service.categoryId !== category.id) return false;
      if (!normalizedQuery) return true;
      return (
        service.name.toLowerCase().includes(normalizedQuery) ||
        service.description.toLowerCase().includes(normalizedQuery)
      );
    });
  }

  const hasMatches = filteredCategories.some(
    (category) => getCategoryServices(category).length > 0
  );

  return (
    <div className="space-y-9 sm:space-y-12">
      <div className="rounded-2xl border border-[#EAE2D3] bg-white p-4 shadow-[0_8px_24px_rgba(47,37,24,0.05)] sm:p-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex min-w-0 flex-wrap items-center gap-2" role="tablist" aria-label="Service categories">
            <button
              type="button"
              role="tab"
              aria-selected={selectedSlug === "all"}
              onClick={() => setSelectedSlug("all")}
              className={cn(
                "rounded-full border px-4 py-2.5 text-[10px] font-medium uppercase tracking-[0.14em] transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89B3C] sm:text-[11px]",
                selectedSlug === "all"
                  ? "border-[#0F0E0D] bg-[#0F0E0D] text-[#E5C983] shadow-md"
                  : "border-[#EAE2D3] bg-[#FAF7F2] text-[#514843] hover:border-[#C89B3C] hover:bg-white"
              )}
            >
              All Categories
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={selectedSlug === category.slug}
                onClick={() => setSelectedSlug(category.slug)}
                className={cn(
                  "rounded-full border px-4 py-2.5 text-[10px] font-medium uppercase tracking-[0.14em] transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89B3C] sm:text-[11px]",
                  selectedSlug === category.slug
                    ? "border-[#0F0E0D] bg-[#0F0E0D] text-[#E5C983] shadow-md"
                    : "border-[#EAE2D3] bg-[#FAF7F2] text-[#514843] hover:border-[#C89B3C] hover:bg-white"
                )}
              >
                {category.name}
              </button>
            ))}
          </div>

          <div className="relative w-full shrink-0 xl:w-72">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A8152]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search bridal, facial, curls..."
              aria-label="Search salon services"
              className="w-full rounded-full border border-[#EAE2D3] bg-[#FAF7F2] py-3 pl-11 pr-4 text-sm text-[#1B1618] placeholder:text-[#817873] transition-colors focus:border-[#C89B3C] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {hasMatches ? (
        <div className="space-y-12 sm:space-y-16">
          {filteredCategories.map((category) => {
            const categoryServices = getCategoryServices(category);
            if (categoryServices.length === 0) return null;

            return (
              <section key={category.id} aria-labelledby={`cat-${category.slug}`} className="space-y-5 sm:space-y-6">
                <div className="flex flex-col gap-3 border-b border-[#DCCFB8] pb-4 sm:flex-row sm:items-end sm:justify-between">
                  <div className="max-w-3xl">
                    <p className="mb-1 text-[10px] uppercase tracking-[0.23em] text-[#9A7530]">The collection</p>
                    <h2
                      id={`cat-${category.slug}`}
                      className="font-display text-3xl leading-tight text-[#0F0E0D] sm:text-4xl"
                    >
                      {category.name}
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-[#6C6164]">{category.description}</p>
                  </div>
                  <span className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-[#EAE2D3] bg-white px-3.5 py-2 text-[10px] font-medium uppercase tracking-[0.15em] text-[#65594D]">
                    <span className="tabular-nums text-[#9A7530]">{categoryServices.length}</span>
                    {categoryServices.length === 1 ? "Service" : "Services"}
                  </span>
                </div>

                <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {categoryServices.map((service) => (
                    <ServiceCard
                      key={service.id}
                      service={service}
                      category={category}
                      whatsapp={whatsapp}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#D8CEBC] bg-white px-5 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FAF7F2] text-[#A57C32]">
            <Search className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-2xl text-[#0F0E0D]">No matching services</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#6C6164]">
            Try a different search or choose another category to explore the full studio menu.
          </p>
        </div>
      )}
    </div>
  );
}
