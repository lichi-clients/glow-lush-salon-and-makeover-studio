import crypto from "node:crypto";
import {
  SEED_CATEGORIES,
  SEED_GALLERY,
  SEED_OFFERS,
  SEED_REVIEWS,
  SEED_SERVICES,
  SEED_SETTINGS,
  SEED_STYLISTS,
} from "@/data/seed";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { seedUuid } from "@/lib/data/seed-ids";
import type {
  Appointment,
  AppointmentStatus,
  Category,
  GalleryItem,
  Offer,
  Review,
  SalonStoreSnapshot,
  Service,
  SiteSettings,
  Stylist,
} from "@/lib/types";
import { generateReferenceCode } from "@/lib/utils";

/* eslint-disable @typescript-eslint/no-explicit-any */
function mapCategory(r: any): Category {
  return {
    id: r.id,
    name: r.name,
    slug: r.slug,
    description: r.description ?? "",
    imageUrl: r.image_url ?? null,
    accent: r.accent ?? "gold",
    sortOrder: r.sort_order ?? 0,
    isActive: Boolean(r.is_active),
  };
}

function mapService(r: any): Service {
  return {
    id: r.id,
    categoryId: r.category_id,
    name: r.name,
    description: r.description ?? "",
    imageUrl: r.image_url ?? null,
    price: r.price !== null && r.price !== undefined ? Number(r.price) : null,
    duration: r.duration ?? "",
    isPopular: Boolean(r.is_popular),
    isActive: Boolean(r.is_active),
    sortOrder: r.sort_order ?? 0,
  };
}

function mapOffer(r: any): Offer {
  return {
    id: r.id,
    title: r.title,
    subtitle: r.subtitle ?? "",
    description: r.description ?? "",
    price: r.price !== null && r.price !== undefined ? Number(r.price) : null,
    validity: r.validity ?? "",
    imageUrl: r.image_url ?? null,
    badge: r.badge ?? "",
    isActive: Boolean(r.is_active),
    sortOrder: r.sort_order ?? 0,
  };
}

function mapStylist(r: any): Stylist {
  return {
    id: r.id,
    name: r.name,
    role: r.role,
    bio: r.bio ?? "",
    specialties: Array.isArray(r.specialties) ? r.specialties : [],
    photoUrl: r.photo_url ?? null,
    isActive: Boolean(r.is_active),
    sortOrder: r.sort_order ?? 0,
  };
}

function mapGalleryItem(r: any): GalleryItem {
  return {
    id: r.id,
    mediaType: r.media_type,
    url: r.url,
    webmUrl: r.webm_url ?? null,
    posterUrl: r.poster_url ?? null,
    blurDataUrl: r.blur_data_url ?? null,
    caption: r.caption ?? "",
    category: r.category ?? "Bridal",
    objectPosition: r.object_position ?? "center 20%",
    sortOrder: r.sort_order ?? 0,
    isActive: Boolean(r.is_active),
  };
}

function mapReview(r: any): Review {
  return {
    id: r.id,
    authorName: r.author_name,
    rating: Number(r.rating ?? 5),
    text: r.text,
    source: r.source ?? "Google",
    isSample: Boolean(r.is_sample),
    isVisible: Boolean(r.is_visible),
    createdAt: r.created_at ?? new Date().toISOString(),
  };
}

function mapAppointment(r: any): Appointment {
  return {
    id: r.id,
    referenceCode: r.reference_code,
    serviceId: r.service_id,
    serviceName: r.service_name,
    stylistId: r.stylist_id ?? null,
    stylistName: r.stylist_name ?? "Any available stylist",
    preferredDate: r.preferred_date,
    preferredTime: r.preferred_time,
    customerName: r.customer_name,
    customerPhone: r.customer_phone,
    notes: r.notes ?? "",
    status: r.status,
    createdAt: r.created_at ?? new Date().toISOString(),
  };
}

