import { createFileRoute, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SiteShell } from "@/components/site/SiteShell";
import { PostCard } from "@/components/blog/PostCard";
import { Pager } from "@/components/blog/Pager";
import { EmptyState, LoadError, PageHeader } from "@/components/blog/States";
import { ApiError, categoryQuery, postsQuery } from "@/lib/api";
import { SITE_NAME } from "@/lib/config";
import { seo } from "@/lib/seo";

interface Search {
  page?: number | undefined;
}

export const Route = createFileRoute("/category/$slug")({
  validateSearch: (s: Record<string, unknown>): Search => {
    const page = Number(s["page"]);
    return { page: Number.isInteger(page) && page > 1 ? page : undefined };
  },
  loaderDeps: ({ search }) => search,
  loader: async ({ context: { queryClient }, params, deps }) => {
    try {
      const [category] = await Promise.all([
        queryClient.ensureQueryData(categoryQuery(params.slug)),
        queryClient.ensureQueryData(postsQuery({ category: params.slug, page: deps.page })),
      ]);
      return category;
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) throw notFound();
      throw e;
    }
  },
  head: ({ loaderData, params, match }) =>
    loaderData
      ? seo({
          title: `${loaderData.name} articles`,
          description:
            loaderData.description || `Articles about ${loaderData.name} from the ${SITE_NAME}.`,
          path: `/category/${params.slug}${match.search.page ? `?page=${match.search.page}` : ""}`,
        })
      : {
          meta: [
            { title: `Topic unavailable | ${SITE_NAME}` },
            { name: "robots", content: "noindex" },
          ],
        },
  component: CategoryPage,
  errorComponent: ({ error, reset }) => (
    <SiteShell>
      <LoadError error={error} reset={reset} />
    </SiteShell>
  ),
});

function CategoryPage() {
  const { slug } = Route.useParams();
  const { page = 1 } = Route.useSearch();
  const { data: category } = useSuspenseQuery(categoryQuery(slug));
  const { data } = useSuspenseQuery(postsQuery({ category: slug, page }));
  return (
    <SiteShell>
      <PageHeader eyebrow="Topic" title={category.name}>
        {category.description}
      </PageHeader>
      <section className="container-blog py-9 sm:py-12" aria-label={`${category.name} articles`}>
        {data.data.length ? (
          <div className="grid gap-x-6 lg:grid-cols-2">
            {data.data.map((p) => (
              <PostCard key={p.id} post={p} headingLevel="h2" layout="row" />
            ))}
          </div>
        ) : (
          <EmptyState title="No articles in this topic yet" />
        )}
        <Pager
          page={data.meta.page}
          totalPages={data.meta.totalPages}
          to="/category/$slug"
          params={{ slug }}
        />
      </section>
    </SiteShell>
  );
}
