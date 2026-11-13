import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { admin } from "@/lib/admin-api";
import { useAdmin } from "@/components/admin/AdminAuth";
import { formatDate } from "@/lib/format";

export const Route = createFileRoute("/admin/")({ component: Dashboard });

function Dashboard() {
  const { user } = useAdmin();
  const stats = useQuery({ queryKey: ["admin", "stats"], queryFn: admin.stats });
  const recent = useQuery({ queryKey: ["admin", "posts", { page: 1 }], queryFn: () => admin.posts({ page: 1 }) });
  const cards = stats.data
    ? [["Published", stats.data.published], ["Drafts", stats.data.drafts], ["Topics", stats.data.categories], ["Images", stats.data.media]] as const
    : [];
  return (
    <div className="max-w-5xl">
      <h1 className="text-3xl font-bold">Welcome back, {user.name.split(" ")[0]}</h1>
      <p className="mt-1 text-muted-foreground">Here's what's happening on the blog.</p>
      {stats.error && <p className="mt-6 text-sm text-destructive">{stats.error.message}</p>}
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map(([l, v]) => (
          <div key={l} className="rounded-xl border border-border bg-card p-5 shadow-card">
            <p className="text-sm text-muted-foreground">{l}</p>
            <p className="mt-1 font-display text-3xl font-extrabold">{v}</p>
          </div>
        ))}
      </div>
      <div className="mt-10 flex items-center justify-between">
        <h2 className="text-xl font-bold">Recent posts</h2>
        <Link to="/admin/posts" className="text-sm text-signal hover:underline">View all</Link>
      </div>
      <ul className="mt-4 divide-y divide-border rounded-xl border border-border bg-card">
        {recent.data?.data.slice(0, 8).map((p) => (
          <li key={p.id}>
            <Link to="/admin/posts/$id" params={{ id: String(p.id) }} className="flex items-center justify-between gap-4 p-4 hover:bg-secondary/50">
              <span className="truncate font-medium">{p.title}</span>
              <span className="shrink-0 text-xs text-muted-foreground">{p.status === "published" ? formatDate(p.publishedAt, "short") : "Draft"}</span>
            </Link>
          </li>
        ))}
        {recent.data && !recent.data.data.length && <li className="p-6 text-center text-sm text-muted-foreground">No posts yet. Write your first one!</li>}
      </ul>
    </div>
  );
}
