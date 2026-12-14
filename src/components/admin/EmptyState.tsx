"use client";

import type { LucideIcon } from "lucide-react";

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="rounded-2xl bg-white border border-[#EAE2D3] p-10 text-center flex flex-col items-center justify-center gap-3 shadow-xs">
      <div className="w-12 h-12 rounded-2xl bg-[#FAF7F2] border border-[#EAE2D3] flex items-center justify-center text-[#C89B3C]">
        <Icon className="w-6 h-6" aria-hidden="true" />
      </div>
      <h3 className="font-display text-2xl text-[#0F0E0D]">{title}</h3>
      <p className="text-sm text-[#6C6164] max-w-md">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#0F0E0D] hover:bg-[#241D20] text-[#FAF7F2] px-5 py-2.5 text-xs uppercase tracking-widest font-medium transition-colors cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