function mapSettings(r: any): SiteSettings {
  if (!r) return SEED_SETTINGS;
  return {
    businessName: r.business_name ?? SEED_SETTINGS.businessName,
    tagline: r.tagline ?? SEED_SETTINGS.tagline,
    announcementText: r.announcement_text ?? SEED_SETTINGS.announcementText,
    phone: r.phone ?? SEED_SETTINGS.phone,
    whatsapp: r.whatsapp ?? SEED_SETTINGS.whatsapp,
    address: r.address ?? SEED_SETTINGS.address,
    landmark: r.landmark ?? SEED_SETTINGS.landmark,
    timings: r.timings ?? SEED_SETTINGS.timings,
    heroHeadline: r.hero_headline ?? SEED_SETTINGS.heroHeadline,
    heroSubheadline: r.hero_subheadline ?? SEED_SETTINGS.heroSubheadline,
    instagramUrl: r.instagram_url ?? SEED_SETTINGS.instagramUrl,
    youtubeUrl: r.youtube_url ?? SEED_SETTINGS.youtubeUrl,
    justdialUrl: r.justdial_url ?? SEED_SETTINGS.justdialUrl,
    googleMapsUrl: r.google_maps_url ?? SEED_SETTINGS.googleMapsUrl,
    googleReviewUrl: r.google_review_url ?? SEED_SETTINGS.googleReviewUrl,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export async function supabaseGetPublicSnapshot() {
  const supabase = await createSupabaseServerClient();
  const [cats, srvs, offs, stys, gals, revs, sets] = await Promise.all([
    supabase.from("categories").select("*").eq("is_active", true).order("sort_order"),
    supabase.from("services").select("*").eq("is_active", true).order("sort_order"),
    supabase.from("offers").select("*").eq("is_active", true).order("sort_order"),
    supabase.from("stylists").select("*").eq("is_active", true).order("sort_order"),
    supabase.from("gallery_items").select("*").eq("is_active", true).order("sort_order"),
    supabase.from("reviews").select("*").eq("is_visible", true).order("created_at", { ascending: false }),
    supabase.from("settings").select("*").eq("id", 1).maybeSingle(),
  ]);

  const queryError = [cats.error, srvs.error, offs.error, stys.error, gals.error, revs.error, sets.error].find(Boolean);
  if (queryError) {
    throw new Error(`Could not load public salon data: ${queryError.message}`);
  }

  const categoryRows = (cats.data ?? []).map(mapCategory);
  const categories =
    categoryRows.length > 0
      ? categoryRows
      : SEED_CATEGORIES.map((category) => ({
          ...category,
          id: seedUuid("categories", category.id),
        }));
  const categoryIdBySlug = new Map(categories.map((category) => [category.slug, category.id]));
  const seedCategoryById = new Map(SEED_CATEGORIES.map((category) => [category.id, category]));
  const serviceRows = (srvs.data ?? []).map(mapService);
  const services =
    serviceRows.length > 0
      ? serviceRows
      : SEED_SERVICES.map((service) => {
          const seedCategory = seedCategoryById.get(service.categoryId);
          const categorySlug = seedCategory?.slug;
          return {
            ...service,
            id: seedUuid("services", service.id),
            categoryId:
              (categorySlug && categoryIdBySlug.get(categorySlug)) ||
              seedUuid("categories", service.categoryId),
          };
        });
  const offerRows = (offs.data ?? []).map(mapOffer);
  const stylistRows = (stys.data ?? []).map(mapStylist);
  const galleryRows = (gals.data ?? []).map(mapGalleryItem);
  const reviewRows = (revs.data ?? []).map(mapReview);

  return {
    categories,
    services,
    offers:
      offerRows.length > 0
        ? offerRows
        : SEED_OFFERS.map((offer) => ({
            ...offer,
            id: seedUuid("offers", offer.id),
          })),
    stylists:
      stylistRows.length > 0
        ? stylistRows
        : SEED_STYLISTS.map((stylist) => ({
            ...stylist,
            id: seedUuid("stylists", stylist.id),
          })),
    galleryItems:
      galleryRows.length > 0
        ? galleryRows
        : SEED_GALLERY.map((item) => ({
            ...item,
            id: seedUuid("gallery_items", item.id),
          })),
    reviews:
      reviewRows.length > 0
        ? reviewRows
        : SEED_REVIEWS.map((review) => ({
            ...review,
            id: seedUuid("reviews", review.id),
          })),
    settings: mapSettings(sets.data),
  };
}

export async function supabaseGetAdminSnapshot(): Promise<SalonStoreSnapshot> {
  const supabase = await createSupabaseServerClient();
  const [cats, srvs, offs, stys, gals, revs, apts, sets] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order"),
    supabase.from("services").select("*").order("sort_order"),
    supabase.from("offers").select("*").order("sort_order"),
    supabase.from("stylists").select("*").order("sort_order"),
    supabase.from("gallery_items").select("*").order("sort_order"),
    supabase.from("reviews").select("*").order("created_at", { ascending: false }),
    supabase.from("appointments").select("*").order("created_at", { ascending: false }),
    supabase.from("settings").select("*").eq("id", 1).maybeSingle(),
  ]);

  const failedQuery = [
    { table: "categories", error: cats.error },
    { table: "services", error: srvs.error },
    { table: "offers", error: offs.error },
    { table: "stylists", error: stys.error },
    { table: "gallery_items", error: gals.error },
    { table: "reviews", error: revs.error },
    { table: "appointments", error: apts.error },
    { table: "settings", error: sets.error },
  ].find((result) => result.error);
  if (failedQuery?.error) {
    throw new Error(
      `Could not load admin ${failedQuery.table}: ${failedQuery.error.message}`
    );
  }
  if (!sets.data) {
    throw new Error("Could not load admin settings: no settings row exists.");
  }

  return {
    categories: (cats.data ?? []).map(mapCategory),
    services: (srvs.data ?? []).map(mapService),
    offers: (offs.data ?? []).map(mapOffer),
    stylists: (stys.data ?? []).map(mapStylist),
    galleryItems: (gals.data ?? []).map(mapGalleryItem),
    reviews: (revs.data ?? []).map(mapReview),
    appointments: (apts.data ?? []).map(mapAppointment),
    settings: mapSettings(sets.data),
  };
}

