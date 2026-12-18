"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { apiFetch } from "@/lib/api";
import { ImagePlus, X, Loader2 } from "lucide-react";
import { toast } from "sonner";

// Uploads via Express /api/upload/image (ImgBB key stays on server). value = hosted URL.
export default function ImageUpload({ value, onChange, label = "Upload image" }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/gif", "image/webp"].includes(file.type)) return toast.error("Only JPG, PNG, GIF or WEBP images are allowed.");
    if (file.size > 5 * 1024 * 1024) return toast.error("Image must be under 5 MB.");
    setUploading(true);
    try {
      const form = new FormData();
      form.append("image", file);
      const data = await apiFetch("/api/upload/image", { method: "POST", body: form });
      onChange(data.url);
      toast.success("Image uploaded.");
    } catch (err) {
      toast.error(err.message || "Image upload failed.");
    } finally { setUploading(false); }
  }

  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {value ? (
        <div className="relative h-44 w-full overflow-hidden rounded-xl border border-teal-950/10 dark:border-white/10 sm:max-w-sm">
          <Image src={value} alt="Uploaded" fill unoptimized sizes="(max-width: 640px) 100vw, 384px" className="object-cover" />
          <button type="button" onClick={() => onChange("")} aria-label="Remove image" className="absolute right-2 top-2 flex min-h-11 min-w-11 items-center justify-center rounded-full bg-black/60 p-2 text-white hover:bg-red-600"><X size={16} /></button>
        </div>
      ) : (
        <button type="button" disabled={uploading} onClick={() => inputRef.current?.click()} className="flex min-h-36 w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-teal-950/20 dark:border-white/20 px-4 py-6 text-center text-slate-500 hover:border-[#0B5146] transition sm:max-w-sm">
          {uploading ? <Loader2 className="animate-spin" size={24} /> : <ImagePlus size={24} />}
          <span className="text-sm font-medium">{uploading ? "Uploading…" : "Choose an image (max 5 MB)"}</span>
        </button>
      )}
      {value && (
        <button type="button" onClick={() => inputRef.current?.click()} className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-[#0B5146] dark:text-[#D9A441] hover:underline">Change image</button>
      )}
      <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/gif,image/webp" hidden onChange={handleFile} />
    </div>
  );
}
