import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/site/SiteShell";
import { CategoryPill, PostCard, PostMeta } from "@/components/blog/PostCard";
import { ResponsiveImage } from "@/components/blog/ResponsiveImage";
import { LoadError } from "@/components/blog/States";
import { ApiError, postQuery } from "@/lib/api";
import { ORG_NAME, MAIN_SITE_URL, SITE_NAME, absoluteUrl } from "@/lib/config";
import { extractHeadings, formatDate, initials } from "@/lib/format";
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
    if (!loaderData) return { meta: [{ title: `Article unavailable | ${SITE_NAME}` }, { name: "robots", content: "noindex" }] };
    const p = loaderData.data;
    const path = `/articles/${params.slug}`;
    const img = shareImage(p.cover);
    return {
      ...seo({
        title: p.seo.metaTitle || p.title,
        description: p.seo.metaDescription || p.excerpt,
        path,
        type: "article",
        image: p.cover,
        canonical: p.seo.canonicalUrl,
        article: { publishedAt: p.publishedAt, updatedAt: p.updatedAt, section: p.category?.name, tags: p.tags?.map((t) => t.name), author: p.author.name },
      }),
      scripts: [
        jsonLd({
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: p.title,
          description: p.seo.metaDescription || p.excerpt,
          mainEntityOfPage: absoluteUrl(path),
          ...(img ? { image: [img.url] } : {}),
          datePublished: p.publishedAt,
          dateModified: p.updatedAt,
          wordCount: p.readingMinutes * 220,
          keywords: p.tags?.map((t) => t.name).join(", "),
          articleSection: p.category?.name,
          author: { "@type": "Person", name: p.author.name },
          publisher: { "@type": "Organization", name: ORG_NAME, url: MAIN_SITE_URL },
        }),
        jsonLd({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Blog", item: absoluteUrl("/") },
            ...(p.category ? [{ "@type": "ListItem", position: 2, name: p.category.name, item: absoluteUrl(`/category/${p.category.slug}`) }] : []),
            { "@type": "ListItem", position: p.category ? 3 : 2, name: p.title, item: absoluteUrl(path) },
          ],
        }),
      ],
    };
  },
  component: ArticlePage,
  errorComponent: ({ error, reset }) => <SiteShell><LoadError error={error} reset={reset} /></SiteShell>,
});

function ArticlePage() {
  const { slug } = Route.useParams();
  const { data: page } = useSuspenseQuery(postQuery(slug));
  const p = page.data;
  const toc = extractHeadings(p.contentHtml);

  return (
    <SiteShell>
      <article>
        <header className="container-blog max-w-4xl pt-10 md:pt-16">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground">
            <ol className="flex flex-wrap items-center gap-2">
              <li><Link to="/" className="hover:text-signal">Blog</Link></li>
              {p.category && (<><li aria-hidden>/</li><li><Link to="/category/$slug" params={{ slug: p.category.slug }} className="hover:text-signal">{p.category.name}</Link></li></>)}
            </ol>
          </nav>
          <CategoryPill post={p} />
          <h1 className="mt-4 text-4xl font-extrabold leading-[1.08] md:text-6xl">{p.title}</h1>
          <p className="mt-5 text-xl leading-relaxed text-muted-foreground">{p.excerpt}</p>
          <div className="mt-6 flex items-center gap-3 border-y border-border py-4">
            <span className="grid size-10 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground" aria-hidden>{initials(p.author.name)}</span>
            <div>
              <p className="text-sm font-semibold">{p.author.name}</p>
              <PostMeta post={p} />
            </div>
          </div>
        </header>
        {p.cover && (
          <figure className="container-blog mt-8 max-w-5xl">
            <div className="overflow-hidden rounded-3xl bg-muted"><ResponsiveImage media={p.cover} priority sizes="(min-width: 1024px) 1024px, 100vw" /></div>
          </figure>
        )}
        <div className="container-blog mt-12 grid max-w-6xl gap-12 lg:grid-cols-[1fr_220px]">
          <div className="prose-article mx-auto w-full max-w-[70ch]" dangerouslySetInnerHTML={{ __html: p.contentHtml }} />
          {toc.length > 1 && (
            <aside className="hidden lg:block">
              <nav aria-label="On this page" className="sticky top-24 text-sm">
                <p className="mb-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">On this page</p>
                <ul className="space-y-2 border-l border-border">
                  {toc.map((h) => (
                    <li key={h.id} className={h.level === 3 ? "pl-6" : "pl-3"}><a href={`#${h.id}`} className="text-muted-foreground hover:text-signal">{h.text}</a></li>
                  ))}
                </ul>
              </nav>
            </aside>
          )}
        </div>
        <footer className="container-blog mt-12 max-w-4xl">
          {!!p.tags?.length && (
            <ul className="flex flex-wrap gap-2" aria-label="Tags">
              {p.tags.map((t) => <li key={t.id} className="rounded-full border border-border px-3 py-1 text-sm">#{t.name}</li>)}
            </ul>
          )}
          <p className="mt-6 text-sm text-muted-foreground">Last updated <time dateTime={p.updatedAt}>{formatDate(p.updatedAt)}</time></p>
          <nav aria-label="More articles" className="mt-8 grid gap-4 sm:grid-cols-2">
            {page.prev && <Link to="/articles/$slug" params={{ slug: page.prev.slug }} rel="prev" className="rounded-2xl border border-border p-5 hover:border-signal"><span className="flex items-center gap-1 text-xs text-muted-foreground"><ArrowLeft className="size-3" />Older</span><span className="mt-1 block font-display font-bold">{page.prev.title}</span></Link>}
            {page.next && <Link to="/articles/$slug" params={{ slug: page.next.slug }} rel="next" className="rounded-2xl border border-border p-5 text-right hover:border-signal sm:col-start-2"><span className="flex items-center justify-end gap-1 text-xs text-muted-foreground">Newer<ArrowRight className="size-3" /></span><span className="mt-1 block font-display font-bold">{page.next.title}</span></Link>}
          </nav>
        </footer>
      </article>
      {page.related.length > 0 && (
        <section aria-labelledby="related" className="container-blog mt-20">
          <h2 id="related" className="mb-8 text-3xl font-extrabold">Keep reading</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{page.related.map((r) => <PostCard key={r.id} post={r} />)}</div>
        </section>
      )}
    </SiteShell>
  );
}
