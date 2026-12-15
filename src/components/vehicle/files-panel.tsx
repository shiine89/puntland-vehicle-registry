import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { FileText, ImageIcon, Loader2, Trash2, Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { friendlyDbError } from "@/lib/db-errors";
import { documentTypes, imageTypes } from "@/lib/vehicle-options";
import { inputClass } from "@/components/form-field";

const BUCKET = "vehicle-files";
const MAX_BYTES = 10 * 1024 * 1024; // the bucket enforces the same limit
const IMAGE_MIME = ["image/jpeg", "image/png", "image/webp"];
const SIGNED_URL_SECONDS = 60 * 60;

type StoredFile = {
  id: string;
  kind: "image" | "document";
  label: string;
  path: string;
  uploaded_at: string;
  url: string | null;
};

export function FilesPanel({ vehicleId, canEdit }: { vehicleId: string; canEdit: boolean }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [type, setType] = useState<string>(imageTypes[0]);
  const [uploading, setUploading] = useState(false);
  const isImageType = (imageTypes as readonly string[]).includes(type);

  const { data: files, isLoading, error, refetch } = useQuery({
    queryKey: ["vehicle-files", vehicleId],
    queryFn: async (): Promise<StoredFile[]> => {
      const [imgs, docs] = await Promise.all([
        supabase.from("vehicle_images").select("id, image_type, file_url, uploaded_at").eq("vehicle_id", vehicleId).eq("active", true),
        supabase.from("vehicle_documents").select("id, document_type, file_url, uploaded_at").eq("vehicle_id", vehicleId).eq("active", true),
      ]);
      if (imgs.error) throw imgs.error;
      if (docs.error) throw docs.error;
      const rows: Omit<StoredFile, "url">[] = [
        ...(imgs.data ?? []).map((r) => ({ id: r.id, kind: "image" as const, label: r.image_type, path: r.file_url, uploaded_at: r.uploaded_at })),
        ...(docs.data ?? []).map((r) => ({ id: r.id, kind: "document" as const, label: r.document_type, path: r.file_url, uploaded_at: r.uploaded_at })),
      ].sort((a, b) => (a.uploaded_at < b.uploaded_at ? 1 : -1));
      if (rows.length === 0) return [];
      // The bucket is private: links are short-lived and only work for staff.
      const { data: signed, error: signErr } = await supabase.storage.from(BUCKET).createSignedUrls(rows.map((r) => r.path), SIGNED_URL_SECONDS);
      if (signErr) throw signErr;
      const urlByPath = new Map((signed ?? []).map((s) => [s.path, s.signedUrl]));
      return rows.map((r) => ({ ...r, url: urlByPath.get(r.path) ?? null }));
    },
  });

  async function upload(file: File) {
    const isImage = IMAGE_MIME.includes(file.type);
    const isPdf = file.type === "application/pdf";
    if (!isImage && !isPdf) return toast.error("Only JPG, PNG, WebP or PDF files are allowed.");
    if (file.size > MAX_BYTES) return toast.error("File is larger than 10 MB.");
    if (isImageType && !isImage) return toast.error(`"${type}" must be a photo (JPG, PNG or WebP).`);

    setUploading(true);
    try {
      const ext = isPdf ? "pdf" : file.type.split("/")[1];
      const path = `${vehicleId}/${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: false });
      if (upErr) throw upErr;
      const { error: rowErr } = isImageType
        ? await supabase.from("vehicle_images").insert({ vehicle_id: vehicleId, image_type: type, file_url: path })
        : await supabase.from("vehicle_documents").insert({ vehicle_id: vehicleId, document_type: type, file_url: path });
      if (rowErr) throw rowErr;
      toast.success(`${type} uploaded`);
      refetch();
    } catch (e) {
      toast.error(friendlyDbError(e, "Upload failed"));
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function remove(f: StoredFile) {
    if (!confirm(`Remove ${f.label}? It will be hidden but kept for the audit trail.`)) return;
    const table = f.kind === "image" ? "vehicle_images" : "vehicle_documents";
    const { error } = await supabase.from(table).update({ active: false }).eq("id", f.id);
    if (error) return toast.error(friendlyDbError(error, "Could not remove file"));
    toast.success("Removed");
    refetch();
  }

  const images = (files ?? []).filter((f) => f.kind === "image");
  const docs = (files ?? []).filter((f) => f.kind === "document");

  return (
    <div className="space-y-4">
      {isLoading && <div className="grid grid-cols-3 gap-2">{[0, 1, 2].map((i) => <div key={i} className="aspect-square animate-pulse rounded-md bg-muted"/>)}</div>}
      {error && <p className="text-sm text-destructive">Files could not be loaded.</p>}

      {images.length > 0 && (
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {images.map((f) => (
            <li key={f.id} className="group relative overflow-hidden rounded-md border border-border bg-muted">
              <a href={f.url ?? undefined} target="_blank" rel="noreferrer" className="block aspect-square">
                {f.url ? <img src={f.url} alt={f.label} loading="lazy" className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none"/> : <ImageIcon className="m-auto h-6 w-6 text-muted-foreground"/>}
              </a>
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/60 px-2 py-1 text-[11px] text-white">
                <span className="truncate">{f.label}</span>
                {canEdit && (
                  <button onClick={() => remove(f)} aria-label={`Remove ${f.label}`} className="rounded p-1 hover:bg-white/20">
                    <Trash2 className="h-3.5 w-3.5"/>
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {docs.length > 0 && (
        <ul className="space-y-1.5">
          {docs.map((f) => (
            <li key={f.id} className="flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm">
              <FileText className="h-4 w-4 shrink-0 text-primary"/>
              <a href={f.url ?? undefined} target="_blank" rel="noreferrer" className="min-w-0 flex-1 truncate hover:underline">{f.label}</a>
              <span className="font-mono text-[11px] text-muted-foreground">{f.uploaded_at.slice(0, 10)}</span>
              {canEdit && (
                <button onClick={() => remove(f)} aria-label={`Remove ${f.label}`} className="rounded p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
                  <Trash2 className="h-3.5 w-3.5"/>
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {!isLoading && !error && (files ?? []).length === 0 && (
        <p className="text-sm text-muted-foreground">No photos or documents yet.</p>
      )}

      {canEdit && (
        <div className="flex flex-col gap-2 sm:flex-row">
          <select value={type} onChange={(e) => setType(e.target.value)} aria-label="File type" className={`${inputClass} sm:w-48`}>
            <optgroup label="Photos">{imageTypes.map((t) => <option key={t}>{t}</option>)}</optgroup>
            <optgroup label="Documents">{documentTypes.map((t) => <option key={t}>{t}</option>)}</optgroup>
          </select>
          <input ref={inputRef} type="file" className="hidden"
            accept={isImageType ? IMAGE_MIME.join(",") : [...IMAGE_MIME, "application/pdf"].join(",")}
            onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); }}/>
          <button onClick={() => inputRef.current?.click()} disabled={uploading}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50">
            {uploading ? <Loader2 className="h-4 w-4 animate-spin"/> : <Upload className="h-4 w-4"/>} Upload
          </button>
        </div>
      )}
    </div>
  );
}
