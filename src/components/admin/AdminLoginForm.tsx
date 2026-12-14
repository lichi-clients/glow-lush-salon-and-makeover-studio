"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Lock, ArrowLeft } from "lucide-react";

export function AdminLoginForm({ demoMode }: { demoMode: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Invalid credentials.");
      } else {
        router.push("/admin");
        router.refresh();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0E0B0C] text-[#FAF6F0] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="relative h-14 w-44">
            <Image
              src="/media/photos/logo-transparent.png"
              alt="Glow Lush Salon & Makeover Studio"
              fill
              sizes="176px"
              className="object-contain"
            />
          </div>
          {demoMode && (
            <span className="inline-flex items-center rounded-full bg-[#C9A24B]/20 border border-[#C9A24B]/50 px-3 py-1 text-[11px] uppercase tracking-widest text-[#E5C983]">
              Demo Mode Active
            </span>
          )}
          <h1 className="font-display text-3xl text-[#FAF6F0]">
            Studio Admin Portal
          </h1>
          <p className="text-sm text-[#FAF6F0]/70">
            {demoMode
              ? "Sign in with your Demo Admin credentials configured in .env.local."
              : "Sign in with your Supabase Admin email and password."}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl bg-[#181315] border border-[#C9A24B]/30 p-7 space-y-5 shadow-2xl"
        >
          {error && (
            <div
              role="alert"
              className="rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 px-4 py-3 text-sm"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs uppercase tracking-wider text-[#FAF6F0]/80 mb-2"
            >
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@glowlush.demo"
              className="w-full rounded-xl bg-[#0E0B0C] border border-[#C9A24B]/30 px-4 py-3 text-sm text-[#FAF6F0] focus:border-[#E5C983] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs uppercase tracking-wider text-[#FAF6F0]/80 mb-2"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl bg-[#0E0B0C] border border-[#C9A24B]/30 px-4 py-3 text-sm text-[#FAF6F0] focus:border-[#E5C983] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#C9A24B] hover:bg-[#E5C983] disabled:opacity-60 text-[#0E0B0C] font-semibold text-xs uppercase tracking-widest py-3.5 transition-colors cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{loading ? "Signing in..." : "Sign In to Admin"}</span>
          </button>
        </form>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#FAF6F0]/70 hover:text-[#E5C983]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Public Website</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
