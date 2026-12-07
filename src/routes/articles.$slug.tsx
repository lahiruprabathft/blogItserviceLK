import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";
import { SiteShell } from "@/components/site/SiteShell";
import { CategoryPill, PostCard, PostMeta } from "@/components/blog/PostCard";
import { ResponsiveImage } from "@/components/blog/ResponsiveImage";
import { LoadError } from "@/components/blog/States";
import { ApiError, postQuery } from "@/lib/api";
import { ORG_NAME, MAIN_SITE_URL, SITE_NAME, absoluteUrl } from "@/lib/config";
import { extractHeadings, formatDate } from "@/lib/format";
import { jsonLd, seo, shareImage } from "@/lib/seo";

export const Route = createFileRoute("/articles/$slug")({
  loader: async ({ context: { queryClient }, params }) => {
    try {
      return await queryClient.ensureQueryData(postQuery(params.slug));
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) throw notFound();
      throw e;
    }
  },
  head: ({ loaderData, params }) => {
    if (!loaderData)
      return {
        meta: [
          { title: `Article unavailable | ${SITE_NAME}` },
          { name: "robots", content: "noindex" },
        ],
      };
    const p = loaderData.data;
    const path = `/articles/${params.slug}`;
    const img = shareImage(p.cover);
    const canonical = p.seo.canonicalUrl || absoluteUrl(path);
    return {
      ...seo({
        title: p.seo.metaTitle || p.title,
        description: p.seo.metaDescription || p.excerpt,
        path,
        type: "article",
        image: p.cover,
        canonical: p.seo.canonicalUrl,
        article: {
          publishedAt: p.publishedAt,
          updatedAt: p.updatedAt,
          section: p.category?.name,
          tags: p.tags?.map((t) => t.name),
          author: p.author.name,
        },
      }),
      scripts: [
        jsonLd({
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: p.title,
          description: p.seo.metaDescription || p.excerpt,
          mainEntityOfPage: canonical,
          ...(img ? { image: [img.url] } : {}),
          datePublished: p.publishedAt,
          dateModified: p.updatedAt,
          wordCount: p.readingMinutes * 220,
          keywords: p.tags?.map((t) => t.name).join(", "),
          articleSection: p.category?.name,
          author: {
            "@type":
              p.author.name.toLowerCase() === ORG_NAME.toLowerCase() ? "Organization" : "Person",
            name: p.author.name,
          },
          publisher: { "@type": "Organization", name: ORG_NAME, url: MAIN_SITE_URL },
        }),
        jsonLd({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Blog", item: absoluteUrl("/") },
            ...(p.category
              ? [
                  {
                    "@type": "ListItem",
                    position: 2,
                    name: p.category.name,
                    item: absoluteUrl(`/category/${p.category.slug}`),
                  },
                ]
              : []),
            {
              "@type": "ListItem",
              position: p.category ? 3 : 2,
              name: p.title,
              item: absoluteUrl(path),
            },
          ],
        }),
      ],
    };
  },
  component: ArticlePage,
  errorComponent: ({ error, reset }) => (
    <SiteShell>
      <LoadError error={error} reset={reset} />
    </SiteShell>
  ),
});

function ContentsLinks({ headings }: { headings: ReturnType<typeof extractHeadings> }) {
  return (
    <ul className="space-y-2 border-l border-border pl-3 text-sm">
      {headings.map((heading) => (
        <li key={heading.id} className={heading.level === 3 ? "pl-3" : undefined}>
          <a
            href={`#${encodeURIComponent(heading.id)}`}
            className="block py-1 text-muted-foreground hover:text-signal hover:underline"
          >
            {heading.text}
          </a>
        </li>
      ))}
    </ul>
  );
}

