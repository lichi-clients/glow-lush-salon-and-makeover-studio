import fs from "node:fs/promises";
import path from "node:path";
import { loadEnvConfig } from "@next/env";
import { createClient } from "@supabase/supabase-js";
import {
  SEED_CATEGORIES,
  SEED_GALLERY,
  SEED_OFFERS,
  SEED_REVIEWS,
  SEED_SERVICES,
  SEED_SETTINGS,
  SEED_STYLISTS,
  SAMPLE_REVIEW_PLACEHOLDERS,
} from "@/data/seed";
import { seedUuid } from "@/lib/data/seed-ids";

loadEnvConfig(process.cwd());

const BUCKET = "salon-media";
const MEDIA_DIRECTORY = path.join(process.cwd(), "public", "media");
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const CONTENT_TYPES: Record<string, string> = {
  ".avif": "image/avif",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".mp4": "video/mp4",
  ".png": "image/png",
  ".webm": "video/webm",
  ".webp": "image/webp",
};
type LocalMediaUrl = `/media/${string}`;

function requireSupabaseConfig() {
  if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be configured in .env.local."
    );
  }
  return createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

function localMediaUrl(value: string): LocalMediaUrl {
  if (!value.startsWith("/media/") || value.includes("..")) {
    throw new Error(`Seed media path must be under /media/: ${value}`);
  }
  return value as LocalMediaUrl;
}

function storageObjectPath(relativePath: string) {
  const normalizedPath = relativePath.split(path.sep).join("/");
  const folder = normalizedPath.startsWith("videos/") ? "reels" : "gallery";
  return `${folder}/${normalizedPath}`;
}

async function listProcessedMedia(directory: string): Promise<string[]> {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((entry) => {
      const entryPath = path.join(directory, entry.name);
      return entry.isDirectory() ? listProcessedMedia(entryPath) : [entryPath];
    })
  );
  return files.flat().filter((file) => Boolean(CONTENT_TYPES[path.extname(file).toLowerCase()]));
}

