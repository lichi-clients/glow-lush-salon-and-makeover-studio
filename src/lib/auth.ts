import crypto from "node:crypto";
import { cookies } from "next/headers";
import { isSupabaseConfigured } from "@/lib/utils";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const DEMO_COOKIE_NAME = "glow_lush_demo_admin";

function getDemoSecret(): string {
  return (
    process.env.DEMO_SESSION_SECRET?.trim() ||
    "glow-lush-demo-fallback-secret-change-in-env"
  );
}

export function createDemoSessionToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({ email, iat: Date.now() })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getDemoSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyDemoSessionToken(token: string | undefined): {
  valid: boolean;
  email?: string;
} {
  if (!token || !token.includes(".")) return { valid: false };
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return { valid: false };

  const expected = crypto
    .createHmac("sha256", getDemoSecret())
    .update(payload)
    .digest("base64url");

  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return { valid: false };
    }
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return { valid: true, email: parsed.email };
  } catch {
    return { valid: false };
  }
}

export function verifyDemoCredentials(email: string, password: string): boolean {
  const envEmail = process.env.DEMO_ADMIN_EMAIL?.trim();
  const envPassword = process.env.DEMO_ADMIN_PASSWORD?.trim();
  if (!envEmail || !envPassword) return false;
  return (
    email.trim().toLowerCase() === envEmail.toLowerCase() &&
    password === envPassword
  );
}

export async function getAdminSession(): Promise<{
  authenticated: boolean;
  mode: "supabase" | "demo";
  email?: string;
}> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) {
        return { authenticated: false, mode: "supabase" };
      }
      return {
        authenticated: true,
        mode: "supabase",
        email: data.user.email ?? undefined,
      };
    } catch {
      return { authenticated: false, mode: "supabase" };
    }
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(DEMO_COOKIE_NAME)?.value;
  const check = verifyDemoSessionToken(token);
  return {
    authenticated: check.valid,
    mode: "demo",
    email: check.email,
  };
}
