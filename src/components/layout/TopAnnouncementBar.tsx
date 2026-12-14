import Link from "next/link";
import { Sparkles } from "lucide-react";

export function TopAnnouncementBar({ text }: { text: string }) {
  if (!text) return null;
  return (
    <div className="bg-[#181315] text-[#E5C983] border-b border-[#C9A24B]/20 text-xs tracking-wide">
      <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-center gap-2 text-center">
        <Sparkles className="w-3.5 h-3.5 shrink-0 text-[#C9A24B]" aria-hidden="true" />
        <p className="truncate font-normal">{text}</p>
        <Link
          href="/book"
          className="hidden sm:inline-flex items-center underline underline-offset-4 decoration-[#C9A24B]/60 hover:text-white transition-colors shrink-0 ml-1"
        >
          Book Now
        </Link>
      </div>
    </div>
  );
}
