"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Expand } from "lucide-react";
import { cn } from "@/lib/utils";

interface ReelCardProps {
  mp4Url: string;
  webmUrl?: string | null;
  posterUrl?: string | null;
  caption: string;
  onExpand?: () => void;
  className?: string;
}

export function ReelCard({
  mp4Url,
  webmUrl,
  posterUrl,
  caption,
  onExpand,
  className,
}: ReelCardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShouldLoad(true);
            if (!prefersReduced && videoRef.current) {
              videoRef.current
                .play()
                .then(() => setIsPlaying(true))
                .catch(() => setIsPlaying(false));
            }
          } else if (videoRef.current) {
            videoRef.current.pause();
            setIsPlaying(false);
          }
        }
      },
      { threshold: 0.35, rootMargin: "120px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className={cn(
        "group relative aspect-[9/16] rounded-2xl overflow-hidden bg-[#181315] border border-[#C9A24B]/20 shadow-md",
        className
      )}
    >
      <video
        ref={videoRef}
        muted
        loop
        playsInline
        preload={shouldLoad ? "metadata" : "none"}
        poster={posterUrl || undefined}
        aria-label={caption}
        className="w-full h-full object-cover"
      >
        {shouldLoad && webmUrl && <source src={webmUrl} type="video/webm" />}
        {shouldLoad && <source src={mp4Url} type="video/mp4" />}
      </video>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E0B0C]/85 via-transparent to-black/20"
      />

      {!isPlaying && (
        <div className="pointer-events-none absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-black/60 backdrop-blur-sm px-2.5 py-1 text-[11px] uppercase tracking-wider text-[#E5C983] border border-[#C9A24B]/30">
          <Play className="w-3 h-3 fill-current" aria-hidden="true" />
          <span>Reel</span>
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 p-3.5 flex items-end justify-between gap-2">
        <p className="text-xs sm:text-sm text-[#FAF6F0] font-normal leading-snug line-clamp-2">
          {caption}
        </p>
        {onExpand && (
          <button
            type="button"
            onClick={onExpand}
            aria-label={`Open ${caption} in lightbox`}
            className="shrink-0 w-8 h-8 rounded-full bg-[#0E0B0C]/75 hover:bg-[#C9A24B] text-[#FAF6F0] hover:text-[#0E0B0C] flex items-center justify-center border border-[#C9A24B]/40 transition-colors"
          >
            <Expand className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
