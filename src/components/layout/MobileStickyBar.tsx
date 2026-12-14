import Link from "next/link";
import { Phone, MessageCircle, Calendar } from "lucide-react";
import { buildTelUrl, buildWhatsAppUrl } from "@/lib/utils";

export function MobileStickyBar({
  phone,
  whatsapp,
}: {
  phone: string;
  whatsapp: string;
}) {
  return (
    <div
      className="fixed bottom-0 inset-x-0 z-50 md:hidden bg-[#0E0B0C]/95 backdrop-blur-md border-t border-[#C9A24B]/30 px-3 py-2 shadow-2xl"
      role="region"
      aria-label="Quick contact actions"
    >
      <div className="grid grid-cols-3 gap-2 max-w-md mx-auto">
        <a
          href={buildTelUrl(phone)}
          className="flex items-center justify-center gap-1.5 rounded-full border border-[#C9A24B]/40 text-[#FAF6F0] py-2.5 text-xs font-medium uppercase tracking-wider"
        >
          <Phone className="w-3.5 h-3.5 text-[#C9A24B]" aria-hidden="true" />
          <span>Call</span>
        </a>
        <a
          href={buildWhatsAppUrl(
            "Hi Glow Lush Salon & Makeover Studio, I'd like to book or enquire about a service.",
            whatsapp
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 rounded-full bg-[#1F8A5B] text-white py-2.5 text-xs font-medium uppercase tracking-wider"
        >
          <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>
        <Link
          href="/book"
          className="flex items-center justify-center gap-1.5 rounded-full bg-[#C9A24B] text-[#0E0B0C] py-2.5 text-xs font-semibold uppercase tracking-wider"
        >
          <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Book</span>
        </Link>
      </div>
    </div>
  );
}
