import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/site/SiteShell";
import { PostCard } from "@/components/blog/PostCard";
import { GuideDirectory } from "@/components/blog/GuideDirectory";
import { EmptyState, LoadError } from "@/components/blog/States";
import { categoriesQuery, postsQuery } from "@/lib/api";
import {
  MAIN_SITE_URL,
  ORG_NAME,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  absoluteUrl,
} from "@/lib/config";
import { jsonLd, seo } from "@/lib/seo";

const latestQ = postsQuery({ limit: 10 });
const featuredQ = postsQuery({ featured: true, limit: 3 });

const workspaceImage = {
  id: 0,
  url: absoluteUrl("/images/editorial-workspace-1024.webp"),
  width: 1024,
  height: 682,
  alt: "A workstation displaying application code and a hotel operations dashboard",
  srcset: [480, 800, 1024]
    .map((width) => `/images/editorial-workspace-${width}.webp ${width}w`)
    .join(", "),
  variants: [],
};

export const Route = createFileRoute("/")({
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.ensureQueryData(latestQ),
      queryClient.ensureQueryData(featuredQ),
      queryClient.ensureQueryData(categoriesQuery()),
    ]),
  head: () => ({
    ...seo({
      title: "Hotel Technology & Web Development | ITServiceLK Blog",
      description: SITE_DESCRIPTION,
      path: "/",
      image: workspaceImage,
    }),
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
              target: {
                "@type": "EntryPoint",
                urlTemplate: `${absoluteUrl("/articles")}?q={search_term_string}`,
              },
              "query-input": "required name=search_term_string",
            },
          },
          {
            "@type": "Organization",
            "@id": `${MAIN_SITE_URL}/#organization`,
            name: ORG_NAME,
            url: MAIN_SITE_URL,
          },
          {
            "@type": "Blog",
            "@id": `${SITE_URL}/#blog`,
            url: SITE_URL,
            name: SITE_NAME,
            publisher: { "@id": `${MAIN_SITE_URL}/#organization` },
          },
        ],
      }),
    ],
  }),
  component: Home,
  errorComponent: ({ error, reset }) => (
    <SiteShell>
      <LoadError error={error} reset={reset} />
    </SiteShell>
  ),
});

function Home() {
  const { data: latest } = useSuspenseQuery(latestQ);
  const { data: featured } = useSuspenseQuery(featuredQ);
  const { data: categories } = useSuspenseQuery(categoriesQuery());

  const featuredIds = new Set(featured.data.map((post) => post.id));
  const highlights = [
    ...featured.data,
    ...latest.data.filter((post) => !featuredIds.has(post.id)),
  ].slice(0, 3);
  const [lead, ...supporting] = highlights;
  const highlightedIds = new Set(highlights.map((post) => post.id));
  const recent = latest.data.filter((post) => !highlightedIds.has(post.id)).slice(0, 5);
  const tags = [...highlights, ...latest.data].flatMap((post) => post.tags ?? []);

  return (
    <SiteShell>
      <header className="editorial-masthead editorial-home-hero">
        <div className="editorial-pattern" aria-hidden="true" />
        <div className="container-blog relative grid items-center gap-6 py-10 sm:gap-8 sm:py-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:py-14">
          <div className="min-w-0">
            <h1 className="editorial-hero-title font-extrabold">
              <span className="block">Smarter hotel systems.</span>{" "}
              <span className="block text-signal">Better web applications.</span>
            </h1>
            <p className="editorial-intro mt-4 max-w-md text-base leading-relaxed sm:text-lg">
              Practical guides on hotel PMS, ERP and custom web development from Sri Lanka.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a href="#guides-title" className="editorial-button">
                Explore the guides <ArrowRight className="size-4" aria-hidden />
              </a>
              <Link to="/articles" className="editorial-outline-button">
                Browse articles
              </Link>
            </div>
          </div>
          <figure className="editorial-hero-visual">
            <img
              src="/images/editorial-workspace-800.webp"
              srcSet={workspaceImage.srcset}
              sizes="(min-width: 1216px) 495px, (min-width: 1024px) 42vw, (min-width: 640px) 672px, calc(100vw - 40px)"
              width={workspaceImage.width}
              height={workspaceImage.height}
              alt={workspaceImage.alt}
              fetchPriority="high"
            />
          </figure>
        </div>
      </header>

      <div className="container-blog space-y-12 py-9 md:space-y-14 md:py-12">
        <section aria-labelledby="featured-title">
          <h2 id="featured-title" className="editorial-section-title">
            Featured articles
          </h2>
          {lead ? (
            <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
              <PostCard post={lead} layout="lead" />
              {supporting.length > 0 && (
                <div className="grid content-start gap-5 sm:grid-cols-2 lg:grid-cols-1">
                  {supporting.map((post) => (
                    <PostCard key={post.id} post={post} layout="feature" />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <EmptyState title="The first article is on its way" />
          )}
        </section>

        <section aria-labelledby="guides-title">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="guides-title" className="editorial-section-title flex-1">
              Explore the guides
            </h2>
            <Link to="/topics" className="editorial-text-link text-signal">
              All topics <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <div className="mt-5">
            <GuideDirectory categories={categories} tags={tags} />
          </div>
        </section>

        {recent.length > 0 && (
          <section aria-labelledby="latest-title">
            <h2 id="latest-title" className="editorial-section-title">
              Latest articles
            </h2>
            <div className="mt-3">
              {recent.map((post) => (
                <PostCard key={post.id} post={post} layout="row" />
              ))}
            </div>
          </section>
        )}

        <section
          aria-labelledby="project-title"
          className="flex flex-wrap items-center justify-between gap-4 rounded-md bg-signal-soft px-5 py-5 sm:px-7"
        >
          <h2 id="project-title" className="text-xl font-bold">
            Planning a web or hotel IT project?
          </h2>
          <a href={`${MAIN_SITE_URL}/contact`} className="editorial-button">
            Talk to ITServiceLK <ArrowRight className="size-4" aria-hidden />
          </a>
        </section>
      </div>
    </SiteShell>
  );
}
