"use client";

import { useMemo, useState, useEffect } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight, Expand } from "lucide-react";
import type { GalleryItem } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ReelCard } from "@/components/ui/ReelCard";

export function GalleryGrid({
  items,
  showFilters = true,
  limit,
}: {
  items: GalleryItem[];
  showFilters?: boolean;
  limit?: number;
}) {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(items.map((i) => i.category)));
    return ["All", ...unique];
  }, [items]);

  const filtered = useMemo(() => {
    const base =
      activeCategory === "All"
        ? items
        : items.filter((item) => item.category === activeCategory);
    return limit ? base.slice(0, limit) : base;
  }, [items, activeCategory, limit]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filtered.length
        );
      }
      if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + filtered.length) % filtered.length
        );
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIndex, filtered.length]);

  const activeItem =
    lightboxIndex !== null ? filtered[lightboxIndex] ?? null : null;

  return (
    <div>
      {showFilters && (
        <div
          className="flex flex-wrap items-center gap-2 mb-8"
          role="tablist"
          aria-label="Filter gallery by category"
        >
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat}
              onClick={() => {
                setActiveCategory(cat);
                setLightboxIndex(null);
              }}
              className={cn(
                "rounded-full px-4 py-2 text-xs uppercase tracking-widest transition-colors cursor-pointer",
                activeCategory === cat
                  ? "bg-[#0E0B0C] text-[#E5C983] border border-[#C9A24B]"
                  : "bg-[#F2EAE0] text-[#1B1618] border border-transparent hover:border-[#C9A24B]/50"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <p className="text-sm text-[#6C6164] py-8 text-center">
          No items found in this category yet.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((item, idx) =>
            item.mediaType === "video" ? (
              <ReelCard
                key={item.id}
                mp4Url={item.url}
                webmUrl={item.webmUrl}
                posterUrl={item.posterUrl}
                caption={item.caption}
                onExpand={() => setLightboxIndex(idx)}
              />
            ) : (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="group relative aspect-[3/4] rounded-2xl overflow-hidden bg-[#181315] border border-[#C9A24B]/20 text-left shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer"
              >
                <Image
                  src={item.url}
                  alt={item.caption || "Glow Lush studio lookbook photo"}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  placeholder={item.blurDataUrl ? "blur" : "empty"}
                  blurDataURL={item.blurDataUrl || undefined}
                  style={{ objectPosition: item.objectPosition || "center 20%" }}
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0E0B0C]/85 via-transparent to-transparent opacity-80 group-hover:opacity-95 transition-opacity"
                />
                <span className="absolute top-3 left-3 rounded-full bg-[#0E0B0C]/70 backdrop-blur-sm px-2.5 py-1 text-[10px] uppercase tracking-widest text-[#E5C983] border border-[#C9A24B]/30">
                  {item.category}
                </span>
                <span
                  aria-hidden="true"
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#0E0B0C]/70 text-[#FAF6F0] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Expand className="w-3.5 h-3.5" />
                </span>
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="text-sm text-[#FAF6F0] leading-snug">
                    {item.caption}
                  </p>
                </div>
              </button>
            )
          )}
        </div>
      )}

      {/* Accessible Lightbox Modal */}
      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.caption || "Gallery preview"}
          className="fixed inset-0 z-50 bg-[#0E0B0C]/92 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative max-w-2xl w-full flex flex-col items-center gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close lightbox"
              className="self-end w-10 h-10 rounded-full bg-white/10 hover:bg-[#C9A24B] text-white hover:text-[#0E0B0C] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative w-full max-h-[75vh] aspect-[9/16] max-w-[420px] rounded-2xl overflow-hidden bg-black border border-[#C9A24B]/30 shadow-2xl">
              {activeItem.mediaType === "video" ? (
                <video
                  key={activeItem.id}
                  controls
                  autoPlay
                  muted
                  playsInline
                  poster={activeItem.posterUrl || undefined}
                  className="w-full h-full object-contain bg-black"
                >
                  {activeItem.webmUrl && (
                    <source src={activeItem.webmUrl} type="video/webm" />
                  )}
                  <source src={activeItem.url} type="video/mp4" />
                </video>
              ) : (
                <Image
                  src={activeItem.url}
                  alt={activeItem.caption || "Glow Lush gallery photo"}
                  fill
                  sizes="420px"
                  className="object-contain"
                />
              )}
            </div>

            <div className="flex items-center justify-between w-full max-w-[420px] gap-4 text-[#FAF6F0]">
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((prev) =>
                    prev === null
                      ? null
                      : (prev - 1 + filtered.length) % filtered.length
                  )
                }
                aria-label="Previous item"
                className="w-10 h-10 rounded-full border border-[#C9A24B]/40 flex items-center justify-center hover:bg-[#C9A24B] hover:text-[#0E0B0C] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <p className="text-sm text-center text-[#FAF6F0]/90">
                {activeItem.caption}
              </p>
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((prev) =>
                    prev === null ? null : (prev + 1) % filtered.length
                  )
                }
                aria-label="Next item"
                className="w-10 h-10 rounded-full border border-[#C9A24B]/40 flex items-center justify-center hover:bg-[#C9A24B] hover:text-[#0E0B0C] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
