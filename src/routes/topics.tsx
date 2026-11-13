import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SiteShell } from "@/components/site/SiteShell";
import { EmptyState, LoadError, PageHeader } from "@/components/blog/States";
import { categoriesQuery } from "@/lib/api";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/topics")({
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(categoriesQuery()),
  head: () => seo({ title: "Topics", description: "Browse ITServiceLK articles by topic: hospitality IT, networking, cloud, software and more.", path: "/topics" }),
  component: TopicsPage,
  errorComponent: ({ error, reset }) => <SiteShell><LoadError error={error} reset={reset} /></SiteShell>,
});

function TopicsPage() {
  const { data } = useSuspenseQuery(categoriesQuery());
  return (
    <SiteShell>
      <PageHeader eyebrow="Browse" title="Topics">Pick a subject and dive into everything we've written about it.</PageHeader>
      <section className="container-blog py-14">
        {data.length ? (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.map((c) => (
              <li key={c.id}>
                <Link to="/category/$slug" params={{ slug: c.slug }} className="block h-full rounded-2xl border border-border bg-card p-6 shadow-card transition hover:-translate-y-1 hover:border-signal">
                  <h2 className="text-xl font-bold">{c.name}</h2>
                  {c.description && <p className="mt-2 text-sm text-muted-foreground">{c.description}</p>}
                  <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-signal">{c.postCount ?? 0} articles</p>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="No topics yet" />
        )}
      </section>
    </SiteShell>
  );
}
