import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import {
  SEED_CATEGORIES,
  SEED_DEMO_APPOINTMENTS,
  SEED_GALLERY,
  SEED_OFFERS,
  SEED_REVIEWS,
  SEED_SERVICES,
  SEED_SETTINGS,
  SEED_STYLISTS,
} from "@/data/seed";
import type {
  Appointment,
  AppointmentStatus,
  GalleryItem,
  Offer,
  Review,
  SalonStoreSnapshot,
  Service,
  SiteSettings,
  Stylist,
} from "@/lib/types";
import { generateReferenceCode } from "@/lib/utils";

const STORE_PATH = path.join(os.tmpdir(), "glow-lush-demo-store-v1.json");

declare global {
  var __glowLushDemoStore: SalonStoreSnapshot | undefined;
}

function cloneInitial(): SalonStoreSnapshot {
  return structuredClone({
    categories: SEED_CATEGORIES,
    services: SEED_SERVICES,
    offers: SEED_OFFERS,
    stylists: SEED_STYLISTS,
    galleryItems: SEED_GALLERY,
    reviews: SEED_REVIEWS,
    appointments: SEED_DEMO_APPOINTMENTS,
    settings: SEED_SETTINGS,
  });
}

async function readStore(): Promise<SalonStoreSnapshot> {
  if (globalThis.__glowLushDemoStore) {
    return globalThis.__glowLushDemoStore;
  }
  try {
    const raw = await fs.readFile(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as SalonStoreSnapshot;
    globalThis.__glowLushDemoStore = parsed;
    return parsed;
  } catch {
    const initial = cloneInitial();
    globalThis.__glowLushDemoStore = initial;
    await writeStore(initial);
    return initial;
  }
}

async function writeStore(store: SalonStoreSnapshot): Promise<void> {
  globalThis.__glowLushDemoStore = store;
  try {
    await fs.writeFile(STORE_PATH, JSON.stringify(store, null, 2), "utf8");
  } catch {
    // Ignore filesystem errors in read-only runtimes; globalThis still holds state
  }
}

export async function demoGetPublicSnapshot() {
  const store = await readStore();
  return {
    categories: store.categories
      .filter((c) => c.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder),
    services: store.services
      .filter((s) => s.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder),
    offers: store.offers
      .filter((o) => o.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder),
    stylists: store.stylists
      .filter((st) => st.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder),
    galleryItems: store.galleryItems
      .filter((g) => g.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder),
    reviews: store.reviews.filter((r) => r.isVisible),
    settings: store.settings,
  };
}

export async function demoGetAdminSnapshot(): Promise<SalonStoreSnapshot> {
  const store = await readStore();
  return structuredClone(store);
}

export async function demoCreateAppointment(input: {
  serviceId: string;
  stylistId?: string | null;
  preferredDate: string;
  preferredTime: string;
  customerName: string;
  customerPhone: string;
  notes?: string;
}): Promise<Appointment> {
  const store = await readStore();
  const service = store.services.find((s) => s.id === input.serviceId);
  const stylist = input.stylistId
    ? store.stylists.find((st) => st.id === input.stylistId)
    : undefined;

  const apt: Appointment = {
    id: crypto.randomUUID(),
    referenceCode: generateReferenceCode(),
    serviceId: input.serviceId,
    serviceName: service?.name ?? input.serviceId,
    stylistId: stylist?.id ?? null,
    stylistName: stylist?.name ?? "Any available stylist",
    preferredDate: input.preferredDate,
    preferredTime: input.preferredTime,
    customerName: input.customerName,
    customerPhone: input.customerPhone,
    notes: input.notes ?? "",
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  store.appointments.unshift(apt);
  await writeStore(store);
  return apt;
}

export async function demoUpdateAppointmentStatus(
  id: string,
  status: AppointmentStatus
): Promise<Appointment | null> {
  const store = await readStore();
  const item = store.appointments.find((a) => a.id === id);
  if (!item) return null;
  item.status = status;
  await writeStore(store);
  return item;
}

export async function demoUpsertService(
  data: Omit<Service, "id">,
  id?: string
): Promise<Service> {
  const store = await readStore();
  if (id) {
    const idx = store.services.findIndex((s) => s.id === id);
    if (idx !== -1) {
      store.services[idx] = { ...data, id };
      await writeStore(store);
      return store.services[idx];
    }
  }
  const created: Service = { ...data, id: `srv-${crypto.randomUUID().slice(0, 8)}` };
  store.services.push(created);
  await writeStore(store);
  return created;
}

export async function demoDeleteService(id: string): Promise<void> {
  const store = await readStore();
  store.services = store.services.filter((s) => s.id !== id);
  await writeStore(store);
}

export async function demoUpsertOffer(
  data: Omit<Offer, "id">,
  id?: string
): Promise<Offer> {
  const store = await readStore();
  if (id) {
    const idx = store.offers.findIndex((o) => o.id === id);
    if (idx !== -1) {
      store.offers[idx] = { ...data, id };
      await writeStore(store);
      return store.offers[idx];
    }
  }
  const created: Offer = { ...data, id: `off-${crypto.randomUUID().slice(0, 8)}` };
  store.offers.push(created);
  await writeStore(store);
  return created;
}

export async function demoDeleteOffer(id: string): Promise<void> {
  const store = await readStore();
  store.offers = store.offers.filter((o) => o.id !== id);
  await writeStore(store);
}

export async function demoUpsertStylist(
  data: Omit<Stylist, "id">,
  id?: string
): Promise<Stylist> {
  const store = await readStore();
  if (id) {
    const idx = store.stylists.findIndex((st) => st.id === id);
    if (idx !== -1) {
      store.stylists[idx] = { ...data, id };
      await writeStore(store);
      return store.stylists[idx];
    }
  }
  const created: Stylist = { ...data, id: `sty-${crypto.randomUUID().slice(0, 8)}` };
  store.stylists.push(created);
  await writeStore(store);
  return created;
}

export async function demoDeleteStylist(id: string): Promise<void> {
  const store = await readStore();
  store.stylists = store.stylists.filter((st) => st.id !== id);
  await writeStore(store);
}

export async function demoUpsertGalleryItem(
  data: Omit<GalleryItem, "id">,
  id?: string
): Promise<GalleryItem> {
  const store = await readStore();
  if (id) {
    const idx = store.galleryItems.findIndex((g) => g.id === id);
    if (idx !== -1) {
      store.galleryItems[idx] = { ...data, id };
      await writeStore(store);
      return store.galleryItems[idx];
    }
  }
  const created: GalleryItem = {
    ...data,
    id: `gal-${crypto.randomUUID().slice(0, 8)}`,
  };
  store.galleryItems.push(created);
  await writeStore(store);
  return created;
}

export async function demoDeleteGalleryItem(id: string): Promise<void> {
  const store = await readStore();
  store.galleryItems = store.galleryItems.filter((g) => g.id !== id);
  await writeStore(store);
}

export async function demoUpsertReview(
  data: Omit<Review, "id" | "createdAt">,
  id?: string
): Promise<Review> {
  const store = await readStore();
  if (id) {
    const idx = store.reviews.findIndex((r) => r.id === id);
    if (idx !== -1) {
      store.reviews[idx] = {
        ...store.reviews[idx],
        ...data,
        id,
      };
      await writeStore(store);
      return store.reviews[idx];
    }
  }
  const created: Review = {
    ...data,
    id: `rev-${crypto.randomUUID().slice(0, 8)}`,
    createdAt: new Date().toISOString(),
  };
  store.reviews.unshift(created);
  await writeStore(store);
  return created;
}

export async function demoDeleteReview(id: string): Promise<void> {
  const store = await readStore();
  store.reviews = store.reviews.filter((r) => r.id !== id);
  await writeStore(store);
}

export async function demoUpdateSettings(
  settings: SiteSettings
): Promise<SiteSettings> {
  const store = await readStore();
  store.settings = { ...settings };
  await writeStore(store);
  return store.settings;
}
