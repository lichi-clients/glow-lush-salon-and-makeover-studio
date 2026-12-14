"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Sparkles, ArrowRight } from "lucide-react";
import type { Service } from "@/lib/types";

export function HeroQuickBook({ services }: { services: Service[] }) {
  const router = useRouter();
  const [serviceId, setServiceId] = useState(services[0]?.id ?? "");
  const [preferredDate, setPreferredDate] = useState(() => {
    const tomorrow = new Date(Date.now() + 86400000);
    return tomorrow.toISOString().slice(0, 10);
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (serviceId) params.set("serviceId", serviceId);
    if (preferredDate) params.set("date", preferredDate);
    router.push(`/book?${params.toString()}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Quick appointment booking"
      className="rounded-2xl bg-[#181315]/95 border border-[#C9A24B]/35 p-4 sm:p-5 shadow-2xl backdrop-blur-md"
    >
      <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#E5C983] mb-3.5">
        <Sparkles className="w-3.5 h-3.5 text-[#C9A24B]" aria-hidden="true" />
        <span>Book in a Minute</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
        <div className="sm:col-span-5">
          <label
            htmlFor="hero-service"
            className="block text-[11px] uppercase tracking-wider text-[#FAF6F0]/70 mb-1.5"
          >
            Select Service
          </label>
          <select
            id="hero-service"
            value={serviceId}
            onChange={(e) => setServiceId(e.target.value)}
            className="w-full rounded-xl bg-[#0E0B0C] border border-[#C9A24B]/30 text-[#FAF6F0] text-sm px-3.5 py-2.5 focus:border-[#E5C983] focus:outline-none"
          >
            {services.map((srv) => (
              <option key={srv.id} value={srv.id}>
                {srv.name}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-4">
          <label
            htmlFor="hero-date"
            className="block text-[11px] uppercase tracking-wider text-[#FAF6F0]/70 mb-1.5"
          >
            Preferred Date
          </label>
          <div className="relative">
            <Calendar
              className="w-4 h-4 text-[#C9A24B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="hero-date"
              type="date"
              value={preferredDate}
              min={new Date().toISOString().slice(0, 10)}
              onChange={(e) => setPreferredDate(e.target.value)}
              className="w-full rounded-xl bg-[#0E0B0C] border border-[#C9A24B]/30 text-[#FAF6F0] text-sm pl-9 pr-3 py-2.5 focus:border-[#E5C983] focus:outline-none [color-scheme:dark]"
            />
          </div>
        </div>

        <div className="sm:col-span-3">
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#C9A24B] hover:bg-[#E5C983] text-[#0E0B0C] font-semibold text-xs uppercase tracking-widest py-3 px-4 transition-colors cursor-pointer"
          >
            <span>Continue</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </form>
  );
}
