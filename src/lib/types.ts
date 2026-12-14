export type AccentTone = "gold" | "blush" | "teal" | "yellow";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string | null;
  accent: AccentTone;
  sortOrder: number;
  isActive: boolean;
}

export interface Service {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  imageUrl?: string | null;
  price: number | null; // null renders "Ask for price"
  duration: string;
  isPopular: boolean;
  isActive: boolean;
  sortOrder: number;
}

export interface Offer {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  price: number | null;
  validity: string;
  imageUrl: string | null;
  badge: string;
  isActive: boolean;
  sortOrder: number;
}

export interface Stylist {
  id: string;
  name: string;
  role: string;
  bio: string;
  specialties: string[];
  photoUrl: string | null;
  isActive: boolean;
  sortOrder: number;
}

export interface GalleryItem {
  id: string;
  mediaType: "photo" | "video";
  url: string;
  webmUrl?: string | null;
  posterUrl?: string | null;
  blurDataUrl?: string | null;
  caption: string;
  category: string;
  objectPosition: string;
  sortOrder: number;
  isActive: boolean;
}

export interface Review {
  id: string;
  authorName: string;
  rating: number;
  text: string;
  source: string;
  isSample: boolean;
  isVisible: boolean;
  createdAt: string;
}

export type AppointmentStatus = "pending" | "confirmed" | "completed" | "cancelled";

export interface Appointment {
  id: string;
  referenceCode: string;
  serviceId: string;
  serviceName: string;
  stylistId: string | null;
  stylistName: string;
  preferredDate: string; // YYYY-MM-DD
  preferredTime: string;
  customerName: string;
  customerPhone: string;
  notes: string;
  status: AppointmentStatus;
  createdAt: string;
}

export interface SiteSettings {
  businessName: string;
  tagline: string;
  announcementText: string;
  phone: string;
  whatsapp: string;
  address: string;
  landmark: string;
  timings: string;
  heroHeadline: string;
  heroSubheadline: string;
  instagramUrl: string;
  youtubeUrl: string;
  justdialUrl: string;
  googleMapsUrl: string;
  googleReviewUrl: string;
}

export interface SalonStoreSnapshot {
  categories: Category[];
  services: Service[];
  offers: Offer[];
  stylists: Stylist[];
  galleryItems: GalleryItem[];
  reviews: Review[];
  appointments: Appointment[];
  settings: SiteSettings;
}
