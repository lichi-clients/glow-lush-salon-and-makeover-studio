import type { Metadata } from "next";
import { isSupabaseConfigured } from "@/lib/utils";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  const demoMode = !isSupabaseConfigured();

  return <AdminLoginForm demoMode={demoMode} />;
}
