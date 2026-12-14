import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { dataStore } from "@/lib/data";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import type { SalonStoreSnapshot } from "@/lib/types";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const EMPTY_ADMIN_SNAPSHOT: SalonStoreSnapshot = {
  categories: [],
  services: [],
  offers: [],
  stylists: [],
  galleryItems: [],
  reviews: [],
  appointments: [],
  settings: {
    businessName: "",
    tagline: "",
    announcementText: "",
    phone: "",
    whatsapp: "",
    address: "",
    landmark: "",
    timings: "",
    heroHeadline: "",
    heroSubheadline: "",
    instagramUrl: "",
    youtubeUrl: "",
    justdialUrl: "",
    googleMapsUrl: "",
    googleReviewUrl: "",
  },
};

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    redirect("/admin/login");
  }

  let snapshot = EMPTY_ADMIN_SNAPSHOT;
  let initialError: string | null = null;
  try {
    snapshot = await dataStore.getAdminSnapshot();
  } catch (error) {
    initialError =
      error instanceof Error ? error.message : "Could not load admin data.";
    console.error("Could not load admin snapshot:", error);
  }

  return (
    <AdminDashboard
      initialSnapshot={snapshot}
      initialError={initialError}
      mode={session.mode}
      adminEmail={session.email || "Admin"}
    />
  );
}