export async function supabaseCreateAppointment(input: {
  serviceId: string;
  stylistId?: string | null;
  preferredDate: string;
  preferredTime: string;
  customerName: string;
  customerPhone: string;
  notes?: string;
}): Promise<Appointment> {
  const supabase = await createSupabaseServerClient();

  const [{ data: srv }, { data: sty }] = await Promise.all([
    supabase.from("services").select("id, name").eq("id", input.serviceId).maybeSingle(),
    input.stylistId
      ? supabase.from("stylists").select("id, name").eq("id", input.stylistId).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const id = crypto.randomUUID();
  const referenceCode = generateReferenceCode();
  const createdAt = new Date().toISOString();

  const row = {
    id,
    reference_code: referenceCode,
    service_id: input.serviceId,
    service_name: srv?.name ?? input.serviceId,
    stylist_id: sty?.id ?? null,
    stylist_name: sty?.name ?? "Any available stylist",
    preferred_date: input.preferredDate,
    preferred_time: input.preferredTime,
    customer_name: input.customerName,
    customer_phone: input.customerPhone,
    notes: input.notes ?? "",
    status: "pending" as const,
  };

  // Insert without .select() so anon RLS INSERT-only policy succeeds cleanly
  const { error } = await supabase.from("appointments").insert(row);
  if (error) {
    throw new Error(error.message);
  }

  return {
    id,
    referenceCode,
    serviceId: row.service_id,
    serviceName: row.service_name,
    stylistId: row.stylist_id,
    stylistName: row.stylist_name,
    preferredDate: row.preferred_date,
    preferredTime: row.preferred_time,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    notes: row.notes,
    status: "pending",
    createdAt,
  };
}

export async function supabaseUpdateAppointmentStatus(
  id: string,
  status: AppointmentStatus
): Promise<Appointment | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("appointments")
    .update({ status })
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapAppointment(data) : null;
}

export async function supabaseUpsertService(
  data: Omit<Service, "id">,
  id?: string
): Promise<Service> {
  const supabase = await createSupabaseServerClient();
  const payload = {
    ...(id ? { id } : {}),
    category_id: data.categoryId,
    name: data.name,
    description: data.description,
    image_url: data.imageUrl ?? null,
    price: data.price,
    duration: data.duration,
    is_popular: data.isPopular,
    is_active: data.isActive,
    sort_order: data.sortOrder,
  };
  const { data: saved, error } = await supabase
    .from("services")
    .upsert(payload)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapService(saved);
}

export async function supabaseDeleteService(id: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("services").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function supabaseUpsertOffer(
  data: Omit<Offer, "id">,
  id?: string
): Promise<Offer> {
  const supabase = await createSupabaseServerClient();
  const payload = {
    ...(id ? { id } : {}),
    title: data.title,
    subtitle: data.subtitle,
    description: data.description,
    price: data.price,
    validity: data.validity,
    image_url: data.imageUrl,
    badge: data.badge,
    is_active: data.isActive,
    sort_order: data.sortOrder,
  };
  const { data: saved, error } = await supabase
    .from("offers")
    .upsert(payload)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapOffer(saved);
}

export async function supabaseDeleteOffer(id: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("offers").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function supabaseUpsertStylist(
  data: Omit<Stylist, "id">,
  id?: string
): Promise<Stylist> {
  const supabase = await createSupabaseServerClient();
  const payload = {
    ...(id ? { id } : {}),
    name: data.name,
    role: data.role,
    bio: data.bio,
    specialties: data.specialties,
    photo_url: data.photoUrl,
    is_active: data.isActive,
    sort_order: data.sortOrder,
  };
  const { data: saved, error } = await supabase
    .from("stylists")
    .upsert(payload)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapStylist(saved);
}

export async function supabaseDeleteStylist(id: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("stylists").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function supabaseUpsertGalleryItem(
  data: Omit<GalleryItem, "id">,
  id?: string
): Promise<GalleryItem> {
  const supabase = await createSupabaseServerClient();
  const payload = {
    ...(id ? { id } : {}),
    media_type: data.mediaType,
    url: data.url,
    webm_url: data.webmUrl ?? null,
    poster_url: data.posterUrl ?? null,
    blur_data_url: data.blurDataUrl ?? null,
    caption: data.caption,
    category: data.category,
    object_position: data.objectPosition,
    sort_order: data.sortOrder,
    is_active: data.isActive,
  };
  const { data: saved, error } = await supabase
    .from("gallery_items")
    .upsert(payload)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapGalleryItem(saved);
}

export async function supabaseDeleteGalleryItem(id: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("gallery_items").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function supabaseUpsertReview(
  data: Omit<Review, "id" | "createdAt">,
  id?: string
): Promise<Review> {
  const supabase = await createSupabaseServerClient();
  const payload = {
    ...(id ? { id } : {}),
    author_name: data.authorName,
    rating: data.rating,
    text: data.text,
    source: data.source,
    is_sample: data.isSample,
    is_visible: data.isVisible,
  };
  const { data: saved, error } = await supabase
    .from("reviews")
    .upsert(payload)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapReview(saved);
}

export async function supabaseDeleteReview(id: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("reviews").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function supabaseUpdateSettings(
  settings: SiteSettings
): Promise<SiteSettings> {
  const supabase = await createSupabaseServerClient();
  const payload = {
    id: 1,
    business_name: settings.businessName,
    tagline: settings.tagline,
    announcement_text: settings.announcementText,
    phone: settings.phone,
    whatsapp: settings.whatsapp,
    address: settings.address,
    landmark: settings.landmark,
    timings: settings.timings,
    hero_headline: settings.heroHeadline,
    hero_subheadline: settings.heroSubheadline,
    instagram_url: settings.instagramUrl,
    youtube_url: settings.youtubeUrl,
    justdial_url: settings.justdialUrl,
    google_maps_url: settings.googleMapsUrl,
    google_review_url: settings.googleReviewUrl,
  };
  const { data, error } = await supabase
    .from("settings")
    .upsert(payload)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapSettings(data);
}
