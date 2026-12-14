"use client";

import { useState } from "react";
import { Upload } from "lucide-react";

const PRESET_PHOTOS = [
  "/media/photos/bridal-saree-2.webp",
  "/media/photos/bridal-saree-1.webp",
  "/media/photos/bridal-gown-1.webp",
  "/media/photos/bridal-gown-2.webp",
  "/media/photos/saree-half-saree.webp",
  "/media/photos/hair-curls.webp",
  "/media/photos/haircut-neon-wall.webp",
];

export function ImageUploadField({
  label,
  value,
  onChange,
  accept = "image/*",
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  accept?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  async function uploadFile(file?: File) {
    if (!file) return;
    setErr(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) {
        setErr(json.error || "Upload failed");
      } else if (json.url) {
        onChange(json.url);
      }
    } catch {
      setErr("Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    await uploadFile(e.target.files?.[0]);
    e.target.value = "";
  }

  return (
    <div className="space-y-2">
      <label className="block text-xs uppercase tracking-wider text-[#6C6164]">
        {label}
      </label>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void uploadFile(e.dataTransfer.files[0]);
        }}
        className={`rounded-2xl border border-dashed p-4 transition-colors ${dragging ? "border-[#C89B3C] bg-[#C89B3C]/10" : "border-[#D8CEBC] bg-[#FAF7F2]"}`}
      >
        <div className="flex flex-wrap gap-2 items-center">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/media/photos/..."
          className="flex-1 min-w-[180px] rounded-xl border border-[#EAE2D3] bg-white px-3 py-2 text-sm"
        />
        <label className="inline-flex items-center gap-1.5 rounded-lg bg-[#0E0B0C] text-[#FAF6F0] px-3 py-2 text-xs uppercase tracking-wider cursor-pointer hover:bg-[#241D20]">
          <Upload className="w-3.5 h-3.5 text-[#C9A24B]" aria-hidden="true" />
          <span>{uploading ? "Uploading..." : "Upload"}</span>
          <input
            type="file"
            accept={accept}
            onChange={handleFile}
            className="sr-only"
            disabled={uploading}
          />
        </label>
        </div>
        <p className="mt-3 text-center text-xs text-[#6C6164]">
          {dragging ? "Drop your file to upload" : "Drag and drop an image or video here, or browse to choose a file."}
        </p>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {PRESET_PHOTOS.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => onChange(preset)}
            className="text-[11px] rounded-full border border-[#C9A24B]/30 px-2.5 py-0.5 text-[#6C6164] hover:border-[#C9A24B] hover:text-[#1B1618] cursor-pointer"
          >
            {preset.split("/").pop()?.replace(".webp", "")}
          </button>
        ))}
      </div>
      {err && <p className="text-xs text-red-600">{err}</p>}
    </div>
  );
}
