import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { admin } from "@/lib/admin-api";
import { handleAuthError, useAdmin } from "@/components/admin/AdminAuth";
import type { Category } from "@/lib/api";

export const Route = createFileRoute("/admin/categories")({ component: Categories });

function Categories() {
  const { user } = useAdmin();
  const qc = useQueryClient();
  const list = useQuery({ queryKey: ["admin", "categories"], queryFn: admin.categories });
  const [edit, setEdit] = useState<Category | null>(null);
  const [form, setForm] = useState({ name: "", slug: "", description: "" });
  const isAdmin = user.role === "admin";

  const reset = () => { setEdit(null); setForm({ name: "", slug: "", description: "" }); };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (form.name.trim().length < 2 || form.name.length > 80) { toast.error("Name must be 2–80 characters."); return; }
    if (form.slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug)) { toast.error("Address: lowercase letters, numbers and dashes."); return; }
    if (form.description.length > 300) { toast.error("Description: max 300 characters."); return; }
    try {
      await admin.saveCategory({ ...form, name: form.name.trim() }, edit?.id);
      toast.success("Saved");
      reset();
      qc.invalidateQueries({ queryKey: ["admin"] });
    } catch (err) { handleAuthError(err); toast.error(err instanceof Error ? err.message : "Save failed"); }
  };
  const del = async (c: Category) => {
    if (!window.confirm(`Delete "${c.name}"? Its posts become uncategorised.`)) return;
    try { await admin.deleteCategory(c.id); qc.invalidateQueries({ queryKey: ["admin"] }); }
    catch (err) { handleAuthError(err); toast.error(err instanceof Error ? err.message : "Delete failed"); }
  };

  return (
    <div className="grid max-w-5xl gap-8 lg:grid-cols-[1fr_320px]">
      <div>
        <h1 className="text-3xl font-bold">Topics</h1>
        <ul className="mt-6 divide-y divide-border rounded-xl border border-border bg-card">
          {list.data?.map((c) => (
            <li key={c.id} className="flex items-center justify-between gap-3 p-4">
              <div className="min-w-0"><p className="font-medium">{c.name} <span className="text-xs text-muted-foreground">({c.postCount ?? 0})</span></p><p className="truncate text-xs text-muted-foreground">/{c.slug}</p></div>
              {isAdmin && <div className="flex gap-3 text-sm">
                <button className="text-signal" onClick={() => { setEdit(c); setForm({ name: c.name, slug: c.slug, description: c.description ?? "" }); }}>Edit</button>
                <button className="text-destructive" onClick={() => del(c)}>Delete</button>
              </div>}
            </li>
          ))}
          {list.data && !list.data.length && <li className="p-6 text-center text-sm text-muted-foreground">No topics yet.</li>}
        </ul>
      </div>
      {isAdmin ? (
        <form onSubmit={submit} className="h-fit space-y-3 rounded-xl border border-border bg-card p-5">
          <h2 className="font-bold">{edit ? "Edit topic" : "New topic"}</h2>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Name" maxLength={80} className="admin-input" />
          <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase() })} placeholder="address (optional)" className="admin-input" />
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description (helps SEO)" rows={3} maxLength={300} className="admin-input" />
          <div className="flex gap-2">
            <button className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Save</button>
            {edit && <button type="button" onClick={reset} className="rounded-full border border-border px-4 py-2 text-sm">Cancel</button>}
          </div>
        </form>
      ) : <p className="text-sm text-muted-foreground">Only admins can change topics.</p>}
    </div>
  );
}
