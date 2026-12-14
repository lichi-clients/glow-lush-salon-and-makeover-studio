import { isSupabaseConfigured } from "@/lib/utils";
import {
  demoCreateAppointment,
  demoDeleteGalleryItem,
  demoDeleteOffer,
  demoDeleteReview,
  demoDeleteService,
  demoDeleteStylist,
  demoGetAdminSnapshot,
  demoGetPublicSnapshot,
  demoUpdateAppointmentStatus,
  demoUpdateSettings,
  demoUpsertGalleryItem,
  demoUpsertOffer,
  demoUpsertReview,
  demoUpsertService,
  demoUpsertStylist,
} from "./demo-store";
import {
  supabaseCreateAppointment,
  supabaseDeleteGalleryItem,
  supabaseDeleteOffer,
  supabaseDeleteReview,
  supabaseDeleteService,
  supabaseDeleteStylist,
  supabaseGetAdminSnapshot,
  supabaseGetPublicSnapshot,
  supabaseUpdateAppointmentStatus,
  supabaseUpdateSettings,
  supabaseUpsertGalleryItem,
  supabaseUpsertOffer,
  supabaseUpsertReview,
  supabaseUpsertService,
  supabaseUpsertStylist,
} from "./supabase-store";

export const dataStore = {
  isDemoMode: () => !isSupabaseConfigured(),
  getPublicSnapshot: () =>
    isSupabaseConfigured() ? supabaseGetPublicSnapshot() : demoGetPublicSnapshot(),
  getAdminSnapshot: () =>
    isSupabaseConfigured() ? supabaseGetAdminSnapshot() : demoGetAdminSnapshot(),
  createAppointment: (
    input: Parameters<typeof demoCreateAppointment>[0]
  ) =>
    isSupabaseConfigured()
      ? supabaseCreateAppointment(input)
      : demoCreateAppointment(input),
  updateAppointmentStatus: (
    ...args: Parameters<typeof demoUpdateAppointmentStatus>
  ) =>
    isSupabaseConfigured()
      ? supabaseUpdateAppointmentStatus(...args)
      : demoUpdateAppointmentStatus(...args),
  upsertService: (...args: Parameters<typeof demoUpsertService>) =>
    isSupabaseConfigured() ? supabaseUpsertService(...args) : demoUpsertService(...args),
  deleteService: (...args: Parameters<typeof demoDeleteService>) =>
    isSupabaseConfigured() ? supabaseDeleteService(...args) : demoDeleteService(...args),
  upsertOffer: (...args: Parameters<typeof demoUpsertOffer>) =>
    isSupabaseConfigured() ? supabaseUpsertOffer(...args) : demoUpsertOffer(...args),
  deleteOffer: (...args: Parameters<typeof demoDeleteOffer>) =>
    isSupabaseConfigured() ? supabaseDeleteOffer(...args) : demoDeleteOffer(...args),
  upsertStylist: (...args: Parameters<typeof demoUpsertStylist>) =>
    isSupabaseConfigured() ? supabaseUpsertStylist(...args) : demoUpsertStylist(...args),
  deleteStylist: (...args: Parameters<typeof demoDeleteStylist>) =>
    isSupabaseConfigured() ? supabaseDeleteStylist(...args) : demoDeleteStylist(...args),
  upsertGalleryItem: (...args: Parameters<typeof demoUpsertGalleryItem>) =>
    isSupabaseConfigured()
      ? supabaseUpsertGalleryItem(...args)
      : demoUpsertGalleryItem(...args),
  deleteGalleryItem: (...args: Parameters<typeof demoDeleteGalleryItem>) =>
    isSupabaseConfigured()
      ? supabaseDeleteGalleryItem(...args)
      : demoDeleteGalleryItem(...args),
  upsertReview: (...args: Parameters<typeof demoUpsertReview>) =>
    isSupabaseConfigured() ? supabaseUpsertReview(...args) : demoUpsertReview(...args),
  deleteReview: (...args: Parameters<typeof demoDeleteReview>) =>
    isSupabaseConfigured() ? supabaseDeleteReview(...args) : demoDeleteReview(...args),
  updateSettings: (...args: Parameters<typeof demoUpdateSettings>) =>
    isSupabaseConfigured()
      ? supabaseUpdateSettings(...args)
      : demoUpdateSettings(...args),
};
