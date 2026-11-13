import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Copy, Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { admin } from "@/lib/admin-api";
import { handleAuthError, useAdmin } from "@/components/admin/AdminAuth";

export const Route = createFileRoute("/admin/media")({ component: MediaPage });

function MediaPage() {
  const { user } = useAdmin();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState(false);
  const list = useQuery({ queryKey: ["admin", "media", page], queryFn: () => admin.media(page) });
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin", "media"] });

  const upload = async (files: FileList) => {
    setBusy(true);
    for (const f of Array.from(files)) {
      if (f.size > 8 * 1024 * 1024) { toast.error(`${f.name} is over 8 MB`); continue; }
      try { await admin.upload(f); } catch (e) { handleAuthError(e); toast.error(`${f.name}: ${e instanceof Error ? e.message : "failed"}`); }
    }
    setBusy(false);
    refresh();
  };

  return (
    <div className="max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Images</h1>
        <label className="flex cursor-pointer items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
          {busy ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />} Upload
          <input type="file" multiple hidden accept="image/jpeg,image/png,image/webp,image/avif,image/gif,image/heic" onChange={(e) => { if (e.target.files?.length) void upload(e.target.files); e.target.value = ""; }} />
        </label>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">Images are converted to WebP and resized automatically.</p>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {list.data?.map((m) => (
          <figure key={m.id} className="overflow-hidden rounded-xl border border-border bg-card">
            <img src={m.variants[0]?.url ?? m.url} alt={m.alt} loading="lazy" className="aspect-video w-full object-cover" />
            <figcaption className="space-y-2 p-3">
              <input defaultValue={m.alt} maxLength={250} placeholder="Alt text" className="admin-input text-xs"
                onBlur={async (e) => { if (e.target.value !== m.alt) { try { await admin.updateMediaAlt(m.id, e.target.value); toast.success("Alt text saved"); } catch (err) { handleAuthError(err); toast.error("Couldn't save"); } } }} />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{m.width}×{m.height}</span>
                <span className="flex gap-2">
                  <button aria-label="Copy URL" onClick={() => { void navigator.clipboard.writeText(m.url); toast.success("URL copied"); }}><Copy className="size-3.5" /></button>
                  {user.role === "admin" && <button aria-label="Delete" className="text-destructive" onClick={async () => { if (window.confirm("Delete this image?")) { try { await admin.deleteMedia(m.id); refresh(); } catch (err) { handleAuthError(err); toast.error("Delete failed"); } } }}><Trash2 className="size-3.5" /></button>}
                </span>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
      {list.data && !list.data.length && <p className="mt-8 text-center text-sm text-muted-foreground">No images on this page.</p>}
      <div className="mt-6 flex justify-center gap-3 text-sm">
        <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-full border border-border px-4 py-1.5 disabled:opacity-40">Previous</button>
        <button disabled={(list.data?.length ?? 0) < 40} onClick={() => setPage(page + 1)} className="rounded-full border border-border px-4 py-1.5 disabled:opacity-40">Next</button>
      </div>
    </div>
  );
}
