"use client";

import Image from "next/image";
import {
  CalendarCheck2,
  Clock,
  CheckCircle2,
  Scissors,
  MessageCircle,
  ArrowUpRight,
  TrendingUp,
  UserCheck,
} from "lucide-react";
import type {
  AppointmentStatus,
  SalonStoreSnapshot,
} from "@/lib/types";
import { buildWhatsAppUrl, cn } from "@/lib/utils";
import { EmptyState } from "../EmptyState";

const STATUS_BADGE: Record<AppointmentStatus, string> = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  confirmed: "bg-emerald-50 text-emerald-800 border-emerald-200",
  completed: "bg-stone-100 text-stone-700 border-stone-200",
  cancelled: "bg-rose-50 text-rose-800 border-rose-200",
};

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0] || "")
    .join("")
    .toUpperCase();
}

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function OverviewTab({
  snapshot,
  onNavigateAppointments,
  onUpdateStatus,
  onNewBooking,
}: {
  snapshot: SalonStoreSnapshot;
  onNavigateAppointments: () => void;
  onUpdateStatus: (id: string, status: AppointmentStatus) => void;
  onNewBooking: () => void;
}) {
  const today = dateKey(new Date());
  const weeklyBookings = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const key = dateKey(date);
    return {
      label: date.toLocaleDateString("en-IN", { weekday: "short" }),
      count: snapshot.appointments.filter((appointment) => appointment.preferredDate === key).length,
      key,
    };
  });
  const weeklyMax = Math.max(1, ...weeklyBookings.map((day) => day.count));
  const totalBookings = snapshot.appointments.length;
  const todayCount = snapshot.appointments.filter(
    (a) => a.preferredDate === today
  ).length;
  const pendingCount = snapshot.appointments.filter(
    (a) => a.status === "pending"
  ).length;
  const confirmedCount = snapshot.appointments.filter(
    (a) => a.status === "confirmed"
  ).length;
  const activeServicesCount = snapshot.services.filter((s) => s.isActive).length;

  const kpiCards = [
    {
      label: "Today's Bookings",
      value: todayCount,
      hint: todayCount > 0 ? "Scheduled for today" : "Open slots today",
      badge: "Live Today",
      icon: CalendarCheck2,
      tone: "bg-[#C89B3C]/15 text-[#8C681B] border-[#C89B3C]/30",
    },
    {
      label: "Pending Requests",
      value: pendingCount,
      hint:
        totalBookings > 0
          ? `${Math.round((pendingCount / totalBookings) * 100)}% awaiting reply`
          : "All caught up",
      badge: "Action Needed",
      icon: Clock,
      tone: "bg-amber-50 text-amber-800 border-amber-200",
    },
    {
      label: "Confirmed Visits",
      value: confirmedCount,
      hint:
        totalBookings > 0
          ? `${Math.round((confirmedCount / totalBookings) * 100)}% of total pipeline`
          : "Ready for confirmation",
      badge: "On Track",
      icon: CheckCircle2,
      tone: "bg-emerald-50 text-emerald-800 border-emerald-200",
    },
    {
      label: "Active Services",
      value: activeServicesCount,
      hint: `Across ${snapshot.categories.length} studio categories`,
      badge: "Menu Live",
      icon: Scissors,
      tone: "bg-stone-100 text-stone-800 border-stone-200",
    },
  ];

  // Category breakdown (services + demand weight)
  const categoryStats = snapshot.categories.map((cat) => {
    const srvIds = new Set(
      snapshot.services.filter((s) => s.categoryId === cat.id).map((s) => s.id)
    );
    const bookingCount = snapshot.appointments.filter((a) =>
      srvIds.has(a.serviceId)
    ).length;
    const serviceCount = srvIds.size;
    return {
      id: cat.id,
      name: cat.name,
      serviceCount,
      bookingCount,
    };
  });

  const maxServices = Math.max(1, ...categoryStats.map((c) => c.serviceCount));

  // Status pipeline bars
  const statusBreakdown: Array<{
    label: string;
    count: number;
    barColor: string;
  }> = [
    { label: "Pending", count: pendingCount, barColor: "bg-amber-500" },
    { label: "Confirmed", count: confirmedCount, barColor: "bg-emerald-600" },
    {
      label: "Completed",
      count: snapshot.appointments.filter((a) => a.status === "completed").length,
      barColor: "bg-[#0F0E0D]",
    },
    {
      label: "Cancelled",
      count: snapshot.appointments.filter((a) => a.status === "cancelled").length,
      barColor: "bg-rose-400",
    },
  ];

  return (
    <div className="space-y-6">
      {/* 4 Rich KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl bg-white border border-[#EAE2D3] p-5 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FAF7F2] border border-[#EAE2D3] flex items-center justify-center text-[#C89B3C]">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <span
                  className={cn(
                    "rounded-full border px-2.5 py-0.5 text-[10px] uppercase tracking-wider font-medium",
                    card.tone
                  )}
                >
                  {card.badge}
                </span>
              </div>
              <div className="mt-4">
                <p className="text-xs uppercase tracking-wider text-[#6C6164]">
                  {card.label}
                </p>
                <p className="font-display text-4xl text-[#0F0E0D] mt-1 tabular-nums">
                  {card.value}
                </p>
                <p className="text-xs text-[#6C6164] mt-1.5 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3 text-[#C89B3C]" aria-hidden="true" />
                  <span>{card.hint}</span>
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* 2-Column Analytics & Schedule Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Studio Pipeline & Category Breakdown */}
        <section className="lg:col-span-7 rounded-2xl bg-white border border-[#EAE2D3] p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#C89B3C] font-medium">
                Studio Insights
              </p>
              <h2 className="font-display text-2xl text-[#0F0E0D]">
                Bookings &amp; Catalog Overview
              </h2>
            </div>
            <span className="text-xs text-[#6C6164] tabular-nums">
              {totalBookings} total requests
            </span>
          </div>

          {/* Pipeline mini-bar distribution */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {statusBreakdown.map((item) => {
              const pct =
                totalBookings > 0
                  ? Math.round((item.count / totalBookings) * 100)
                  : 0;
              return (
                <div
                  key={item.label}
                  className="rounded-xl bg-[#FAF7F2] border border-[#EAE2D3] p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#6C6164]">{item.label}</span>
                    <span className="font-semibold text-[#0F0E0D] tabular-nums">
                      {item.count}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#EAE2D3] overflow-hidden">
                    <div
                      className={cn("h-full rounded-full transition-all", item.barColor)}
                      style={{ width: `${Math.max(pct, item.count > 0 ? 14 : 0)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl border border-[#EAE2D3] bg-[#FAF7F2] p-4">
            <div className="flex items-center justify-between gap-2 mb-4">
              <p className="text-xs uppercase tracking-wider text-[#6C6164] font-medium">Weekly bookings</p>
              <span className="text-[11px] text-[#8C681B] tabular-nums">{weeklyBookings.reduce((total, day) => total + day.count, 0)} this week</span>
            </div>
            <div className="grid grid-cols-7 gap-2 items-end h-24" aria-label="Bookings over the last seven days">
              {weeklyBookings.map((day) => (
                <div key={day.key} className="h-full flex flex-col items-center justify-end gap-1.5">
                  <span className="text-[10px] text-[#6C6164] tabular-nums">{day.count}</span>
                  <div className="w-full max-w-8 h-14 flex items-end">
                    <div className="w-full rounded-t-md bg-gradient-to-t from-[#C89B3C] to-[#D4AF37] transition-all" style={{ height: `${Math.max(8, (day.count / weeklyMax) * 100)}%` }} />
                  </div>
                  <span className="text-[10px] text-[#6C6164]">{day.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Category Service Mix */}
          <div className="space-y-3 pt-1">
            <p className="text-xs uppercase tracking-wider text-[#6C6164] font-medium">
              Service Categories &amp; Booking Activity
            </p>
            <div className="space-y-3">
              {categoryStats.map((cat) => {
                const widthPct = Math.round((cat.serviceCount / maxServices) * 100);
                return (
                  <div key={cat.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#0F0E0D]">
                        {cat.name}
                      </span>
                      <span className="text-[#6C6164] tabular-nums">
                        {cat.serviceCount} services &middot; {cat.bookingCount} bookings
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#FAF7F2] border border-[#EAE2D3] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#C89B3C] to-[#D4AF37]"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right: Today's Stylist Schedule */}
        <section className="lg:col-span-5 rounded-2xl bg-white border border-[#EAE2D3] p-6 shadow-xs flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#C89B3C] font-medium">
                  Team Roster
                </p>
                <h2 className="font-display text-2xl text-[#0F0E0D]">
                  Today&apos;s Stylist Schedule
                </h2>
              </div>
              <UserCheck className="w-5 h-5 text-[#C89B3C]" aria-hidden="true" />
            </div>

            <div className="space-y-3">
              {snapshot.stylists
                .filter((s) => s.isActive)
                .map((sty) => {
                  const todaysAssigned = snapshot.appointments.filter(
                    (a) =>
                      a.stylistId === sty.id &&
                      a.preferredDate === today &&
                      a.status !== "cancelled"
                  ).length;

                  return (
                    <div
                      key={sty.id}
                      className="rounded-xl bg-[#FAF7F2] border border-[#EAE2D3] p-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative w-11 h-11 rounded-full overflow-hidden border border-[#C89B3C]/40 bg-[#0F0E0D] shrink-0">
                          {sty.photoUrl ? (
                            <Image
                              src={sty.photoUrl}
                              alt={sty.name}
                              fill
                              sizes="44px"
                              className="object-cover object-[center_18%]"
                            />
                          ) : (
                            <span className="w-full h-full flex items-center justify-center text-xs text-[#D4AF37] font-semibold">
                              {getInitials(sty.name)}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#0F0E0D] truncate">
                            {sty.name}
                          </p>
                          <p className="text-xs text-[#6C6164] truncate">
                            {sty.specialties[0] || sty.role}
                          </p>
                        </div>
                      </div>
                      <span
                        className={cn(
                          "shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tabular-nums",
                          todaysAssigned > 0
                            ? "bg-amber-50 text-amber-800 border-amber-200"
                            : "bg-emerald-50 text-emerald-800 border-emerald-200"
                        )}
                      >
                        {todaysAssigned > 0
                          ? `${todaysAssigned} booked`
                          : "Available"}
                      </span>
                    </div>
                  );
                })}
            </div>
          </div>

          <button
            type="button"
            onClick={onNewBooking}
            className="w-full rounded-full border border-[#C89B3C]/45 hover:bg-[#0F0E0D] hover:text-[#FAF7F2] text-[#0F0E0D] py-2.5 text-xs uppercase tracking-widest font-medium transition-colors cursor-pointer"
          >
            + Log Walk-In / Phone Booking
          </button>
        </section>
      </div>

      {/* Latest Appointment Requests */}
      <section className="rounded-2xl bg-white border border-[#EAE2D3] p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#C89B3C] font-medium">
              Incoming Queue
            </p>
            <h2 className="font-display text-2xl text-[#0F0E0D]">
              Latest Appointment Requests
            </h2>
          </div>
          <button
            type="button"
            onClick={onNavigateAppointments}
            className="inline-flex items-center gap-1 text-xs uppercase tracking-wider text-[#8C681B] hover:text-[#0F0E0D] font-medium cursor-pointer"
          >
            <span>View All</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {snapshot.appointments.length === 0 ? (
          <EmptyState
            icon={CalendarCheck2}
            title="No appointment requests yet"
            description="New bookings submitted online or logged by your front desk will appear here."
            actionLabel="+ Log Booking"
            onAction={onNewBooking}
          />
        ) : (
          <div className="divide-y divide-[#EAE2D3]">
            {snapshot.appointments.slice(0, 6).map((apt) => (
              <div
                key={apt.id}
                className="py-4 first:pt-1 last:pb-1 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-[#0F0E0D] text-[#D4AF37] text-xs font-semibold flex items-center justify-center shrink-0">
                    {getInitials(apt.customerName)}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-sm text-[#0F0E0D]">
                        {apt.customerName}
                      </span>
                      <span className="text-[11px] font-mono bg-[#FAF7F2] border border-[#EAE2D3] px-2 py-0.5 rounded tabular-nums">
                        {apt.referenceCode}
                      </span>
                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-0.5 text-[10px] uppercase tracking-wider font-medium",
                          STATUS_BADGE[apt.status]
                        )}
                      >
                        {apt.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#6C6164]">
                      <span className="rounded-full bg-[#FAF7F2] border border-[#EAE2D3] px-2.5 py-0.5 text-[#0F0E0D]">
                        {apt.serviceName}
                      </span>
                      <span>&middot; {apt.stylistName}</span>
                      <span className="tabular-nums">
                        &middot; {apt.preferredDate} at {apt.preferredTime}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {apt.status === "pending" && (
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(apt.id, "confirmed")}
                      className="rounded-full bg-[#0F0E0D] hover:bg-[#241D20] text-[#FAF7F2] px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer"
                    >
                      Confirm
                    </button>
                  )}
                  {apt.status === "confirmed" && (
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(apt.id, "completed")}
                      className="rounded-full border border-[#EAE2D3] hover:border-[#C89B3C] bg-[#FAF7F2] text-[#0F0E0D] px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer"
                    >
                      Complete
                    </button>
                  )}
                  <a
                    href={buildWhatsAppUrl(
                      `Hello ${apt.customerName}, regarding your Glow Lush Salon & Makeover Studio appointment (${apt.referenceCode}) for ${apt.serviceName} on ${apt.preferredDate} at ${apt.preferredTime}:`,
                      apt.customerPhone
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#1B8755] hover:bg-[#166E45] text-white px-3.5 py-1.5 text-xs font-medium transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
