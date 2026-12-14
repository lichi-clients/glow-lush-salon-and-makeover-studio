import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/utils";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const ALLOWED_TYPES = new Map<string, string>([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/avif", "avif"],
  ["video/mp4", "mp4"],
  ["video/webm", "webm"],
]);

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
    }

    const ext = ALLOWED_TYPES.get(file.type);
    if (!ext) {
      return NextResponse.json(
        { error: "Unsupported file type. Upload JPG, PNG, WebP, AVIF, MP4, or WebM." },
        { status: 400 }
      );
    }

    if (file.size > 6 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File exceeds 6MB limit." },
        { status: 400 }
      );
    }

    const filename = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
    const bytes = Buffer.from(await file.arrayBuffer());

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { error } = await supabase.storage
        .from("salon-media")
        .upload(filename, bytes, { contentType: file.type, upsert: false });

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      const { data } = supabase.storage.from("salon-media").getPublicUrl(filename);
      return NextResponse.json({ url: data.publicUrl });
    }

    // Demo Mode: save under public/uploads so Next.js serves it immediately
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadDir, { recursive: true });
    await fs.writeFile(path.join(uploadDir, filename), bytes);
    return NextResponse.json({ url: `/uploads/${filename}` });
  } catch (err) {
    console.error("Upload failed:", err);
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}
