import { createFileRoute, Link } from "@tanstack/react-router";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { admin } from "@/lib/admin-api";
import { handleAuthError } from "@/components/admin/AdminAuth";
import { formatDate } from "@/lib/format";

export const Route = createFileRoute("/admin/posts/")({ component: Posts });

function Posts() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const qc = useQueryClient();
  const list = useQuery({ queryKey: ["admin", "posts", { page, status, q }], queryFn: () => admin.posts({ page, status, q: q.length >= 2 ? q : "" }), placeholderData: keepPreviousData });

  const del = async (id: number, title: string) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    try {
      await admin.deletePost(id);
      toast.success("Post deleted");
      qc.invalidateQueries({ queryKey: ["admin"] });
    } catch (e) {
      handleAuthError(e);
      toast.error(e instanceof Error ? e.message : "Delete failed");
    }
  };

  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Posts</h1>
        <Link to="/admin/posts/new" className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">New post</Link>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search titles…" maxLength={100} className="admin-input max-w-xs" />
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="admin-input w-40">
          <option value="">All</option><option value="published">Published</option><option value="draft">Drafts</option>
        </select>
      </div>
      {list.error && <p className="mt-4 text-sm text-destructive">{list.error.message}</p>}
      <div className="mt-4 overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b border-border text-left text-muted-foreground">
            <tr><th className="p-3">Title</th><th className="p-3">Topic</th><th className="p-3">Status</th><th className="p-3">Date</th><th className="p-3" /></tr>
          </thead>
          <tbody>
            {list.data?.data.map((p) => (
              <tr key={p.id} className="border-b border-border last:border-0">
                <td className="max-w-xs truncate p-3 font-medium">{p.title}</td>
                <td className="p-3 text-muted-foreground">{p.category?.name ?? "—"}</td>
                <td className="p-3"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${p.status === "published" ? "bg-signal/15 text-signal" : "bg-secondary text-muted-foreground"}`}>{p.status}</span></td>
                <td className="p-3 text-muted-foreground">{formatDate(p.publishedAt ?? p.updatedAt, "short")}</td>
                <td className="p-3">
                  <div className="flex justify-end gap-1">
                    <Link to="/admin/posts/$id" params={{ id: String(p.id) }} aria-label="Edit" className="rounded-md p-1.5 hover:bg-secondary"><Pencil className="size-4" /></Link>
                    <button onClick={() => del(p.id, p.title)} aria-label="Delete" className="rounded-md p-1.5 text-destructive hover:bg-destructive/10"><Trash2 className="size-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
            {list.data && !list.data.data.length && <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">No posts found.</td></tr>}
          </tbody>
        </table>
      </div>
      {list.data && list.data.meta.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-3 text-sm">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-full border border-border px-4 py-1.5 disabled:opacity-40">Previous</button>
          <span>Page {page} of {list.data.meta.totalPages}</span>
          <button disabled={page >= list.data.meta.totalPages} onClick={() => setPage(page + 1)} className="rounded-full border border-border px-4 py-1.5 disabled:opacity-40">Next</button>
        </div>
      )}
    </div>
  );
}
