import { z } from "zod";

export const appointmentCreateSchema = z.object({
  serviceId: z.string().min(1, "Please select a service"),
  stylistId: z.string().optional().nullable(),
  preferredDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Please pick a valid date"),
  preferredTime: z.string().min(1, "Please select a preferred time slot"),
  customerName: z
    .string()
    .trim()
    .min(2, "Please enter your full name")
    .max(80, "Name is too long"),
  customerPhone: z
    .string()
    .trim()
    .transform((val) => val.replace(/[^\d+]/g, ""))
    .refine(
      (val) => /^(\+?91)?[6-9]\d{9}$/.test(val) || /^\d{10,13}$/.test(val),
      "Please enter a valid 10-digit mobile number"
    ),
  notes: z.string().trim().max(400, "Notes must be under 400 characters").optional().default(""),
  // Honeypot field — must stay empty for real users
  website: z.string().max(0).optional().default(""),
});

export const appointmentStatusSchema = z.object({
  status: z.enum(["pending", "confirmed", "completed", "cancelled"]),
});

export const serviceSchema = z.object({
  categoryId: z.string().min(1, "Category is required"),
  name: z.string().trim().min(2, "Service name is required").max(100),
  description: z.string().trim().max(400).default(""),
  imageUrl: z.string().trim().nullable().optional(),
  price: z.number().nonnegative().nullable(),
  duration: z.string().trim().max(40).default(""),
  isPopular: z.boolean().default(false),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
});

export const offerSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(120),
  subtitle: z.string().trim().max(160).default(""),
  description: z.string().trim().max(600).default(""),
  price: z.number().nonnegative().nullable(),
  validity: z.string().trim().max(80).default(""),
  imageUrl: z.string().trim().nullable().optional(),
  badge: z.string().trim().max(40).default(""),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
});

export const stylistSchema = z.object({
  name: z.string().trim().min(2, "Stylist name is required").max(80),
  role: z.string().trim().min(2, "Role is required").max(80),
  bio: z.string().trim().max(500).default(""),
  specialties: z.array(z.string().trim()).default([]),
  photoUrl: z.string().trim().nullable().optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
});

export const galleryItemSchema = z.object({
  mediaType: z.enum(["photo", "video"]),
  url: z.string().trim().min(1, "Media URL is required"),
  webmUrl: z.string().trim().nullable().optional(),
  posterUrl: z.string().trim().nullable().optional(),
  blurDataUrl: z.string().trim().nullable().optional(),
  caption: z.string().trim().max(180).default(""),
  category: z.string().trim().min(1).max(60).default("Bridal"),
  objectPosition: z.string().trim().max(40).default("center 20%"),
  sortOrder: z.number().int().default(0),
  isActive: z.boolean().default(true),
});

export const reviewSchema = z.object({
  authorName: z.string().trim().min(2, "Customer name is required").max(80),
  rating: z.number().int().min(1).max(5),
  text: z.string().trim().min(5, "Review text is required").max(600),
  source: z.string().trim().max(40).default("Google"),
  isSample: z.boolean().default(false),
  isVisible: z.boolean().default(true),
});

export const settingsSchema = z.object({
  businessName: z.string().trim().min(2).max(120),
  tagline: z.string().trim().max(180),
  announcementText: z.string().trim().max(220),
  phone: z.string().trim().min(8).max(20),
  whatsapp: z.string().trim().min(8).max(20),
  address: z.string().trim().min(5).max(300),
  landmark: z.string().trim().max(120),
  timings: z.string().trim().max(120),
  heroHeadline: z.string().trim().min(4).max(160),
  heroSubheadline: z.string().trim().max(260),
  instagramUrl: z.string().trim().url().or(z.literal("")),
  youtubeUrl: z.string().trim().url().or(z.literal("")),
  justdialUrl: z.string().trim().url().or(z.literal("")),
  googleMapsUrl: z.string().trim().url().or(z.literal("")),
  googleReviewUrl: z.string().trim().url().or(z.literal("")),
});
