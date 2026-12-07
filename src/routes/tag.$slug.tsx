import { createFileRoute, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SiteShell } from "@/components/site/SiteShell";
import { PostCard } from "@/components/blog/PostCard";
import { Pager } from "@/components/blog/Pager";
import { EmptyState, LoadError, PageHeader } from "@/components/blog/States";
import { ApiError, tagQuery, postsQuery } from "@/lib/api";
import { SITE_NAME } from "@/lib/config";
import { seo } from "@/lib/seo";

interface Search {
  page?: number | undefined;
}

export const Route = createFileRoute("/tag/$slug")({
  validateSearch: (s: Record<string, unknown>): Search => {
    const page = Number(s["page"]);
    return { page: Number.isInteger(page) && page > 1 ? page : undefined };
  },
  loaderDeps: ({ search }) => search,
  loader: async ({ context: { queryClient }, params, deps }) => {
    try {
      const [tag] = await Promise.all([
        queryClient.ensureQueryData(tagQuery(params.slug)),
        queryClient.ensureQueryData(postsQuery({ tag: params.slug, page: deps.page })),
      ]);
      return tag;
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) throw notFound();
      throw e;
    }
  },
  head: ({ loaderData, params, match }) =>
    loaderData
      ? seo({
          title: `Articles tagged ${loaderData.name}`,
          description: `Articles tagged ${loaderData.name} from the ${SITE_NAME}.`,
          path: `/tag/${params.slug}${match.search.page ? `?page=${match.search.page}` : ""}`,
        })
      : {
          meta: [
            { title: `Tag unavailable | ${SITE_NAME}` },
            { name: "robots", content: "noindex" },
          ],
        },
  component: TagPage,
  errorComponent: ({ error, reset }) => (
    <SiteShell>
      <LoadError error={error} reset={reset} />
    </SiteShell>
  ),
});

function TagPage() {
  const { slug } = Route.useParams();
  const { page = 1 } = Route.useSearch();
  const { data: tag } = useSuspenseQuery(tagQuery(slug));
  const { data } = useSuspenseQuery(postsQuery({ tag: slug, page }));
  return (
    <SiteShell>
      <PageHeader eyebrow="Tag" title={tag.name}></PageHeader>
      <section className="container-blog py-9 sm:py-12" aria-label={`${tag.name} articles`}>
        {data.data.length ? (
          <div className="grid gap-x-6 lg:grid-cols-2">
            {data.data.map((p) => (
              <PostCard key={p.id} post={p} headingLevel="h2" layout="row" />
            ))}
          </div>
        ) : (
          <EmptyState title="No articles in this tag yet" />
        )}
        <Pager
          page={data.meta.page}
          totalPages={data.meta.totalPages}
          to="/tag/$slug"
          params={{ slug }}
        />
      </section>
    </SiteShell>
  );
}