async function seed() {
  const supabase = requireSupabaseConfig();

  function getPublicUrl(objectPath: string) {
    return supabase.storage.from(BUCKET).getPublicUrl(objectPath).data.publicUrl;
  }

  async function uploadFile(sourcePath: string, objectPath: string) {
    const extension = path.extname(sourcePath).toLowerCase();
    const contentType = CONTENT_TYPES[extension];
    if (!contentType) {
      throw new Error(`Unsupported processed media type: ${extension}`);
    }

    const file = await fs.readFile(sourcePath);
    const { error } = await supabase.storage.from(BUCKET).upload(objectPath, file, {
      cacheControl: "31536000",
      contentType,
      upsert: true,
    });
    if (error) {
      throw new Error(`Upload failed for ${objectPath}: ${error.message}`);
    }
  }

  async function ensurePublicBucket() {
    const { data: buckets, error } = await supabase.storage.listBuckets();
    if (error) throw new Error(`Could not check storage buckets: ${error.message}`);

    const bucket = buckets.find((item) => item.name === BUCKET);
    if (!bucket) {
      const { error: createError } = await supabase.storage.createBucket(BUCKET, {
        public: true,
      });
      if (createError) {
        throw new Error(`Could not create ${BUCKET} bucket: ${createError.message}`);
      }
    } else if (!bucket.public) {
      const { error: updateError } = await supabase.storage.updateBucket(BUCKET, {
        public: true,
      });
      if (updateError) {
        throw new Error(`Could not make ${BUCKET} public: ${updateError.message}`);
      }
    }
  }

  const { error: serviceImageColumnError } = await supabase
    .from("services")
    .select("image_url")
    .limit(0);
  if (serviceImageColumnError) {
    if (serviceImageColumnError.message.includes("image_url")) {
      throw new Error(
        "The services.image_url column is missing. Apply the migration in supabase/schema.sql before seeding."
      );
    }
    throw new Error(
      `Could not verify the services schema: ${serviceImageColumnError.message}`
    );
  }

  await ensurePublicBucket();

  const processedFiles = await listProcessedMedia(MEDIA_DIRECTORY);
  if (processedFiles.length === 0) {
    throw new Error("No processed media found under public/media.");
  }

  const mediaUrls = new Map<string, string>();
  for (const file of processedFiles) {
    const relativePath = path.relative(MEDIA_DIRECTORY, file).split(path.sep).join("/");
    const objectPath = storageObjectPath(relativePath);
    await uploadFile(file, objectPath);
    mediaUrls.set(`/media/${relativePath}`, getPublicUrl(objectPath));
  }
  console.log(`Uploaded ${processedFiles.length} optimized media files to ${BUCKET}.`);

  async function copyToFolder(localUrl: string | null | undefined, folder: string) {
    if (!localUrl) return null;
    const sourceUrl = localMediaUrl(localUrl);
    const sourcePath = path.join(
      process.cwd(),
      "public",
      ...sourceUrl.slice(1).split("/")
    );
    const targetPath = `${folder}/${path.basename(sourcePath)}`;
    await uploadFile(sourcePath, targetPath);
    return getPublicUrl(targetPath);
  }

  const { data: existingCategories, error: existingCategoriesError } =
    await supabase.from("categories").select("id, slug");
  if (existingCategoriesError) {
    throw new Error(
      `Could not read existing categories: ${existingCategoriesError.message}`
    );
  }
  const categoryIds = new Map(
    SEED_CATEGORIES.map((category) => [
      category.id,
      existingCategories.find((row) => row.slug === category.slug)?.id ??
        seedUuid("categories", category.id),
    ])
  );
  const categories = await Promise.all(
    SEED_CATEGORIES.map(async (category) => ({
      id: categoryIds.get(category.id),
      name: category.name,
      slug: category.slug,
      description: category.description,
      image_url: await copyToFolder(category.imageUrl, "gallery/photos"),
      accent: category.accent,
      sort_order: category.sortOrder,
      is_active: category.isActive,
    }))
  );
  const { data: savedCategories, error: categoriesError } = await supabase
    .from("categories")
    .upsert(categories, { onConflict: "slug" })
    .select("id, slug");
  if (categoriesError) {
    throw new Error(`Could not seed categories: ${categoriesError.message}`);
  }
  for (const category of SEED_CATEGORIES) {
    const savedCategory = savedCategories.find(
      (row) => row.slug === category.slug
    );
    if (!savedCategory) {
      throw new Error(`Could not resolve the saved category "${category.slug}".`);
    }
    categoryIds.set(category.id, savedCategory.id);
  }
  console.log(`Upserted ${categories.length} categories.`);

  const services = await Promise.all(
    SEED_SERVICES.map(async (service) => {
      return {
        id: seedUuid("services", service.id),
        category_id: categoryIds.get(service.categoryId),
        name: service.name,
        description: service.description,
        price: service.price,
        duration: service.duration,
        is_popular: service.isPopular,
        is_active: service.isActive,
        sort_order: service.sortOrder,
        image_url: await copyToFolder(service.imageUrl, "services"),
      };
    })
  );
  const offers = await Promise.all(
    SEED_OFFERS.map(async (offer) => ({
      id: seedUuid("offers", offer.id),
      title: offer.title,
      subtitle: offer.subtitle,
      description: offer.description,
      price: offer.price,
      validity: offer.validity,
      image_url: await copyToFolder(offer.imageUrl, "offers"),
      badge: offer.badge,
      is_active: offer.isActive,
      sort_order: offer.sortOrder,
    }))
  );
  const stylists = await Promise.all(
    SEED_STYLISTS.map(async (stylist) => ({
      id: seedUuid("stylists", stylist.id),
      name: stylist.name,
      role: stylist.role,
      bio: stylist.bio,
      specialties: stylist.specialties,
      photo_url: await copyToFolder(stylist.photoUrl, "stylists"),
      is_active: stylist.isActive,
      sort_order: stylist.sortOrder,
    }))
  );
  const galleryItems = await Promise.all(
    SEED_GALLERY.map(async (item) => ({
      id: seedUuid("gallery_items", item.id),
      media_type: item.mediaType,
      url: mediaUrls.get(localMediaUrl(item.url)),
      webm_url: item.webmUrl
        ? mediaUrls.get(localMediaUrl(item.webmUrl))
        : null,
      poster_url: item.posterUrl
        ? mediaUrls.get(localMediaUrl(item.posterUrl))
        : null,
      blur_data_url: item.blurDataUrl ?? null,
      caption: item.caption,
      category: item.category,
      object_position: item.objectPosition,
      sort_order: item.sortOrder,
      is_active: item.isActive,
    }))
  );
  const sourceReviews =
    SEED_REVIEWS.length > 0 ? SEED_REVIEWS : SAMPLE_REVIEW_PLACEHOLDERS;
  const reviews = sourceReviews.map((review) => ({
    id: seedUuid("reviews", review.id),
    author_name: review.authorName,
    rating: review.rating,
    text: review.text,
    source: review.source,
    is_sample: review.isSample,
    is_visible: review.isVisible,
    created_at: review.createdAt,
  }));
  const settings = {
    id: 1,
    business_name: SEED_SETTINGS.businessName,
    tagline: SEED_SETTINGS.tagline,
    announcement_text: SEED_SETTINGS.announcementText,
    phone: SEED_SETTINGS.phone,
    whatsapp: SEED_SETTINGS.whatsapp,
    address: SEED_SETTINGS.address,
    landmark: SEED_SETTINGS.landmark,
    timings: SEED_SETTINGS.timings,
    hero_headline: SEED_SETTINGS.heroHeadline,
    hero_subheadline: SEED_SETTINGS.heroSubheadline,
    instagram_url: SEED_SETTINGS.instagramUrl,
    youtube_url: SEED_SETTINGS.youtubeUrl,
    justdial_url: SEED_SETTINGS.justdialUrl,
    google_maps_url: SEED_SETTINGS.googleMapsUrl,
    google_review_url: SEED_SETTINGS.googleReviewUrl,
  };

  async function upsertRows(
    table: string,
    rows: Array<Record<string, unknown>>,
    label: string
  ) {
    if (rows.length === 0) {
      console.log(`No ${label} rows in the source seed; leaving the table unchanged.`);
      return;
    }
    const { error } = await supabase.from(table).upsert(rows, { onConflict: "id" });
    if (error) throw new Error(`Could not seed ${label}: ${error.message}`);
    console.log(`Upserted ${rows.length} ${label}.`);
  }

  await upsertRows("services", services, "services");
  await upsertRows("offers", offers, "offers");
  await upsertRows("stylists", stylists, "stylists");
  await upsertRows("gallery_items", galleryItems, "gallery items");
  await upsertRows("reviews", reviews, "reviews");

  const { error: settingsError } = await supabase
    .from("settings")
    .upsert(settings, { onConflict: "id" });
  if (settingsError) {
    throw new Error(`Could not seed studio settings: ${settingsError.message}`);
  }
  console.log("Upserted studio settings.");
}

if (process.argv.includes("--help") || process.argv.includes("-h")) {
  console.log("Usage: npm run seed -- [--help]\nUpserts the local seed data and processed media into Supabase.");
} else {
  seed().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : "Unexpected seeding error.";
    console.error(`Supabase seed failed: ${message}`);
    process.exitCode = 1;
  });
}
