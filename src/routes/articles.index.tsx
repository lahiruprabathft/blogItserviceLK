import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SearchForm, SiteShell } from "@/components/site/SiteShell";
import { PostCard } from "@/components/blog/PostCard";
import { Pager } from "@/components/blog/Pager";
import { EmptyState, LoadError, PageHeader } from "@/components/blog/States";
import { postsQuery } from "@/lib/api";
import { SITE_DESCRIPTION } from "@/lib/config";
import { seo } from "@/lib/seo";

interface Search {
  page?: number | undefined;
  q?: string | undefined;
}

export const Route = createFileRoute("/articles/")({
  validateSearch: (s: Record<string, unknown>): Search => {
    const page = Number(s["page"]);
    const q = typeof s["q"] === "string" ? s["q"].trim().slice(0, 100) : "";
    return {
      page: Number.isInteger(page) && page > 1 ? Math.min(page, 10000) : undefined,
      q: q.length >= 2 ? q : undefined,
    };
  },
  loaderDeps: ({ search }) => search,
  loader: ({ context: { queryClient }, deps }) =>
    queryClient.ensureQueryData(postsQuery({ page: deps.page, q: deps.q })),
  head: ({ match }) => {
    const { page, q } = match.search as Search;
    const base = seo({
      title: q ? `Search: ${q}` : page ? `All articles — page ${page}` : "All articles",
      description: q ? `Articles matching “${q}”.` : SITE_DESCRIPTION,
      path: page ? `/articles?page=${page}` : "/articles",
      noindex: !!q,
    });
    return base;
  },
  component: ArticlesPage,
  errorComponent: ({ error, reset }) => (
    <SiteShell>
      <LoadError error={error} reset={reset} />
    </SiteShell>
  ),
});

function ArticlesPage() {
  const { page = 1, q } = Route.useSearch();
  const { data } = useSuspenseQuery(postsQuery({ page, q }));

  return (
    <SiteShell>
      <PageHeader
        eyebrow={q ? "Search results" : "The archive"}
        title={q ? `“${q}”` : "All articles"}
      >
        {q
          ? `${data.meta.total} article${data.meta.total === 1 ? "" : "s"} found.`
          : "Every guide, checklist and story we've published, newest first."}
      </PageHeader>
      <section className="container-blog py-9 sm:py-12" aria-label="Articles">
        <div className="mb-5 max-w-lg">
          <SearchForm key={q} initialQuery={q ?? ""} />
        </div>
        {data.data.length ? (
          <div className="grid gap-x-6 lg:grid-cols-2">
            {data.data.map((p) => (
              <PostCard key={p.id} post={p} headingLevel="h2" layout="row" />
            ))}
          </div>
        ) : (
          <EmptyState title={q ? "No matching articles" : "No articles yet"}>
            {q
              ? "Try a different word or a broader topic."
              : "New articles will appear here as soon as they're published."}
          </EmptyState>
        )}
        <Pager
          page={data.meta.page}
          totalPages={data.meta.totalPages}
          to="/articles"
          search={{ q }}
        />
      </section>
    </SiteShell>
  );
}
