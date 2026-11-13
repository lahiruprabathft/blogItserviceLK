import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/site/SiteShell";
import { CategoryPill, PostCard, PostMeta, PostRow } from "@/components/blog/PostCard";
import { CoverFallback, ResponsiveImage } from "@/components/blog/ResponsiveImage";
import { EmptyState, LoadError } from "@/components/blog/States";
import { categoriesQuery, postsQuery, type PostSummary } from "@/lib/api";
import { MAIN_SITE_URL, ORG_NAME, SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SITE_URL, absoluteUrl } from "@/lib/config";
import { jsonLd, seo } from "@/lib/seo";

const latestQ = postsQuery({ limit: 10 });
const featuredQ = postsQuery({ featured: true, limit: 3 });

export const Route = createFileRoute("/")({
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.ensureQueryData(latestQ),
      queryClient.ensureQueryData(featuredQ),
      queryClient.ensureQueryData(categoriesQuery()),
    ]),
  head: () => ({
    ...seo({ title: `${SITE_NAME} — ${SITE_TAGLINE}`, description: SITE_DESCRIPTION, path: "/" }),
    scripts: [
      jsonLd({
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "WebSite",
            "@id": `${SITE_URL}/#website`,
            url: SITE_URL,
            name: SITE_NAME,
            description: SITE_DESCRIPTION,
            publisher: { "@id": `${MAIN_SITE_URL}/#organization` },
            potentialAction: {
              "@type": "SearchAction",
              target: { "@type": "EntryPoint", urlTemplate: `${absoluteUrl("/articles")}?q={search_term_string}` },
              "query-input": "required name=search_term_string",
            },
          },
          { "@type": "Organization", "@id": `${MAIN_SITE_URL}/#organization`, name: ORG_NAME, url: MAIN_SITE_URL },
          { "@type": "Blog", "@id": `${SITE_URL}/#blog`, url: SITE_URL, name: SITE_NAME, publisher: { "@id": `${MAIN_SITE_URL}/#organization` } },
        ],
      }),
    ],
  }),
  component: Home,
  errorComponent: ({ error, reset }) => (
    <SiteShell><LoadError error={error} reset={reset} /></SiteShell>
  ),
});

function Hero({ lead, side }: { lead: PostSummary; side: PostSummary[] }) {
  return (
    <section aria-labelledby="hero-title" className="bg-grid border-b border-border">
      <div className="container-blog grid gap-10 py-10 md:py-16 lg:grid-cols-[1.6fr_1fr]">
        <article className="group relative">
          <div className="aspect-[16/9] overflow-hidden rounded-3xl bg-muted shadow-lift">
            {lead.cover ? (
              <ResponsiveImage media={lead.cover} priority sizes="(min-width: 1024px) 720px, 100vw" className="transition-transform duration-700 group-hover:scale-[1.03]" />
            ) : (
              <CoverFallback title={lead.title} />
            )}
          </div>
          <div className="mt-6 space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-signal">{lead.featured ? "Featured" : "Latest"}</span>
              <CategoryPill post={lead} />
            </div>
            <h1 id="hero-title" className="text-3xl font-extrabold leading-[1.08] md:text-5xl">
              <Link to="/articles/$slug" params={{ slug: lead.slug }} className="after:absolute after:inset-0 hover:text-signal">
                {lead.title}
              </Link>
            </h1>
            <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">{lead.excerpt}</p>
            <PostMeta post={lead} className="text-sm" />
          </div>
        </article>
        <aside aria-label="More highlights" className="flex flex-col">
          <h2 className="border-b-2 border-foreground pb-3 font-sans text-xs font-bold uppercase tracking-[0.2em]">Don't miss</h2>
          <div className="divide-y divide-border">
            {side.map((p, i) => <PostRow key={p.id} post={p} index={i} />)}
          </div>
          <Link to="/articles" className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-semibold text-signal hover:gap-3">
            Browse every article <ArrowRight className="size-4" aria-hidden />
          </Link>
        </aside>
      </div>
    </section>
  );
}

function Home() {
  const { data: latest } = useSuspenseQuery(latestQ);
  const { data: featured } = useSuspenseQuery(featuredQ);
  const { data: categories } = useSuspenseQuery(categoriesQuery());

  const posts = latest.data;
  if (!posts.length) {
    return (
      <SiteShell>
        <div className="container-blog py-24">
          <h1 className="sr-only">{SITE_NAME}</h1>
          <EmptyState title="The first article is on its way">
            We're writing practical guides on IT, hospitality systems and software. Check back soon or visit{" "}
            <a href={MAIN_SITE_URL} className="text-signal underline">{ORG_NAME}</a>.
          </EmptyState>
        </div>
      </SiteShell>
    );
  }

  const lead = (featured.data[0] ?? posts[0]) as PostSummary;
  const sideIds = new Set([lead.id]);
  const side = [...featured.data.slice(1), ...posts].filter((p) => (sideIds.has(p.id) ? false : (sideIds.add(p.id), true))).slice(0, 4);
  const shown = new Set([lead.id, ...side.map((p) => p.id)]);
  const grid = posts.filter((p) => !shown.has(p.id)).slice(0, 6);
  const topics = categories.filter((c) => (c.postCount ?? 0) > 0);

  return (
    <SiteShell>
      <Hero lead={lead} side={side} />

      {topics.length > 0 && (
        <nav aria-label="Topics" className="border-b border-border">
          <div className="container-blog flex items-center gap-2 overflow-x-auto py-4 [scrollbar-width:none]">
            <span className="mr-2 shrink-0 text-xs font-semibold uppercase tracking-widest text-muted-foreground">Topics</span>
            {topics.map((c) => (
              <Link
                key={c.id}
                to="/category/$slug"
                params={{ slug: c.slug }}
                className="shrink-0 rounded-full border border-border bg-card px-4 py-1.5 text-sm font-medium transition-colors hover:border-signal hover:text-signal"
              >
                {c.name} <span className="text-muted-foreground">{c.postCount}</span>
              </Link>
            ))}
          </div>
        </nav>
      )}

      {grid.length > 0 && (
        <section aria-labelledby="latest-title" className="container-blog py-16">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-signal">Fresh off the desk</p>
              <h2 id="latest-title" className="mt-2 text-3xl font-extrabold md:text-4xl">Latest articles</h2>
            </div>
            <Link to="/articles" className="hidden items-center gap-2 text-sm font-semibold hover:text-signal sm:inline-flex">
              View all <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {grid.map((p) => <PostCard key={p.id} post={p} />)}
          </div>
        </section>
      )}

      <section aria-labelledby="cta-title" className="container-blog">
        <div className="relative overflow-hidden rounded-3xl bg-primary px-8 py-12 text-primary-foreground md:px-14 md:py-16">
          <div className="bg-grid absolute inset-0 opacity-40" aria-hidden />
          <div className="relative grid items-center gap-6 md:grid-cols-[1.5fr_auto]">
            <div>
              <h2 id="cta-title" className="text-3xl font-extrabold md:text-4xl">Need help with your IT or hotel systems?</h2>
              <p className="mt-3 max-w-xl opacity-80">The {ORG_NAME} team designs, installs and supports the technology behind growing businesses.</p>
            </div>
            <a href={MAIN_SITE_URL} className="inline-flex items-center justify-center gap-2 rounded-full bg-signal px-6 py-3 font-semibold text-signal-foreground transition-transform hover:-translate-y-0.5">
              Talk to {ORG_NAME} <ArrowRight className="size-4" aria-hidden />
            </a>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
