import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseStoragePattern = supabaseUrl
  ? new URL(supabaseUrl)
  : null;

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
        pathname: "/storage/v1/object/public/salon-media/**",
      },
      ...(supabaseStoragePattern
        ? [
            {
              protocol: supabaseStoragePattern.protocol === "http:" ? "http" as const : "https" as const,
              hostname: supabaseStoragePattern.hostname,
              ...(supabaseStoragePattern.port ? { port: supabaseStoragePattern.port } : {}),
              pathname: "/storage/v1/object/public/salon-media/**",
            },
          ]
        : []),
    ],
  },
};

export default nextConfig;
