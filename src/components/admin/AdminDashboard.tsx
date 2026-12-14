"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Plus,
  Trash2,
  Pencil,
  Eye,
  EyeOff,
  Star,
  LayoutGrid,
  List,
  Images,
} from "lucide-react";
import type {
  AppointmentStatus,
  GalleryItem,
  Offer,
  Review,
  SalonStoreSnapshot,
  Service,
  SiteSettings,
  Stylist,
} from "@/lib/types";
import { cn, formatPrice } from "@/lib/utils";
import { ImageUploadField } from "./ImageUploadField";
import { AdminShell, type AdminTabId } from "./AdminShell";
import { OverviewTab } from "./tabs/OverviewTab";
import { AppointmentsTab } from "./tabs/AppointmentsTab";
import { SlideOverDrawer } from "./SlideOverDrawer";
import { ToggleSwitch } from "./ToggleSwitch";
import { EmptyState } from "./EmptyState";

function getLocalDateKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function AdminDashboard({
  initialSnapshot,
  initialError = null,
  mode,
  adminEmail,
}: {
  initialSnapshot: SalonStoreSnapshot;
  initialError?: string | null;
  mode: "demo" | "supabase";
  adminEmail: string;
}) {
  const router = useRouter();
  const [snapshot, setSnapshot] = useState<SalonStoreSnapshot>(initialSnapshot);
  const [tab, setTab] = useState<AdminTabId>("overview");
  const [globalSearch, setGlobalSearch] = useState("");
  const [serviceCategory, setServiceCategory] = useState("all");
  const [serviceView, setServiceView] = useState<"grid" | "list">("grid");
  const [galleryCategory, setGalleryCategory] = useState("All");
  const [toast, setToast] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(initialError);

  // Forms state
  const [editingService, setEditingService] = useState<Partial<Service> | null>(null);
  const [editingOffer, setEditingOffer] = useState<Partial<Offer> | null>(null);
  const [editingStylist, setEditingStylist] = useState<Partial<Stylist> | null>(null);
  const [editingGallery, setEditingGallery] = useState<Partial<GalleryItem> | null>(null);
  const [editingReview, setEditingReview] = useState<Partial<Review> | null>(null);
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(initialSnapshot.settings);
  const [saving, setSaving] = useState(false);

  function notify(msg: string) {
    setErrorMsg(null);
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  }

  async function refreshSnapshot() {
    try {
      const res = await fetch("/api/admin/snapshot", { cache: "no-store" });
      const json: { snapshot?: SalonStoreSnapshot; error?: string } =
        await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || `Could not refresh studio data (${res.status}).`);
        return false;
      }
      if (!json.snapshot) {
        setErrorMsg("The admin snapshot response did not include studio data.");
        return false;
      }
      setSnapshot(json.snapshot);
      setSettingsForm(json.snapshot.settings);
      return true;
    } catch (error) {
      setErrorMsg(
        error instanceof Error ? error.message : "Could not refresh studio data."
      );
      return false;
    }
  }

  function openBookingPage() {
    window.open("/book", "_blank", "noopener,noreferrer");
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const today = getLocalDateKey(new Date());
  const stats = useMemo(() => {
    const todayCount = snapshot.appointments.filter(
      (a) => a.preferredDate === today
    ).length;
    const pendingCount = snapshot.appointments.filter(
      (a) => a.status === "pending"
    ).length;
    const confirmedCount = snapshot.appointments.filter(
      (a) => a.status === "confirmed"
    ).length;
    return { todayCount, pendingCount, confirmedCount };
  }, [snapshot.appointments, today]);

  async function updateAppointmentStatus(id: string, status: AppointmentStatus) {
    const res = await fetch(`/api/admin/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      setErrorMsg("Could not update appointment status.");
      return;
    }
    if (!(await refreshSnapshot())) return;
    notify(`Appointment marked as ${status}.`);
  }

  async function saveService(e: React.FormEvent) {
    e.preventDefault();
    if (!editingService) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingService.id,
          categoryId: editingService.categoryId || snapshot.categories[0]?.id,
          name: editingService.name || "",
          description: editingService.description || "",
          imageUrl: editingService.imageUrl || null,
          price:
            editingService.price === undefined || editingService.price === null || Number.isNaN(editingService.price)
              ? null
              : Number(editingService.price),
          duration: editingService.duration || "",
          isPopular: Boolean(editingService.isPopular),
          isActive: editingService.isActive ?? true,
          sortOrder: Number(editingService.sortOrder ?? 0),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Failed to save service.");
      } else {
        setEditingService(null);
        if (!(await refreshSnapshot())) return;
        notify("Service saved.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function deleteEntity(endpoint: string, id: string, label: string) {
    const res = await fetch(`${endpoint}?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      setErrorMsg(`Failed to delete ${label}.`);
      return;
    }
    if (!(await refreshSnapshot())) return;
    notify(`${label} deleted.`);
  }

  async function saveOffer(e: React.FormEvent) {
    e.preventDefault();
    if (!editingOffer) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/offers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingOffer.id,
          title: editingOffer.title || "",
          subtitle: editingOffer.subtitle || "",
          description: editingOffer.description || "",
          price:
            editingOffer.price === undefined || editingOffer.price === null || Number.isNaN(editingOffer.price)
              ? null
              : Number(editingOffer.price),
          validity: editingOffer.validity || "",
          imageUrl: editingOffer.imageUrl || null,
          badge: editingOffer.badge || "",
          isActive: editingOffer.isActive ?? true,
          sortOrder: Number(editingOffer.sortOrder ?? 0),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Failed to save offer.");
      } else {
        setEditingOffer(null);
        if (!(await refreshSnapshot())) return;
        notify("Offer saved.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function saveStylist(e: React.FormEvent) {
    e.preventDefault();
    if (!editingStylist) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/stylists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingStylist.id,
          name: editingStylist.name || "",
          role: editingStylist.role || "",
          bio: editingStylist.bio || "",
          specialties: editingStylist.specialties || [],
          photoUrl: editingStylist.photoUrl || null,
          isActive: editingStylist.isActive ?? true,
          sortOrder: Number(editingStylist.sortOrder ?? 0),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Failed to save stylist.");
      } else {
        setEditingStylist(null);
        if (!(await refreshSnapshot())) return;
        notify("Stylist profile saved.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function saveGallery(e: React.FormEvent) {
    e.preventDefault();
    if (!editingGallery) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingGallery.id,
          mediaType: editingGallery.mediaType || "photo",
          url: editingGallery.url || "",
          webmUrl: editingGallery.webmUrl || null,
          posterUrl: editingGallery.posterUrl || null,
          caption: editingGallery.caption || "",
          category: editingGallery.category || "Bridal",
          objectPosition: editingGallery.objectPosition || "center 20%",
          sortOrder: Number(editingGallery.sortOrder ?? 0),
          isActive: editingGallery.isActive ?? true,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Failed to save gallery item.");
      } else {
        setEditingGallery(null);
        if (!(await refreshSnapshot())) return;
        notify("Gallery item saved.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function saveReview(e: React.FormEvent) {
    e.preventDefault();
    if (!editingReview) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingReview.id,
          authorName: editingReview.authorName || "",
          rating: Number(editingReview.rating ?? 5),
          text: editingReview.text || "",
          source: editingReview.source || "Google",
          isSample: Boolean(editingReview.isSample),
          isVisible: editingReview.isVisible ?? true,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Failed to save review.");
      } else {
        setEditingReview(null);
        if (!(await refreshSnapshot())) return;
        notify("Review saved.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function toggleReviewVisibility(rev: Review) {
    const res = await fetch("/api/admin/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...rev,
        isVisible: !rev.isVisible,
      }),
    });
    if (res.ok) {
      if (!(await refreshSnapshot())) return;
      notify(rev.isVisible ? "Review hidden." : "Review visible on site.");
    }
  }

  async function setEntityActive(
    endpoint: string,
    entity: Service | Offer | Stylist | GalleryItem,
    isActive: boolean,
    label: string
  ) {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...entity, isActive }),
    });
    if (!res.ok) {
      setErrorMsg(`Could not update ${label} availability.`);
      return;
    }
    if (!(await refreshSnapshot())) return;
    notify(`${label} ${isActive ? "activated" : "hidden"}.`);
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settingsForm),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Failed to save settings.");
      } else {
        if (!(await refreshSnapshot())) return;
        notify("Site settings updated.");
      }
    } finally {
      setSaving(false);
    }
  }

  function settingField(key: keyof SiteSettings, label: string, multiline = false) {
    const className = "w-full rounded-xl border border-[#EAE2D3] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#0F0E0D] focus:border-[#C89B3C] focus:outline-none";
    return (
      <label className="block space-y-1.5" key={key}>
        <span className="block text-xs font-medium text-[#6C6164]">{label}</span>
        {multiline ? (
          <textarea
            rows={3}
            value={settingsForm[key]}
            onChange={(e) => setSettingsForm((current) => ({ ...current, [key]: e.target.value }))}
            className={className}
          />
        ) : (
          <input
            type={key.toLowerCase().includes("url") ? "url" : "text"}
            value={settingsForm[key]}
            onChange={(e) => setSettingsForm((current) => ({ ...current, [key]: e.target.value }))}
            className={className}
          />
        )}
      </label>
    );
  }

  return (
    <>
      <AdminShell
        activeTab={tab}
        onSelectTab={setTab}
        pendingCount={stats.pendingCount}
        mode={mode}
        adminEmail={adminEmail}
        globalSearch={globalSearch}
        onGlobalSearchChange={setGlobalSearch}
        onQuickAddService={() => {
          setTab("services");
          setEditingService({
            categoryId: snapshot.categories[0]?.id,
            name: "",
            description: "",
            price: null,
            duration: "",
            isPopular: false,
            isActive: true,
            sortOrder: snapshot.services.length + 1,
          });
        }}
        onQuickNewBooking={openBookingPage}
        onLogout={handleLogout}
        toast={toast}
        errorMsg={errorMsg}
      >
        {tab === "overview" && (
          <OverviewTab
            snapshot={snapshot}
            onNavigateAppointments={() => setTab("appointments")}
            onUpdateStatus={updateAppointmentStatus}
            onNewBooking={openBookingPage}
          />
        )}
        {tab === "appointments" && (
          <AppointmentsTab
            appointments={snapshot.appointments}
            stylists={snapshot.stylists}
            globalSearch={globalSearch}
            onUpdateStatus={updateAppointmentStatus}
            onNewBooking={openBookingPage}
          />
        )}

        {/* SERVICES TAB */}
        {tab === "services" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#C89B3C] font-medium">The Treatment Menu</p>
                <h2 className="font-display text-3xl">Manage Services</h2>
              </div>
              <button
                type="button"
                onClick={() =>
                  setEditingService({
                    categoryId: snapshot.categories[0]?.id,
                    name: "",
                    description: "",
                    price: null,
                    duration: "",
                    isPopular: false,
                    isActive: true,
                    sortOrder: snapshot.services.length + 1,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0E0B0C] text-[#FAF6F0] px-4 py-2 text-xs uppercase tracking-wider cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#C9A24B]" aria-hidden="true" />
                <span>Add Service</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setServiceCategory("all")}
                  className={cn("rounded-full px-3.5 py-1.5 text-xs transition-colors", serviceCategory === "all" ? "bg-[#0F0E0D] text-[#E5C983]" : "bg-white border border-[#EAE2D3] text-[#6C6164] hover:border-[#C89B3C]")}
                >
                  All categories
                </button>
                {snapshot.categories.map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => setServiceCategory(category.id)}
                    className={cn("rounded-full px-3.5 py-1.5 text-xs transition-colors", serviceCategory === category.id ? "bg-[#0F0E0D] text-[#E5C983]" : "bg-white border border-[#EAE2D3] text-[#6C6164] hover:border-[#C89B3C]")}
                  >
                    {category.name}
                  </button>
                ))}
              </div>
              <div className="flex rounded-xl border border-[#EAE2D3] bg-white p-1">
                <button type="button" aria-label="Grid view" onClick={() => setServiceView("grid")} className={cn("rounded-lg p-2", serviceView === "grid" ? "bg-[#0F0E0D] text-[#E5C983]" : "text-[#6C6164]")}>
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button type="button" aria-label="List view" onClick={() => setServiceView("list")} className={cn("rounded-lg p-2", serviceView === "list" ? "bg-[#0F0E0D] text-[#E5C983]" : "text-[#6C6164]")}>
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>

            <SlideOverDrawer
              open={Boolean(editingService)}
              title={editingService?.id ? "Edit Service" : "Create a Service"}
              subtitle="Shape your menu with signature treatments."
              onClose={() => setEditingService(null)}
            >
            {editingService && (
              <form
                onSubmit={saveService}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase text-[#6C6164] mb-1">Category</label>
                    <select
                      value={editingService.categoryId || ""}
                      onChange={(e) =>
                        setEditingService({ ...editingService, categoryId: e.target.value })
                      }
                      className="w-full rounded-lg border border-[#C9A24B]/35 bg-[#FAF6F0] px-3 py-2 text-sm"
                    >
                      {snapshot.categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-[#6C6164] mb-1">Service Name *</label>
                    <input
                      type="text"
                      required
                      value={editingService.name || ""}
                      onChange={(e) =>
                        setEditingService({ ...editingService, name: e.target.value })
                      }
                      className="w-full rounded-lg border border-[#C9A24B]/35 bg-[#FAF6F0] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-[#6C6164] mb-1">
                      Price in INR (leave blank for &ldquo;Ask for price&rdquo;)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={editingService.price ?? ""}
                      onChange={(e) =>
                        setEditingService({
                          ...editingService,
                          price: e.target.value === "" ? null : Number(e.target.value),
                        })
                      }
                      className="w-full rounded-lg border border-[#C9A24B]/35 bg-[#FAF6F0] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-[#6C6164] mb-1">Duration</label>
                    <input
                      type="text"
                      placeholder="e.g., 60 mins"
                      value={editingService.duration || ""}
                      onChange={(e) =>
                        setEditingService({ ...editingService, duration: e.target.value })
                      }
                      className="w-full rounded-lg border border-[#C9A24B]/35 bg-[#FAF6F0] px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs uppercase text-[#6C6164] mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={editingService.description || ""}
                    onChange={(e) =>
                      setEditingService({ ...editingService, description: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#C9A24B]/35 bg-[#FAF6F0] px-3 py-2 text-sm"
                  />
                </div>
                <ImageUploadField
                  label="Service Image"
                  value={editingService.imageUrl || ""}
                  onChange={(url) => setEditingService({ ...editingService, imageUrl: url })}
                />
                <div className="flex flex-wrap gap-5 text-sm">
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={Boolean(editingService.isPopular)}
                      onChange={(e) =>
                        setEditingService({ ...editingService, isPopular: e.target.checked })
                      }
                    />
                    <span>Show in Popular Services</span>
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={editingService.isActive ?? true}
                      onChange={(e) =>
                        setEditingService({ ...editingService, isActive: e.target.checked })
                      }
                    />
                    <span>Active on Site</span>
                  </label>
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-full bg-[#0E0B0C] text-[#FAF6F0] px-5 py-2 text-xs uppercase tracking-wider cursor-pointer"
                  >
                    {saving ? "Saving..." : "Save Service"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingService(null)}
                    className="rounded-full border border-[#C9A24B]/40 px-5 py-2 text-xs uppercase tracking-wider cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
            </SlideOverDrawer>

            {snapshot.services.filter((srv) => serviceCategory === "all" || srv.categoryId === serviceCategory).length === 0 ? (
              <EmptyState icon={Plus} title="No services in this category" description="Add a treatment or choose another category to continue building your menu." actionLabel="Add Service" onAction={() => setEditingService({ categoryId: serviceCategory === "all" ? snapshot.categories[0]?.id : serviceCategory, name: "", description: "", price: null, duration: "", isPopular: false, isActive: true, sortOrder: snapshot.services.length + 1 })} />
            ) : (
            <div className={cn("grid gap-4", serviceView === "grid" ? "grid-cols-1 md:grid-cols-2 xl:grid-cols-3" : "grid-cols-1")}>
              {snapshot.services.filter((srv) => serviceCategory === "all" || srv.categoryId === serviceCategory).map((srv) => (
                <div
                  key={srv.id}
                  className="rounded-2xl bg-white border border-[#EAE2D3] p-5 flex items-start justify-between gap-3 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-xl">{srv.name}</h3>
                      {!srv.isActive && (
                        <span className="text-[10px] uppercase bg-slate-200 px-2 py-0.5 rounded">
                          Hidden
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-[#8C681B] mt-1 tabular-nums">
                      {formatPrice(srv.price)} {srv.duration ? `· ${srv.duration}` : ""}
                    </p>
                    <span className="inline-flex mt-2 rounded-full bg-[#FAF7F2] border border-[#EAE2D3] px-2.5 py-1 text-[10px] uppercase tracking-wider text-[#6C6164]">
                      {snapshot.categories.find((category) => category.id === srv.categoryId)?.name || "Uncategorized"}
                    </span>
                    <p className="text-xs text-[#6C6164] mt-1 line-clamp-2">{srv.description}</p>
                  </div>
                  <div className="flex flex-col items-end gap-3 shrink-0">
                    <ToggleSwitch checked={srv.isActive} label={`${srv.isActive ? "Deactivate" : "Activate"} ${srv.name}`} onChange={(active) => setEntityActive("/api/admin/services", srv, active, "Service")} />
                    <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditingService(srv)}
                      aria-label={`Edit ${srv.name}`}
                      className="p-2 rounded-lg border border-[#C9A24B]/30 hover:bg-[#FAF6F0] cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteEntity("/api/admin/services", srv.id, "service")}
                      aria-label={`Delete ${srv.name}`}
                      className="p-2 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            )}
          </div>
        )}

        {/* OFFERS TAB */}
        {tab === "offers" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#C89B3C] font-medium">Curated Experiences</p>
                <h2 className="font-display text-3xl">Offers &amp; Packages</h2>
              </div>
              <button
                type="button"
                onClick={() =>
                  setEditingOffer({
                    title: "",
                    subtitle: "",
                    description: "",
                    price: null,
                    validity: "",
                    imageUrl: "/media/photos/bridal-saree-1.webp",
                    badge: "Special Package",
                    isActive: true,
                    sortOrder: snapshot.offers.length + 1,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0E0B0C] text-[#FAF6F0] px-4 py-2 text-xs uppercase tracking-wider cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#C9A24B]" aria-hidden="true" />
                <span>Add Package</span>
              </button>
            </div>

            <SlideOverDrawer
              open={Boolean(editingOffer)}
              title={editingOffer?.id ? "Edit Package" : "Create a Package"}
              subtitle="Present a considered offer for every occasion."
              onClose={() => setEditingOffer(null)}
            >
            {editingOffer && (
              <form
                onSubmit={saveOffer}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase text-[#6C6164] mb-1">Title *</label>
                    <input
                      type="text"
                      required
                      value={editingOffer.title || ""}
                      onChange={(e) => setEditingOffer({ ...editingOffer, title: e.target.value })}
                      className="w-full rounded-lg border border-[#C9A24B]/35 bg-[#FAF6F0] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-[#6C6164] mb-1">Subtitle</label>
                    <input
                      type="text"
                      value={editingOffer.subtitle || ""}
                      onChange={(e) => setEditingOffer({ ...editingOffer, subtitle: e.target.value })}
                      className="w-full rounded-lg border border-[#C9A24B]/35 bg-[#FAF6F0] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-[#6C6164] mb-1">Price (blank = Ask for price)</label>
                    <input
                      type="number"
                      min="0"
                      value={editingOffer.price ?? ""}
                      onChange={(e) =>
                        setEditingOffer({
                          ...editingOffer,
                          price: e.target.value === "" ? null : Number(e.target.value),
                        })
                      }
                      className="w-full rounded-lg border border-[#C9A24B]/35 bg-[#FAF6F0] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-[#6C6164] mb-1">Validity / Badge</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Validity"
                        value={editingOffer.validity || ""}
                        onChange={(e) => setEditingOffer({ ...editingOffer, validity: e.target.value })}
                        className="rounded-lg border border-[#C9A24B]/35 bg-[#FAF6F0] px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Badge"
                        value={editingOffer.badge || ""}
                        onChange={(e) => setEditingOffer({ ...editingOffer, badge: e.target.value })}
                        className="rounded-lg border border-[#C9A24B]/35 bg-[#FAF6F0] px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                </div>
                <ImageUploadField
                  label="Package Image"
                  value={editingOffer.imageUrl || ""}
                  onChange={(url) => setEditingOffer({ ...editingOffer, imageUrl: url })}
                />
                <div>
                  <label className="block text-xs uppercase text-[#6C6164] mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={editingOffer.description || ""}
                    onChange={(e) => setEditingOffer({ ...editingOffer, description: e.target.value })}
                    className="w-full rounded-lg border border-[#C9A24B]/35 bg-[#FAF6F0] px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-full bg-[#0E0B0C] text-[#FAF6F0] px-5 py-2 text-xs uppercase tracking-wider cursor-pointer"
                  >
                    {saving ? "Saving..." : "Save Package"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingOffer(null)}
                    className="rounded-full border border-[#C9A24B]/40 px-5 py-2 text-xs uppercase tracking-wider cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
            </SlideOverDrawer>

            {snapshot.offers.length === 0 ? (
              <EmptyState icon={Plus} title="No packages yet" description="Create your first signature offer to feature it across your studio." actionLabel="Create Package" onAction={() => setEditingOffer({ title: "", subtitle: "", description: "", price: null, validity: "", imageUrl: "/media/photos/bridal-saree-1.webp", badge: "Special Package", isActive: true, sortOrder: 1 })} />
            ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {snapshot.offers.map((offer) => (
                <div
                  key={offer.id}
                  className="rounded-2xl bg-white border border-[#EAE2D3] p-5 flex flex-col justify-between gap-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all"
                >
                  <div>
                    {offer.imageUrl && (
                      <div className="relative -mx-5 -mt-5 mb-4 h-36 overflow-hidden rounded-t-2xl bg-[#FAF7F2]">
                        <Image src={offer.imageUrl} alt={offer.title} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
                      </div>
                    )}
                    <h3 className="font-display text-2xl">{offer.title}</h3>
                    <p className="text-sm font-semibold text-[#8C681B] mt-1 tabular-nums">{formatPrice(offer.price)} · {offer.validity}</p>
                    {offer.badge && <span className="inline-flex mt-2 rounded-full bg-[#C89B3C]/10 border border-[#C89B3C]/25 px-2.5 py-1 text-[10px] uppercase tracking-wider text-[#8C681B]">{offer.badge}</span>}
                    <p className="text-xs text-[#6C6164] mt-2">{offer.description}</p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EAE2D3] pt-3">
                    <div className="flex items-center gap-2 text-xs text-[#6C6164]">
                      <ToggleSwitch checked={offer.isActive} label={`${offer.isActive ? "Deactivate" : "Activate"} ${offer.title}`} onChange={(active) => setEntityActive("/api/admin/offers", offer, active, "Offer")} />
                      <span>{offer.isActive ? "Visible" : "Hidden"}</span>
                    </div>
                    <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingOffer(offer)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#C9A24B]/30 px-3 py-1.5 text-xs cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteEntity("/api/admin/offers", offer.id, "offer")}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 text-rose-700 px-3 py-1.5 text-xs cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Delete
                    </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            )}
          </div>
        )}

        {/* STYLISTS TAB */}
        {tab === "stylists" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#C89B3C] font-medium">The People Behind the Glow</p>
                <h2 className="font-display text-3xl">Stylists &amp; Team</h2>
              </div>
              <button
                type="button"
                onClick={() =>
                  setEditingStylist({
                    name: "",
                    role: "",
                    bio: "",
                    specialties: [],
                    photoUrl: "/media/photos/bridal-saree-2.webp",
                    isActive: true,
                    sortOrder: snapshot.stylists.length + 1,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0E0B0C] text-[#FAF6F0] px-4 py-2 text-xs uppercase tracking-wider cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#C9A24B]" aria-hidden="true" />
                <span>Add Stylist</span>
              </button>
            </div>

            <SlideOverDrawer
              open={Boolean(editingStylist)}
              title={editingStylist?.id ? "Edit Stylist Profile" : "Add a Stylist"}
              subtitle="Celebrate the talent and specialties of your team."
              onClose={() => setEditingStylist(null)}
            >
            {editingStylist && (
              <form
                onSubmit={saveStylist}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase text-[#6C6164] mb-1">Name *</label>
                    <input
                      type="text"
                      required
                      value={editingStylist.name || ""}
                      onChange={(e) => setEditingStylist({ ...editingStylist, name: e.target.value })}
                      className="w-full rounded-lg border border-[#C9A24B]/35 bg-[#FAF6F0] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-[#6C6164] mb-1">Role *</label>
                    <input
                      type="text"
                      required
                      value={editingStylist.role || ""}
                      onChange={(e) => setEditingStylist({ ...editingStylist, role: e.target.value })}
                      className="w-full rounded-lg border border-[#C9A24B]/35 bg-[#FAF6F0] px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs uppercase text-[#6C6164] mb-1">
                    Specialties (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={(editingStylist.specialties || []).join(", ")}
                    onChange={(e) =>
                      setEditingStylist({
                        ...editingStylist,
                        specialties: e.target.value
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    className="w-full rounded-lg border border-[#C9A24B]/35 bg-[#FAF6F0] px-3 py-2 text-sm"
                  />
                </div>
                <ImageUploadField
                  label="Stylist Photo"
                  value={editingStylist.photoUrl || ""}
                  onChange={(url) => setEditingStylist({ ...editingStylist, photoUrl: url })}
                />
                <label className="inline-flex items-center gap-2 text-sm text-[#3F3733]">
                  <input type="checkbox" checked={editingStylist.isActive ?? true} onChange={(e) => setEditingStylist({ ...editingStylist, isActive: e.target.checked })} />
                  Available for bookings
                </label>
                <div>
                  <label className="block text-xs uppercase text-[#6C6164] mb-1">Bio</label>
                  <textarea
                    rows={2}
                    value={editingStylist.bio || ""}
                    onChange={(e) => setEditingStylist({ ...editingStylist, bio: e.target.value })}
                    className="w-full rounded-lg border border-[#C9A24B]/35 bg-[#FAF6F0] px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-full bg-[#0E0B0C] text-[#FAF6F0] px-5 py-2 text-xs uppercase tracking-wider cursor-pointer"
                  >
                    {saving ? "Saving..." : "Save Stylist"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingStylist(null)}
                    className="rounded-full border border-[#C9A24B]/40 px-5 py-2 text-xs uppercase tracking-wider cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
            </SlideOverDrawer>

            {snapshot.stylists.length === 0 ? (
              <EmptyState icon={Plus} title="Introduce your team" description="Add a stylist profile to help guests discover the artists behind each service." actionLabel="Add Stylist" onAction={() => setEditingStylist({ name: "", role: "", bio: "", specialties: [], photoUrl: "/media/photos/bridal-saree-2.webp", isActive: true, sortOrder: 1 })} />
            ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {snapshot.stylists.map((sty) => (
                <div
                  key={sty.id}
                  className="rounded-2xl bg-white border border-[#EAE2D3] overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all"
                >
                  <div className="relative h-52 bg-[#FAF7F2]">
                    {sty.photoUrl ? (
                      <Image src={sty.photoUrl} alt={sty.name} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover object-[center_18%]" />
                    ) : (
                      <div className="flex h-full items-center justify-center font-display text-5xl text-[#C89B3C]">{sty.name.slice(0, 1).toUpperCase()}</div>
                    )}
                    <span className={cn("absolute left-3 top-3 rounded-full px-3 py-1 text-[10px] uppercase tracking-wider", sty.isActive ? "bg-emerald-50 text-emerald-800 border border-emerald-200" : "bg-white/90 text-[#6C6164] border border-[#EAE2D3]")}>{sty.isActive ? "Available" : "Unavailable"}</span>
                  </div>
                  <div className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-2xl">{sty.name}</h3>
                        <p className="text-xs text-[#8C681B]">{sty.role}</p>
                      </div>
                      <ToggleSwitch checked={sty.isActive} label={`${sty.isActive ? "Set unavailable" : "Set available"} ${sty.name}`} onChange={(active) => setEntityActive("/api/admin/stylists", sty, active, "Stylist")} />
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {sty.specialties.map((specialty) => <span key={specialty} className="rounded-full bg-[#FAF7F2] border border-[#EAE2D3] px-2.5 py-1 text-[10px] text-[#6C6164]">{specialty}</span>)}
                    </div>
                    <p className="text-xs text-[#6C6164] line-clamp-3">{sty.bio}</p>
                  <div className="flex gap-2 border-t border-[#EAE2D3] pt-3">
                    <button
                      type="button"
                      onClick={() => setEditingStylist(sty)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#C9A24B]/30 px-3 py-1.5 text-xs cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteEntity("/api/admin/stylists", sty.id, "stylist")}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 text-rose-700 px-3 py-1.5 text-xs cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Delete
                    </button>
                  </div>
                  </div>
                </div>
              ))}
            </div>
            )}
          </div>
        )}

        {/* GALLERY TAB */}
        {tab === "gallery" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#C89B3C] font-medium">The Studio Portfolio</p>
                <h2 className="font-display text-3xl">Gallery &amp; Reels</h2>
              </div>
              <button
                type="button"
                onClick={() =>
                  setEditingGallery({
                    mediaType: "photo",
                    url: "/media/photos/bridal-saree-2.webp",
                    caption: "",
                    category: "Bridal",
                    objectPosition: "center 20%",
                    sortOrder: snapshot.galleryItems.length + 1,
                    isActive: true,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0E0B0C] text-[#FAF6F0] px-4 py-2 text-xs uppercase tracking-wider cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#C9A24B]" aria-hidden="true" />
                <span>Add Media</span>
              </button>
            </div>

            <SlideOverDrawer
              open={Boolean(editingGallery)}
              title={editingGallery?.id ? "Edit Gallery Item" : "Add to the Gallery"}
              subtitle="Curate the visual story of Glow Lush."
              onClose={() => setEditingGallery(null)}
            >
            {editingGallery && (
              <form
                onSubmit={saveGallery}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs uppercase text-[#6C6164] mb-1">Type</label>
                    <select
                      value={editingGallery.mediaType || "photo"}
                      onChange={(e) =>
                        setEditingGallery({
                          ...editingGallery,
                          mediaType: e.target.value as "photo" | "video",
                        })
                      }
                      className="w-full rounded-lg border border-[#C9A24B]/35 bg-[#FAF6F0] px-3 py-2 text-sm"
                    >
                      <option value="photo">Photo</option>
                      <option value="video">Video Reel</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-[#6C6164] mb-1">Category</label>
                    <input
                      type="text"
                      value={editingGallery.category || ""}
                      onChange={(e) =>
                        setEditingGallery({ ...editingGallery, category: e.target.value })
                      }
                      className="w-full rounded-lg border border-[#C9A24B]/35 bg-[#FAF6F0] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-[#6C6164] mb-1">Sort Order</label>
                    <input
                      type="number"
                      value={editingGallery.sortOrder ?? 0}
                      onChange={(e) =>
                        setEditingGallery({
                          ...editingGallery,
                          sortOrder: Number(e.target.value),
                        })
                      }
                      className="w-full rounded-lg border border-[#C9A24B]/35 bg-[#FAF6F0] px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <ImageUploadField
                  label="Media File / URL"
                  accept="image/*,video/mp4,video/webm"
                  value={editingGallery.url || ""}
                  onChange={(url) => setEditingGallery({ ...editingGallery, url })}
                />
                <div>
                  <label className="block text-xs uppercase text-[#6C6164] mb-1">Caption</label>
                  <input
                    type="text"
                    value={editingGallery.caption || ""}
                    onChange={(e) =>
                      setEditingGallery({ ...editingGallery, caption: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#C9A24B]/35 bg-[#FAF6F0] px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-full bg-[#0E0B0C] text-[#FAF6F0] px-5 py-2 text-xs uppercase tracking-wider cursor-pointer"
                  >
                    {saving ? "Saving..." : "Save Media"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingGallery(null)}
                    className="rounded-full border border-[#C9A24B]/40 px-5 py-2 text-xs uppercase tracking-wider cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
            </SlideOverDrawer>

            <div className="flex flex-wrap gap-2">
              {["All", "Bridal", "Hair", "Skin", "Makeup", ...Array.from(new Set(snapshot.galleryItems.map((item) => item.category)))].filter((category, index, categories) => categories.indexOf(category) === index).map((category) => (
                <button key={category} type="button" onClick={() => setGalleryCategory(category)} className={cn("rounded-full px-3.5 py-1.5 text-xs transition-colors", galleryCategory === category ? "bg-[#0F0E0D] text-[#E5C983]" : "bg-white border border-[#EAE2D3] text-[#6C6164] hover:border-[#C89B3C]")}>
                  {category}
                </button>
              ))}
            </div>
            {snapshot.galleryItems.filter((item) => galleryCategory === "All" || item.category === galleryCategory).length === 0 ? (
              <EmptyState icon={Images} title="Your portfolio starts here" description="Upload a look or choose a category with existing work to build your visual story." actionLabel="Add Media" onAction={() => setEditingGallery({ mediaType: "photo", url: "/media/photos/bridal-saree-2.webp", caption: "", category: "Bridal", objectPosition: "center 20%", sortOrder: snapshot.galleryItems.length + 1, isActive: true })} />
            ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {snapshot.galleryItems.filter((item) => galleryCategory === "All" || item.category === galleryCategory).map((item) => (
                <div
                  key={item.id}
                  className="group rounded-2xl bg-white border border-[#EAE2D3] overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md transition-all"
                >
                  <div className="relative aspect-[4/5] bg-[#181315]">
                    <Image
                      src={item.mediaType === "video" ? item.posterUrl || "/media/photos/bridal-saree-2.webp" : item.url}
                      alt={item.caption || "Gallery item"}
                      fill
                      sizes="240px"
                      className="object-cover object-[center_20%]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <span className="absolute top-2 left-2 rounded-full bg-black/70 text-[#E5C983] px-2.5 py-0.5 text-[10px] uppercase">
                      {item.mediaType} · {item.category}
                    </span>
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="text-xs text-white">{item.isActive ? "Featured on site" : "Hidden from site"}</span>
                      <ToggleSwitch checked={item.isActive} label={`${item.isActive ? "Hide" : "Feature"} ${item.caption || "gallery item"}`} onChange={(active) => setEntityActive("/api/admin/gallery", item, active, "Gallery item")} />
                    </div>
                  </div>
                  <div className="p-3.5 space-y-2">
                    <p className="text-xs text-[#1B1618] line-clamp-2">{item.caption}</p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingGallery(item)}
                        className="text-xs border border-[#C9A24B]/30 rounded px-2.5 py-1 cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteEntity("/api/admin/gallery", item.id, "gallery item")}
                        className="text-xs border border-rose-200 text-rose-700 rounded px-2.5 py-1 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            )}
          </div>
        )}

        {/* REVIEWS TAB */}
        {tab === "reviews" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-3xl">Manage Reviews</h2>
                <p className="text-xs text-[#6C6164]">
                  Publish real customer reviews collected from Google or Justdial, and toggle visibility anytime.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setEditingReview({
                    authorName: "",
                    rating: 5,
                    text: "",
                    source: "Google",
                    isSample: false,
                    isVisible: true,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0E0B0C] text-[#FAF6F0] px-4 py-2 text-xs uppercase tracking-wider cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#C9A24B]" aria-hidden="true" />
                <span>Add Review</span>
              </button>
            </div>

            <SlideOverDrawer
              open={Boolean(editingReview)}
              title={editingReview?.id ? "Edit Review" : "Add a Review"}
              subtitle="Keep guest feedback authentic and thoughtfully presented."
              onClose={() => setEditingReview(null)}
            >
            {editingReview && (
              <form
                onSubmit={saveReview}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs uppercase text-[#6C6164] mb-1">Author Name *</label>
                    <input
                      type="text"
                      required
                      value={editingReview.authorName || ""}
                      onChange={(e) =>
                        setEditingReview({ ...editingReview, authorName: e.target.value })
                      }
                      className="w-full rounded-lg border border-[#C9A24B]/35 bg-[#FAF6F0] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-[#6C6164] mb-1">Rating (1-5)</label>
                    <select
                      value={editingReview.rating ?? 5}
                      onChange={(e) =>
                        setEditingReview({ ...editingReview, rating: Number(e.target.value) })
                      }
                      className="w-full rounded-lg border border-[#C9A24B]/35 bg-[#FAF6F0] px-3 py-2 text-sm"
                    >
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>
                          {n} Stars
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-[#6C6164] mb-1">Source</label>
                    <input
                      type="text"
                      value={editingReview.source || "Google"}
                      onChange={(e) =>
                        setEditingReview({ ...editingReview, source: e.target.value })
                      }
                      className="w-full rounded-lg border border-[#C9A24B]/35 bg-[#FAF6F0] px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs uppercase text-[#6C6164] mb-1">Review Text *</label>
                  <textarea
                    rows={3}
                    required
                    value={editingReview.text || ""}
                    onChange={(e) =>
                      setEditingReview({ ...editingReview, text: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#C9A24B]/35 bg-[#FAF6F0] px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-full bg-[#0E0B0C] text-[#FAF6F0] px-5 py-2 text-xs uppercase tracking-wider cursor-pointer"
                  >
                    {saving ? "Saving..." : "Save Review"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingReview(null)}
                    className="rounded-full border border-[#C9A24B]/40 px-5 py-2 text-xs uppercase tracking-wider cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
            </SlideOverDrawer>

            {snapshot.reviews.length === 0 ? (
              <EmptyState icon={Star} title="Guest stories will appear here" description="Add a customer review when you have permission to publish it. You can feature or hide reviews at any time." actionLabel="Add Review" onAction={() => setEditingReview({ authorName: "", rating: 5, text: "", source: "Google", isSample: false, isVisible: true })} />
            ) : (
              <div className="space-y-5">
                <section className="rounded-2xl bg-white border border-[#EAE2D3] p-6 grid grid-cols-1 md:grid-cols-[200px_1fr] gap-6 items-center">
                  <div className="text-center md:border-r md:border-[#EAE2D3] md:pr-6">
                    <p className="font-display text-5xl text-[#0F0E0D]">{(snapshot.reviews.reduce((total, review) => total + review.rating, 0) / snapshot.reviews.length).toFixed(1)}</p>
                    <div className="flex justify-center gap-1 my-2" aria-label="Average rating">
                      {[1, 2, 3, 4, 5].map((star) => <Star key={star} className="w-4 h-4 fill-[#C89B3C] text-[#C89B3C]" />)}
                    </div>
                    <p className="text-xs text-[#6C6164]">{snapshot.reviews.length} guest reviews</p>
                  </div>
                  <div className="space-y-2">
                    {[5, 4, 3, 2, 1].map((rating) => {
                      const count = snapshot.reviews.filter((review) => review.rating === rating).length;
                      const percentage = Math.round((count / snapshot.reviews.length) * 100);
                      return <div key={rating} className="grid grid-cols-[30px_1fr_34px] items-center gap-3 text-xs"><span className="text-[#6C6164]">{rating} ★</span><div className="h-2 rounded-full bg-[#F2EBDD] overflow-hidden"><div className="h-full rounded-full bg-[#C89B3C]" style={{ width: `${percentage}%` }} /></div><span className="text-right tabular-nums text-[#6C6164]">{count}</span></div>;
                    })}
                  </div>
                </section>
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
                {snapshot.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-2xl bg-white border border-[#EAE2D3] p-5 flex flex-col justify-between gap-4 shadow-sm"
                  >
                    <div>
                      <div className="flex items-center gap-1 mb-2">{[1, 2, 3, 4, 5].map((star) => <Star key={star} className={cn("w-4 h-4", star <= rev.rating ? "fill-[#C89B3C] text-[#C89B3C]" : "text-[#EAE2D3]")} />)}</div>
                      <p className="font-semibold text-sm text-[#0F0E0D]">{rev.authorName}</p>
                      <p className="text-sm text-[#6C6164] mt-2 leading-relaxed">{rev.text}</p>
                      <span className="inline-flex mt-3 rounded-full bg-[#FAF7F2] border border-[#EAE2D3] px-2.5 py-1 text-[10px] uppercase tracking-wider text-[#6C6164]">{rev.source}{rev.isSample ? " · Sample" : ""}</span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EAE2D3] pt-3">
                      <button
                        type="button"
                        onClick={() => toggleReviewVisibility(rev)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#C9A24B]/35 px-3 py-1.5 text-xs cursor-pointer"
                      >
                        {rev.isVisible ? <><Eye className="w-3.5 h-3.5" /> Featured on Site</> : <><EyeOff className="w-3.5 h-3.5" /> Hidden</>}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteEntity("/api/admin/reviews", rev.id, "review")}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 text-rose-700 px-3 py-1.5 text-xs cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              </div>
            )}
          </div>
        )}

        {/* SETTINGS TAB */}
        {tab === "settings" && (
          <form onSubmit={saveSettings} className="space-y-5">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#C89B3C] font-medium">Studio Configuration</p>
              <h2 className="font-display text-3xl text-[#0F0E0D]">Settings</h2>
            </div>
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
              <section className="rounded-2xl bg-white border border-[#EAE2D3] p-6 space-y-4 shadow-sm">
                <div>
                  <h3 className="font-display text-2xl">Salon Profile</h3>
                  <p className="text-xs text-[#6C6164]">Public identity and homepage introduction.</p>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  {settingField("businessName", "Business name")}
                  {settingField("tagline", "Tagline")}
                  <div className="sm:col-span-2">{settingField("announcementText", "Announcement bar")}</div>
                  <div className="sm:col-span-2">{settingField("heroHeadline", "Homepage headline")}</div>
                  <div className="sm:col-span-2">{settingField("heroSubheadline", "Homepage introduction", true)}</div>
                </div>
              </section>

              <section className="rounded-2xl bg-white border border-[#EAE2D3] p-6 space-y-4 shadow-sm">
                <div>
                  <h3 className="font-display text-2xl">Working Hours &amp; Location</h3>
                  <p className="text-xs text-[#6C6164]">Help guests find and visit the studio.</p>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">{settingField("address", "Studio address")}</div>
                  {settingField("landmark", "Landmark")}
                  {settingField("timings", "Working hours")}
                  {settingField("googleMapsUrl", "Google Maps URL")}
                </div>
              </section>

              <section className="rounded-2xl bg-white border border-[#EAE2D3] p-6 space-y-4 shadow-sm">
                <div>
                  <h3 className="font-display text-2xl">WhatsApp &amp; Contact</h3>
                  <p className="text-xs text-[#6C6164]">The phone and WhatsApp details used by booking links.</p>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  {settingField("phone", "Contact phone")}
                  {settingField("whatsapp", "WhatsApp number (country code)")}
                </div>
              </section>

              <section className="rounded-2xl bg-white border border-[#EAE2D3] p-6 space-y-4 shadow-sm">
                <div>
                  <h3 className="font-display text-2xl">Social &amp; Reviews</h3>
                  <p className="text-xs text-[#6C6164]">Connect your public channels and review destinations.</p>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  {settingField("instagramUrl", "Instagram URL")}
                  {settingField("youtubeUrl", "YouTube URL")}
                  {settingField("justdialUrl", "Justdial URL")}
                  {settingField("googleReviewUrl", "Google review URL")}
                </div>
              </section>

              <section className="xl:col-span-2 rounded-2xl bg-white border border-[#EAE2D3] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
                <div>
                  <h3 className="font-display text-2xl">Admin Account</h3>
                  <p className="text-xs text-[#6C6164]">Signed in as {adminEmail}. Account access is managed securely.</p>
                </div>
                <button type="submit" disabled={saving} className="rounded-full bg-[#0F0E0D] hover:bg-[#241D20] text-[#FAF7F2] px-7 py-3 text-xs uppercase tracking-widest transition-colors disabled:opacity-60">
                  {saving ? "Saving…" : "Save Settings"}
                </button>
              </section>
            </div>
          </form>
        )}
      </AdminShell>
    </>
  );
}
