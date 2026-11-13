import { useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { admin, type AdminPost, type PostInput } from "@/lib/admin-api";
import { ApiError, type Media } from "@/lib/api";
import { RichEditor } from "./RichEditor";
import { handleAuthError } from "./AdminAuth";

const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_-]+/g, "-").slice(0, 200);
const textLen = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().length;

export function PostForm({ post }: { post?: AdminPost }) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const cats = useQuery({ queryKey: ["admin", "categories"], queryFn: admin.categories });
  const [f, setF] = useState<PostInput>({
    title: post?.title ?? "",
    slug: post?.slug ?? "",
    excerpt: post?.excerpt ?? "",
    contentHtml: post?.contentHtml ?? "",
    coverMediaId: post?.coverMediaId ?? null,
    categoryId: post?.categoryId ?? null,
    tags: post?.tags?.map((t) => t.name) ?? [],
    status: post?.status ?? "draft",
    featured: post?.featured ?? false,
    metaTitle: post?.metaTitle ?? "",
    metaDescription: post?.metaDescription ?? "",
    canonicalUrl: post?.canonicalUrl ?? "",
    focusKeyword: post?.focusKeyword ?? "",
    publishedAt: post?.publishedAt ?? null,
  });
  const [cover, setCover] = useState<Media | null>(post?.cover ?? null);
  const [tagText, setTagText] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const set = <K extends keyof PostInput>(k: K, v: PostInput[K]) => setF((p) => ({ ...p, [k]: v }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (f.title.trim().length < 5 || f.title.length > 200) e["title"] = "Title must be 5–200 characters.";
    if (f.slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(f.slug)) e["slug"] = "Use lowercase letters, numbers and dashes only.";
    if (f.excerpt.trim().length < 20 || f.excerpt.length > 320) e["excerpt"] = "Summary must be 20–320 characters.";
    if (textLen(f.contentHtml) < 50) e["contentHtml"] = "Write at least a few sentences (50+ characters).";
    if (f.metaTitle.length > 70) e["metaTitle"] = "Keep the SEO title under 70 characters.";
    if (f.metaDescription.length > 170) e["metaDescription"] = "Keep the SEO description under 170 characters.";
    if (f.canonicalUrl && !/^https:\/\/\S+$/.test(f.canonicalUrl)) e["canonicalUrl"] = "Must be a full https:// address.";
    if (f.tags.length > 10) e["tags"] = "Up to 10 tags.";
    setErrors(e);
    return !Object.keys(e).length;
  };

  const save = async (ev: FormEvent, status?: "draft" | "published") => {
    ev.preventDefault();
    const body = { ...f, status: status ?? f.status, title: f.title.trim(), excerpt: f.excerpt.trim() };
    if (!validate()) { toast.error("Please fix the highlighted fields."); return; }
    setBusy(true);
    try {
      const r = post ? await admin.updatePost(post.id, body) : await admin.createPost(body);
      toast.success(body.status === "published" ? "Published!" : "Draft saved");
      qc.invalidateQueries({ queryKey: ["admin"] });
      if (!post) navigate({ to: "/admin/posts/$id", params: { id: String(r.id) } });
      else set("status", body.status);
    } catch (e) {
      handleAuthError(e);
      if (e instanceof ApiError && e.details) setErrors(Object.fromEntries(e.details.map((d) => [d.field, d.message])));
      toast.error(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  };

  const uploadCover = async (file: File) => {
    setUploading(true);
    try {
      const m = await admin.upload(file, f.title.slice(0, 250));
      setCover(m);
      set("coverMediaId", m.id);
    } catch (e) {
      handleAuthError(e);
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const addTag = () => {
    const t = tagText.trim().replace(/,$/, "").slice(0, 50);
    if (t && !f.tags.some((x) => x.toLowerCase() === t.toLowerCase())) set("tags", [...f.tags, t]);
    setTagText("");
  };

  const Err = ({ k }: { k: string }) => (errors[k] ? <p className="mt-1 text-xs text-destructive">{errors[k]}</p> : null);
  const Count = ({ n, max }: { n: number; max: number }) => <span className={`text-xs ${n > max ? "text-destructive" : "text-muted-foreground"}`}>{n}/{max}</span>;

  return (
    <form onSubmit={(e) => save(e)} noValidate className="grid max-w-6xl gap-8 lg:grid-cols-[1fr_320px]">
      <div className="min-w-0 space-y-5">
        <div>
          <input value={f.title} onChange={(e) => { set("title", e.target.value); if (!post && !f.slug) setErrors({}); }} placeholder="Article title" maxLength={200}
            className="w-full border-0 bg-transparent font-display text-3xl font-extrabold outline-none placeholder:text-muted-foreground/50" aria-label="Title" />
          <Err k="title" />
        </div>
        <div>
          <label className="text-sm font-medium" htmlFor="slug">Web address</label>
          <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
            /articles/
            <input id="slug" value={f.slug} onChange={(e) => set("slug", slugify(e.target.value))} placeholder={slugify(f.title) || "auto-from-title"} className="admin-input" />
          </div>
          <Err k="slug" />
        </div>
        <div>
          <div className="flex justify-between"><label className="text-sm font-medium" htmlFor="excerpt">Summary</label><Count n={f.excerpt.length} max={320} /></div>
          <textarea id="excerpt" rows={3} value={f.excerpt} onChange={(e) => set("excerpt", e.target.value)} className="admin-input mt-1" placeholder="Shown on article cards and in search results." />
          <Err k="excerpt" />
        </div>
        <div>
          <RichEditor value={f.contentHtml} onChange={(h) => set("contentHtml", h)} />
          <Err k="contentHtml" />
        </div>
      </div>

      <aside className="space-y-5">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm">Status: <strong className="capitalize">{f.status}</strong></p>
          <div className="mt-3 flex gap-2">
            <button type="button" disabled={busy} onClick={(e) => save(e, "draft")} className="flex-1 rounded-full border border-border py-2 text-sm font-semibold hover:bg-secondary disabled:opacity-50">Save draft</button>
            <button type="button" disabled={busy} onClick={(e) => save(e, "published")} className="flex flex-1 items-center justify-center gap-1 rounded-full bg-primary py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">
              {busy && <Loader2 className="size-4 animate-spin" />}{f.status === "published" ? "Update" : "Publish"}
            </button>
          </div>
          {post?.status === "published" && <a href={`/articles/${post.slug}`} target="_blank" rel="noreferrer" className="mt-3 block text-center text-xs text-signal hover:underline">View live article ↗</a>}
          <label className="mt-4 flex items-center gap-2 text-sm"><input type="checkbox" checked={f.featured} onChange={(e) => set("featured", e.target.checked)} /> Feature on home page</label>
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm font-medium">Cover image</p>
          {cover ? (
            <div className="relative mt-2">
              <img src={cover.variants[0]?.url ?? cover.url} alt={cover.alt} className="aspect-video w-full rounded-lg object-cover" />
              <button type="button" aria-label="Remove cover" onClick={() => { setCover(null); set("coverMediaId", null); }} className="absolute right-2 top-2 rounded-full bg-background/90 p-1"><X className="size-4" /></button>
            </div>
          ) : (
            <label className="mt-2 flex aspect-video cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border text-sm text-muted-foreground hover:border-signal">
              {uploading ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
              {uploading ? "Optimising…" : "Upload (max 8 MB)"}
              <input type="file" hidden accept="image/jpeg,image/png,image/webp,image/avif,image/gif,image/heic" onChange={(e) => { const x = e.target.files?.[0]; e.target.value = ""; if (x) void uploadCover(x); }} />
            </label>
          )}
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <label className="text-sm font-medium" htmlFor="cat">Topic</label>
          <select id="cat" value={f.categoryId ?? ""} onChange={(e) => set("categoryId", e.target.value ? Number(e.target.value) : null)} className="admin-input mt-1">
            <option value="">Uncategorised</option>
            {cats.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <label className="mt-4 block text-sm font-medium" htmlFor="tags">Tags</label>
          <div className="mt-1 flex flex-wrap gap-1">
            {f.tags.map((t) => (
              <span key={t} className="flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs">{t}
                <button type="button" aria-label={`Remove ${t}`} onClick={() => set("tags", f.tags.filter((x) => x !== t))}><X className="size-3" /></button>
              </span>
            ))}
          </div>
          <input id="tags" value={tagText} onChange={(e) => setTagText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addTag(); } }} onBlur={addTag} placeholder="Type and press Enter" className="admin-input mt-2" />
          <Err k="tags" />
        </div>

        <div className="space-y-3 rounded-xl border border-border bg-card p-4">
          <p className="text-sm font-semibold">Search engine settings</p>
          <div>
            <div className="flex justify-between"><label className="text-xs font-medium" htmlFor="mt">SEO title</label><Count n={f.metaTitle.length} max={70} /></div>
            <input id="mt" value={f.metaTitle} onChange={(e) => set("metaTitle", e.target.value)} placeholder={f.title} className="admin-input mt-1" /><Err k="metaTitle" />
          </div>
          <div>
            <div className="flex justify-between"><label className="text-xs font-medium" htmlFor="md">SEO description</label><Count n={f.metaDescription.length} max={170} /></div>
            <textarea id="md" rows={3} value={f.metaDescription} onChange={(e) => set("metaDescription", e.target.value)} placeholder={f.excerpt} className="admin-input mt-1" /><Err k="metaDescription" />
          </div>
          <div>
            <label className="text-xs font-medium" htmlFor="fk">Focus keyword</label>
            <input id="fk" value={f.focusKeyword} maxLength={100} onChange={(e) => set("focusKeyword", e.target.value)} className="admin-input mt-1" />
            {f.focusKeyword && (
              <p className="mt-1 text-xs text-muted-foreground">
                In title: {f.title.toLowerCase().includes(f.focusKeyword.toLowerCase()) ? "✓" : "✗"} · In summary: {f.excerpt.toLowerCase().includes(f.focusKeyword.toLowerCase()) ? "✓" : "✗"}
              </p>
            )}
          </div>
          <div>
            <label className="text-xs font-medium" htmlFor="cu">Canonical URL (optional)</label>
            <input id="cu" value={f.canonicalUrl} onChange={(e) => set("canonicalUrl", e.target.value.trim())} placeholder="https://…" className="admin-input mt-1" /><Err k="canonicalUrl" />
          </div>
          <div className="rounded-lg bg-secondary/50 p-3">
            <p className="text-xs text-muted-foreground">Google preview</p>
            <p className="truncate text-sm font-medium text-signal">{f.metaTitle || f.title || "Article title"}</p>
            <p className="line-clamp-2 text-xs text-muted-foreground">{f.metaDescription || f.excerpt || "Summary will appear here."}</p>
          </div>
        </div>
      </aside>
    </form>
  );
}