function ArticlePage() {
  const { slug } = Route.useParams();
  const { data: page } = useSuspenseQuery(postQuery(slug));
  const p = page.data;
  const toc = extractHeadings(p.contentHtml);
  const migration = p.slug === "hotel-pms-migration-checklist";
  const customSoftware = p.tags?.some((tag) => tag.slug === "business-software");
  const service = migration
    ? {
        title: "Planning a PMS migration?",
        label: "Explore migration services",
        href: "/services/hotel-pms-migration",
      }
    : customSoftware
      ? {
          title: "Planning a custom web application?",
          label: "Explore development services",
          href: "/services/custom-web-application-development-sri-lanka",
        }
      : {
          title: "Planning a web or hotel IT project?",
          label: "Talk to ITServiceLK",
          href: "/contact",
        };

  return (
    <SiteShell>
      <article className="container-blog py-8 sm:py-12">
        <header className="editorial-article-heading border-b border-border pb-6">
          <nav aria-label="Breadcrumb" className="mb-5 text-sm text-muted-foreground">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link to="/" className="hover:text-signal">
                  Home
                </Link>
              </li>
              {p.category && (
                <>
                  <li aria-hidden>/</li>
                  <li>
                    <Link
                      to="/category/$slug"
                      params={{ slug: p.category.slug }}
                      className="hover:text-signal"
                    >
                      {p.category.name}
                    </Link>
                  </li>
                </>
              )}
            </ol>
          </nav>
          <CategoryPill post={p} />
          <h1 className="mt-3 max-w-5xl text-4xl font-extrabold leading-[1.06] [overflow-wrap:anywhere] md:text-6xl">
            {p.title}
          </h1>
          {p.excerpt && (
            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
              {p.excerpt}
            </p>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
            <p className="text-sm font-bold">{p.author.name}</p>
            <PostMeta post={p} />
          </div>
        </header>

        <div
          className={`mt-6 grid items-start gap-6 ${toc.length ? "lg:grid-cols-[minmax(0,1fr)_14rem] lg:gap-10" : ""}`}
        >
          <div className="min-w-0">
            {p.cover && (
              <figure className="mb-7 aspect-[16/9] overflow-hidden rounded-md bg-muted md:aspect-[2/1]">
                <ResponsiveImage
                  media={p.cover}
                  priority
                  sizes="(min-width: 1280px) 900px, (min-width: 1024px) 72vw, 100vw"
                />
              </figure>
            )}
            {toc.length > 0 && (
              <details className="group mb-6 rounded-md border border-border bg-card px-4 lg:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3 font-bold [&::-webkit-details-marker]:hidden">
                  On this page <ChevronDown className="size-4 group-open:rotate-180" aria-hidden />
                </summary>
                <nav aria-label="On this page" className="pb-3">
                  <ContentsLinks headings={toc} />
                </nav>
              </details>
            )}
            <div
              className="article-reading prose-article w-full max-w-[72ch]"
              dangerouslySetInnerHTML={{ __html: p.contentHtml }}
            />
          </div>

          {toc.length > 0 && (
            <aside className="sticky top-24 hidden max-h-[calc(100dvh-7rem)] overflow-y-auto border-l border-border pl-5 lg:block">
              <nav aria-label="On this page">
                <h2 className="mb-3 text-lg font-bold">On this page</h2>
                <ContentsLinks headings={toc} />
              </nav>
            </aside>
          )}
        </div>

        <footer className="mt-9 border-t border-border pt-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <p className="font-bold">{p.author.name}</p>
              {p.author.bio && (
                <p className="mt-1 max-w-md text-sm leading-relaxed text-muted-foreground">
                  {p.author.bio}
                </p>
              )}
              <p className="mt-2 text-sm text-muted-foreground">
                Last updated <time dateTime={p.updatedAt}>{formatDate(p.updatedAt)}</time>
              </p>
              {!!p.tags?.length && (
                <ul className="mt-3 flex flex-wrap gap-2" aria-label="Tags">
                  {p.tags.map((tag) => (
                    <li key={tag.id}>
                      <Link
                        to="/tag/$slug"
                        params={{ slug: tag.slug }}
                        className="inline-block rounded-sm border border-border px-2 py-1 text-xs font-medium hover:text-signal"
                      >
                        {tag.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="rounded-md border border-signal/30 bg-signal-soft p-4">
              <h2 className="text-xl font-bold">{service.title}</h2>
              <a
                href={`${MAIN_SITE_URL}${service.href}`}
                className="editorial-text-link mt-2 text-signal"
              >
                {service.label} <ArrowRight className="size-4" aria-hidden />
              </a>
            </div>
          </div>

          {(page.prev || page.next) && (
            <nav
              aria-label="More articles"
              className="mt-6 grid gap-4 border-t border-border pt-5 sm:grid-cols-2"
            >
              {page.prev && (
                <Link
                  to="/articles/$slug"
                  params={{ slug: page.prev.slug }}
                  rel="prev"
                  className="hover:text-signal"
                >
                  <span className="flex items-center gap-2 text-xs text-muted-foreground">
                    <ArrowLeft className="size-3" aria-hidden /> Older article
                  </span>
                  <span className="mt-1 block font-bold">{page.prev.title}</span>
                </Link>
              )}
              {page.next && (
                <Link
                  to="/articles/$slug"
                  params={{ slug: page.next.slug }}
                  rel="next"
                  className="hover:text-signal sm:col-start-2 sm:text-right"
                >
                  <span className="flex items-center gap-2 text-xs text-muted-foreground sm:justify-end">
                    Newer article <ArrowRight className="size-3" aria-hidden />
                  </span>
                  <span className="mt-1 block font-bold">{page.next.title}</span>
                </Link>
              )}
            </nav>
          )}
        </footer>
      </article>
      {page.related.length > 0 && (
        <section aria-labelledby="related" className="container-blog pb-10">
          <h2 id="related" className="editorial-section-title">
            Related reading
          </h2>
          <div className="mt-4 grid gap-x-5 md:grid-cols-2">
            {page.related.map((post) => (
              <PostCard key={post.id} post={post} layout="row" />
            ))}
          </div>
        </section>
      )}
    </SiteShell>
  );
}
