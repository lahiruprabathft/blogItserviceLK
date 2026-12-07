import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/site/SiteShell";
import { GuideDirectory } from "@/components/blog/GuideDirectory";
import { EmptyState, LoadError, PageHeader } from "@/components/blog/States";
import { categoriesQuery, tagsQuery } from "@/lib/api";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/topics")({
  loader: async ({ context: { queryClient } }) => {
    const [categories, tags] = await Promise.all([
      queryClient.ensureQueryData(categoriesQuery()),
      queryClient.ensureQueryData(tagsQuery()).catch(() => []),
    ]);
    return { categories, tags };
  },
  head: () =>
    seo({
      title: "Hotel Technology & Web Development Topics",
      description:
        "Explore guides to hotel PMS and ERP, website development, and custom business software from ITServiceLK.",
      path: "/topics",
    }),
  component: TopicsPage,
  errorComponent: ({ error, reset }) => (
    <SiteShell>
      <LoadError error={error} reset={reset} />
    </SiteShell>
  ),
});

function TopicsPage() {
  const { categories, tags } = Route.useLoaderData();

  return (
    <SiteShell>
      <PageHeader title="Explore the topics">
        Learn how hotel systems, websites, and custom software work in practice.
      </PageHeader>
      <div className="container-blog space-y-10 py-9 sm:py-12">
        <section aria-labelledby="guide-directory">
          <h2 id="guide-directory" className="editorial-section-title">
            Guide directory
          </h2>
          <div className="mt-5">
            <GuideDirectory categories={categories} tags={tags} />
          </div>
        </section>
        <section aria-labelledby="all-topics">
          <h2 id="all-topics" className="editorial-section-title">
            Article categories
          </h2>
          <div className="mt-5">
            {categories.length ? (
              <ul className="grid gap-x-6 sm:grid-cols-2">
                {categories.map((category) => (
                  <li key={category.id} className="border-b border-border">
                    <Link
                      to="/category/$slug"
                      params={{ slug: category.slug }}
                      className="group flex items-center justify-between gap-4 py-4 hover:text-signal"
                    >
                      <div>
                        <h3 className="text-xl font-bold">{category.name}</h3>
                        {category.description &&
                          category.description.trim().toLowerCase() !==
                            category.name.trim().toLowerCase() && (
                            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                              {category.description}
                            </p>
                          )}
                        {category.postCount !== undefined && (
                          <p className="mt-1 font-mono text-xs text-muted-foreground">
                            {category.postCount} {category.postCount === 1 ? "article" : "articles"}
                          </p>
                        )}
                      </div>
                      <ArrowRight className="size-4 shrink-0 text-signal" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState title="No article categories yet" />
            )}
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
