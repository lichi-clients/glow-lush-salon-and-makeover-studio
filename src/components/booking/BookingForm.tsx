"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Calendar, Clock, MessageCircle, Phone, Sparkles } from "lucide-react";
import type { Appointment, Service, Stylist } from "@/lib/types";
import { DEFAULT_TIME_SLOTS } from "@/data/seed";
import { buildTelUrl, buildWhatsAppUrl, formatPrice } from "@/lib/utils";

export function BookingForm({
  services,
  stylists,
  whatsapp,
  phone,
  initialServiceId,
  initialDate,
}: {
  services: Service[];
  stylists: Stylist[];
  whatsapp: string;
  phone: string;
  initialServiceId?: string;
  initialDate?: string;
}) {
  const defaultService =
    services.find((s) => s.id === initialServiceId)?.id || services[0]?.id || "";
  const defaultDate =
    initialDate && /^\d{4}-\d{2}-\d{2}$/.test(initialDate)
      ? initialDate
      : new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  const [serviceId, setServiceId] = useState(defaultService);
  const [stylistId, setStylistId] = useState("");
  const [preferredDate, setPreferredDate] = useState(defaultDate);
  const [preferredTime, setPreferredTime] = useState<string>(DEFAULT_TIME_SLOTS[1]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [website, setWebsite] = useState(""); // Honeypot

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<Appointment | null>(null);

  const selectedService = services.find((s) => s.id === serviceId);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId,
          stylistId: stylistId || null,
          preferredDate,
          preferredTime,
          customerName,
          customerPhone,
          notes,
          website,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Please check your details and try again.");
      } else {
        setConfirmed(json.appointment);
      }
    } catch {
      setError("Network error while submitting. Please try again or reach us on WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmed) {
    const waMessage = `Hello Glow Lush Salon & Makeover Studio! I just submitted an appointment request.\nReference: ${confirmed.referenceCode}\nName: ${confirmed.customerName}\nPhone: ${confirmed.customerPhone}\nService: ${confirmed.serviceName}\nStylist: ${confirmed.stylistName}\nDate: ${confirmed.preferredDate} at ${confirmed.preferredTime}${confirmed.notes ? `\nNotes: ${confirmed.notes}` : ""}`;

    return (
      <div className="rounded-3xl bg-white border border-[#C9A24B]/40 p-7 sm:p-10 shadow-xl space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-[#1B8755]/15 text-[#1B8755] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#C9A24B] font-medium">
              Request Received &middot; Pending Confirmation
            </p>
            <h2 className="font-display text-3xl text-[#1B1618]">
              Thank you, {confirmed.customerName}!
            </h2>
          </div>
        </div>

        <div className="rounded-2xl bg-[#FAF6F0] border border-[#C9A24B]/30 p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="block text-[11px] uppercase tracking-wider text-[#6C6164]">
              Reference ID
            </span>
            <strong className="text-base text-[#1B1618] tracking-wider">
              {confirmed.referenceCode}
            </strong>
          </div>
          <div>
            <span className="block text-[11px] uppercase tracking-wider text-[#6C6164]">
              Status
            </span>
            <span className="inline-block rounded-full bg-[#C9A24B]/20 text-[#1B1618] px-3 py-0.5 text-xs uppercase tracking-wider font-medium mt-0.5">
              {confirmed.status}
            </span>
          </div>
          <div>
            <span className="block text-[11px] uppercase tracking-wider text-[#6C6164]">
              Service
            </span>
            <span className="font-medium text-[#1B1618]">{confirmed.serviceName}</span>
          </div>
          <div>
            <span className="block text-[11px] uppercase tracking-wider text-[#6C6164]">
              Stylist
            </span>
            <span className="font-medium text-[#1B1618]">{confirmed.stylistName}</span>
          </div>
          <div>
            <span className="block text-[11px] uppercase tracking-wider text-[#6C6164]">
              Preferred Date &amp; Time
            </span>
            <span className="font-medium text-[#1B1618]">
              {confirmed.preferredDate} &middot; {confirmed.preferredTime}
            </span>
          </div>
          <div>
            <span className="block text-[11px] uppercase tracking-wider text-[#6C6164]">
              Phone
            </span>
            <span className="font-medium text-[#1B1618]">{confirmed.customerPhone}</span>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-sm text-[#6C6164]">
            For faster confirmation or bridal date blocking, tap below to send your reference directly on WhatsApp.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href={buildWhatsAppUrl(waMessage, whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#1B8755] hover:bg-[#166E45] text-white px-6 py-3 text-xs uppercase tracking-widest font-medium transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Confirm on WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={() => {
                setConfirmed(null);
                setCustomerName("");
                setCustomerPhone("");
                setNotes("");
              }}
              className="inline-flex items-center gap-2 rounded-full border border-[#C9A24B]/40 px-6 py-3 text-xs uppercase tracking-widest text-[#1B1618] hover:bg-[#F2EAE0] transition-colors cursor-pointer"
            >
              Book Another Slot
            </button>
            <Link
              href="/"
              className="inline-flex items-center px-4 py-3 text-xs uppercase tracking-widest text-[#6C6164] hover:text-[#1B1618]"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl bg-white border border-[#C9A24B]/30 p-6 sm:p-9 shadow-lg space-y-6"
      noValidate
    >
      <div className="flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#C9A24B]">
        <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Appointment Request</span>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl bg-red-50 border border-red-200 text-red-800 px-4 py-3 text-sm"
        >
          {error}
        </div>
      )}

      {/* Honeypot hidden field */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="website-field">Website</label>
        <input
          id="website-field"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label
            htmlFor="book-service"
            className="block text-xs uppercase tracking-wider text-[#1B1618] font-medium mb-2"
          >
            Service *
          </label>
          <select
            id="book-service"
            required
            value={serviceId}
            onChange={(e) => setServiceId(e.target.value)}
            className="w-full rounded-xl bg-[#FAF6F0] border border-[#C9A24B]/35 px-4 py-3 text-sm text-[#1B1618] focus:border-[#C9A24B] focus:outline-none"
          >
            {services.map((srv) => (
              <option key={srv.id} value={srv.id}>
                {srv.name} ({formatPrice(srv.price)})
              </option>
            ))}
          </select>
          {selectedService?.duration && (
            <p className="text-xs text-[#6C6164] mt-1.5">
              Est. duration: {selectedService.duration}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="book-stylist"
            className="block text-xs uppercase tracking-wider text-[#1B1618] font-medium mb-2"
          >
            Preferred Stylist
          </label>
          <select
            id="book-stylist"
            value={stylistId}
            onChange={(e) => setStylistId(e.target.value)}
            className="w-full rounded-xl bg-[#FAF6F0] border border-[#C9A24B]/35 px-4 py-3 text-sm text-[#1B1618] focus:border-[#C9A24B] focus:outline-none"
          >
            <option value="">Any available stylist</option>
            {stylists.map((sty) => (
              <option key={sty.id} value={sty.id}>
                {sty.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="book-date"
            className="block text-xs uppercase tracking-wider text-[#1B1618] font-medium mb-2"
          >
            Preferred Date *
          </label>
          <div className="relative">
            <Calendar
              className="w-4 h-4 text-[#C9A24B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="book-date"
              type="date"
              required
              min={new Date().toISOString().slice(0, 10)}
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              className="w-full rounded-xl bg-[#FAF6F0] border border-[#C9A24B]/35 pl-10 pr-4 py-3 text-sm text-[#1B1618] focus:border-[#C9A24B] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="book-time"
            className="block text-xs uppercase tracking-wider text-[#1B1618] font-medium mb-2"
          >
            Preferred Time Slot *
          </label>
          <div className="relative">
            <Clock
              className="w-4 h-4 text-[#C9A24B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <select
              id="book-time"
              required
              value={preferredTime}
              onChange={(e) => setPreferredTime(e.target.value)}
              className="w-full rounded-xl bg-[#FAF6F0] border border-[#C9A24B]/35 pl-10 pr-4 py-3 text-sm text-[#1B1618] focus:border-[#C9A24B] focus:outline-none"
            >
              {DEFAULT_TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="book-name"
            className="block text-xs uppercase tracking-wider text-[#1B1618] font-medium mb-2"
          >
            Your Full Name *
          </label>
          <input
            id="book-name"
            type="text"
            required
            placeholder="e.g., Ananya Sharma"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="w-full rounded-xl bg-[#FAF6F0] border border-[#C9A24B]/35 px-4 py-3 text-sm text-[#1B1618] focus:border-[#C9A24B] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="book-phone"
            className="block text-xs uppercase tracking-wider text-[#1B1618] font-medium mb-2"
          >
            Mobile / WhatsApp Number *
          </label>
          <input
            id="book-phone"
            type="tel"
            required
            placeholder="e.g., 9876543210"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            className="w-full rounded-xl bg-[#FAF6F0] border border-[#C9A24B]/35 px-4 py-3 text-sm text-[#1B1618] focus:border-[#C9A24B] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="book-notes"
          className="block text-xs uppercase tracking-wider text-[#1B1618] font-medium mb-2"
        >
          Notes / Event Details (Optional)
        </label>
        <textarea
          id="book-notes"
          rows={3}
          placeholder="Tell us about your event, saree/gown look, hair length, or preferred timing..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="w-full rounded-xl bg-[#FAF6F0] border border-[#C9A24B]/35 px-4 py-3 text-sm text-[#1B1618] focus:border-[#C9A24B] focus:outline-none"
        />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0E0B0C] hover:bg-[#241D20] disabled:opacity-60 text-[#FAF6F0] px-8 py-3.5 text-xs uppercase tracking-widest font-medium transition-colors cursor-pointer"
        >
          {submitting ? "Submitting Request..." : "Request Appointment"}
        </button>
        <a
          href={buildTelUrl(phone)}
          className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-[#6C6164] hover:text-[#1B1618]"
        >
          <Phone className="w-3.5 h-3.5 text-[#C9A24B]" aria-hidden="true" />
          <span>Prefer calling? {phone}</span>
        </a>
      </div>
    </form>
  );
}
