"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Calendar,
  MessageCircle,
  CalendarX2,
  Plus,
  Phone,
  FileText,
} from "lucide-react";
import type {
  Appointment,
  AppointmentStatus,
  Stylist,
} from "@/lib/types";
import { buildWhatsAppUrl, cn } from "@/lib/utils";
import { EmptyState } from "../EmptyState";

const STATUS_BADGE: Record<AppointmentStatus, string> = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  confirmed: "bg-emerald-50 text-emerald-800 border-emerald-200",
  completed: "bg-stone-100 text-stone-700 border-stone-200",
  cancelled: "bg-rose-50 text-rose-800 border-rose-200",
};

export function AppointmentsTab({
  appointments,
  stylists,
  globalSearch,
  onUpdateStatus,
  onNewBooking,
}: {
  appointments: Appointment[];
  stylists: Stylist[];
  globalSearch: string;
  onUpdateStatus: (id: string, status: AppointmentStatus) => void;
  onNewBooking: () => void;
}) {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [stylistFilter, setStylistFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<string>("");
  const [localSearch, setLocalSearch] = useState<string>("");

  const searchTerm = (localSearch || globalSearch).trim().toLowerCase();

  const counts = useMemo(() => {
    return {
      all: appointments.length,
      pending: appointments.filter((a) => a.status === "pending").length,
      confirmed: appointments.filter((a) => a.status === "confirmed").length,
      completed: appointments.filter((a) => a.status === "completed").length,
      cancelled: appointments.filter((a) => a.status === "cancelled").length,
    };
  }, [appointments]);

  const filtered = useMemo(() => {
    return appointments.filter((a) => {
      if (statusFilter !== "all" && a.status !== statusFilter) return false;
      if (stylistFilter !== "all") {
        if (stylistFilter === "any") {
          if (a.stylistId) return false;
        } else if (a.stylistId !== stylistFilter) {
          return false;
        }
      }
      if (dateFilter && a.preferredDate !== dateFilter) return false;
      if (searchTerm) {
        const hay =
          `${a.customerName} ${a.customerPhone} ${a.referenceCode} ${a.serviceName} ${a.stylistName}`.toLowerCase();
        if (!hay.includes(searchTerm)) return false;
      }
      return true;
    });
  }, [appointments, statusFilter, stylistFilter, dateFilter, searchTerm]);

  function resetFilters() {
    setStatusFilter("all");
    setStylistFilter("all");
    setDateFilter("");
    setLocalSearch("");
  }

  return (
    <div className="space-y-5">
      {/* Top Action + Summary Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-1">
          {[
            { label: "Total", value: counts.all, tone: "text-[#0F0E0D]" },
            { label: "Pending", value: counts.pending, tone: "text-amber-700" },
            { label: "Confirmed", value: counts.confirmed, tone: "text-emerald-700" },
            { label: "Completed", value: counts.completed, tone: "text-stone-700" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl bg-white border border-[#EAE2D3] px-4 py-3 shadow-xs"
            >
              <p className="text-[11px] uppercase tracking-wider text-[#6C6164]">
                {stat.label}
              </p>
              <p className={cn("font-display text-2xl mt-0.5 tabular-nums", stat.tone)}>
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onNewBooking}
          className="shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-[#0F0E0D] hover:bg-[#241D20] text-[#FAF7F2] px-5 py-3 text-xs uppercase tracking-widest font-medium shadow-xs transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
          <span>New Booking</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="rounded-2xl bg-white border border-[#EAE2D3] p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {(["all", "pending", "confirmed", "completed", "cancelled"] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs uppercase tracking-wider transition-colors cursor-pointer inline-flex items-center gap-1.5",
                  statusFilter === st
                    ? "bg-[#0F0E0D] text-[#E5C983] font-medium"
                    : "bg-[#FAF7F2] text-[#0F0E0D] border border-[#EAE2D3] hover:border-[#C89B3C]"
                )}
              >
                <span>{st}</span>
                <span className="opacity-75 tabular-nums">({counts[st]})</span>
              </button>
            )
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 pt-1">
          <div className="lg:col-span-5 relative">
            <Search
              className="w-4 h-4 text-[#6C6164] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search client name, phone, or GL-ID..."
              aria-label="Filter appointments by client, phone, or ID"
              className="w-full rounded-xl bg-[#FAF7F2] border border-[#EAE2D3] pl-10 pr-3.5 py-2 text-xs text-[#0F0E0D] focus:border-[#C89B3C] focus:outline-none"
            />
          </div>

          <div className="lg:col-span-4">
            <select
              aria-label="Filter by stylist"
              value={stylistFilter}
              onChange={(e) => setStylistFilter(e.target.value)}
              className="w-full rounded-xl bg-[#FAF7F2] border border-[#EAE2D3] px-3.5 py-2 text-xs text-[#0F0E0D] focus:border-[#C89B3C] focus:outline-none"
            >
              <option value="all">All Stylists</option>
              <option value="any">Any Available Stylist</option>
              {stylists.map((sty) => (
                <option key={sty.id} value={sty.id}>
                  {sty.name}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3 flex items-center gap-2">
            <div className="relative flex-1">
              <Calendar
                className="w-3.5 h-3.5 text-[#C89B3C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                aria-label="Filter appointments by date"
                className="w-full rounded-xl bg-[#FAF7F2] border border-[#EAE2D3] pl-8 pr-2.5 py-2 text-xs text-[#0F0E0D] focus:border-[#C89B3C] focus:outline-none"
              />
            </div>
            {(statusFilter !== "all" ||
              stylistFilter !== "all" ||
              dateFilter ||
              localSearch) && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs text-[#8C681B] hover:underline shrink-0 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Appointments Table (Desktop) + Cards (Mobile) */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={CalendarX2}
          title="No matching appointments"
          description="Try clearing your date, stylist, or status filters to see all client booking requests."
          actionLabel="Reset Filters"
          onAction={resetFilters}
        />
      ) : (
        <>
          <div className="hidden lg:block rounded-2xl bg-white border border-[#EAE2D3] shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#EAE2D3] bg-[#FAF7F2] text-[11px] uppercase tracking-wider text-[#6C6164]">
                    <th className="py-3.5 px-5 font-medium">Booking ID</th>
                    <th className="py-3.5 px-4 font-medium">Client Details</th>
                    <th className="py-3.5 px-4 font-medium">Service &amp; Stylist</th>
                    <th className="py-3.5 px-4 font-medium">Date &amp; Time</th>
                    <th className="py-3.5 px-4 font-medium">Notes</th>
                    <th className="py-3.5 px-4 font-medium">Status</th>
                    <th className="py-3.5 px-5 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE2D3] text-sm">
                  {filtered.map((apt) => (
                    <tr
                      key={apt.id}
                      className="hover:bg-[#FAF7F2]/60 transition-colors align-top"
                    >
                      <td className="py-4 px-5">
                        <span className="inline-block font-mono text-xs bg-[#FAF7F2] border border-[#EAE2D3] px-2.5 py-1 rounded-md tabular-nums">
                          {apt.referenceCode}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <p className="font-semibold text-[#0F0E0D]">
                          {apt.customerName}
                        </p>
                        <p className="text-xs text-[#6C6164] inline-flex items-center gap-1 mt-0.5 tabular-nums">
                          <Phone className="w-3 h-3 text-[#C89B3C]" aria-hidden="true" />
                          <span>{apt.customerPhone}</span>
                        </p>
                      </td>
                      <td className="py-4 px-4">
                        <span className="inline-block rounded-full bg-[#FAF7F2] border border-[#EAE2D3] px-2.5 py-0.5 text-xs font-medium text-[#0F0E0D]">
                          {apt.serviceName}
                        </span>
                        <p className="text-xs text-[#6C6164] mt-1">
                          {apt.stylistName}
                        </p>
                      </td>
                      <td className="py-4 px-4 tabular-nums">
                        <p className="font-medium text-[#0F0E0D]">
                          {apt.preferredDate}
                        </p>
                        <p className="text-xs text-[#6C6164] mt-0.5">
                          {apt.preferredTime}
                        </p>
                      </td>
                      <td className="py-4 px-4 max-w-[220px]">
                        {apt.notes ? (
                          <p
                            title={apt.notes}
                            className="text-xs text-[#6C6164] line-clamp-2 flex items-start gap-1"
                          >
                            <FileText className="w-3.5 h-3.5 text-[#C89B3C] shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{apt.notes}</span>
                          </p>
                        ) : (
                          <span className="text-xs text-[#6C6164]/50">—</span>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <select
                          aria-label={`Change status for ${apt.customerName}`}
                          value={apt.status}
                          onChange={(e) =>
                            onUpdateStatus(
                              apt.id,
                              e.target.value as AppointmentStatus
                            )
                          }
                          className={cn(
                            "rounded-full border px-3 py-1.5 text-[11px] uppercase tracking-wider font-medium cursor-pointer focus:outline-none",
                            STATUS_BADGE[apt.status]
                          )}
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="py-4 px-5 text-right">
                        <a
                          href={buildWhatsAppUrl(
                            `Hello ${apt.customerName}, your appointment (${apt.referenceCode}) at Glow Lush Salon & Makeover Studio for ${apt.serviceName} on ${apt.preferredDate} at ${apt.preferredTime} is ${apt.status.toUpperCase()}.`,
                            apt.customerPhone
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#1B8755] hover:bg-[#166E45] text-white px-3.5 py-1.5 text-xs font-medium transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>WhatsApp Reply</span>
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile / Tablet Card List */}
          <div className="lg:hidden space-y-3">
            {filtered.map((apt) => (
              <div
                key={apt.id}
                className="rounded-2xl bg-white border border-[#EAE2D3] p-5 shadow-xs space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-2xl text-[#0F0E0D]">
                      {apt.customerName}
                    </h3>
                    <p className="text-xs text-[#6C6164] tabular-nums">
                      {apt.customerPhone}
                    </p>
                  </div>
                  <span className="font-mono text-xs bg-[#FAF7F2] border border-[#EAE2D3] px-2.5 py-1 rounded tabular-nums">
                    {apt.referenceCode}
                  </span>
                </div>

                <div className="text-xs text-[#6C6164] space-y-1">
                  <p>
                    <strong className="text-[#0F0E0D]">{apt.serviceName}</strong>{" "}
                    &middot; {apt.stylistName}
                  </p>
                  <p className="tabular-nums">
                    {apt.preferredDate} at {apt.preferredTime}
                  </p>
                </div>

                {apt.notes && (
                  <p className="text-xs text-[#6C6164] bg-[#FAF7F2] border border-[#EAE2D3] p-2.5 rounded-xl">
                    {apt.notes}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EAE2D3]">
                  <select
                    aria-label={`Change status for ${apt.customerName}`}
                    value={apt.status}
                    onChange={(e) =>
                      onUpdateStatus(apt.id, e.target.value as AppointmentStatus)
                    }
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-[11px] uppercase tracking-wider font-medium",
                      STATUS_BADGE[apt.status]
                    )}
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  <a
                    href={buildWhatsAppUrl(
                      `Hello ${apt.customerName}, your appointment (${apt.referenceCode}) at Glow Lush Salon & Makeover Studio for ${apt.serviceName} on ${apt.preferredDate} at ${apt.preferredTime} is ${apt.status.toUpperCase()}.`,
                      apt.customerPhone
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#1B8755] text-white px-4 py-1.5 text-xs font-medium"
                  >
                    <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>WhatsApp Reply</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
