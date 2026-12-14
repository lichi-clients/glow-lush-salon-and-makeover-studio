import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/utils";

export function WhatsAppFloat({ whatsapp }: { whatsapp: string }) {
  return (
    <a
      href={buildWhatsAppUrl(
        "Hello Glow Lush Salon & Makeover Studio! I would like to enquire about an appointment.",
        whatsapp
      )}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Glow Lush on WhatsApp"
      className="hidden md:inline-flex fixed bottom-6 right-6 z-40 items-center gap-2.5 rounded-full bg-[#1B8755] hover:bg-[#166E45] text-white pl-4 pr-5 py-3 shadow-xl border border-white/15 transition-transform duration-200 hover:scale-105"
    >
      <MessageCircle className="w-5 h-5" aria-hidden="true" />
      <span className="text-xs font-medium uppercase tracking-wider">WhatsApp</span>
    </a>
  );
}
