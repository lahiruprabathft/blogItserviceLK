import { Link } from "@tanstack/react-router";
import type { PostSummary } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { CoverFallback, ResponsiveImage } from "./ResponsiveImage";

export function PostMeta({ post, className = "" }: { post: PostSummary; className?: string }) {
  return (
    <div
      className={`flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-muted-foreground ${className}`}
    >
      {post.publishedAt && (
        <>
          <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, "short")}</time>
          <span aria-hidden>·</span>
        </>
      )}
      <span>{post.readingMinutes} min read</span>
    </div>
  );
}

export function CategoryPill({ post }: { post: PostSummary }) {
  if (!post.category) return null;
  return (
    <Link
      to="/category/$slug"
      params={{ slug: post.category.slug }}
      className="inline-flex w-fit rounded-sm bg-signal-soft px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-signal hover:underline"
    >
      {post.category.name}
    </Link>
  );
}

export function PostCard({
  post,
  headingLevel: Heading = "h3",
  layout = "card",
}: {
  post: PostSummary;
  headingLevel?: "h2" | "h3";
  layout?: "lead" | "card" | "row" | "feature";
}) {
  const lead = layout === "lead";
  const row = layout === "row";
  const feature = layout === "feature";
  const imageSizes = lead
    ? "(min-width: 1024px) 720px, 100vw"
    : row
      ? "(min-width: 640px) 160px, 96px"
      : "(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw";

  return (
    <article
      className={`group relative ${row ? "grid grid-cols-[minmax(0,6rem)_minmax(0,1fr)] items-start gap-4 border-b border-border py-4 sm:grid-cols-[minmax(0,10rem)_minmax(0,1fr)] sm:gap-6" : "flex min-w-0 flex-col border-b border-border pb-5"}`}
    >
      <div
        className={`overflow-hidden rounded-md bg-muted ${lead ? "aspect-[16/9]" : feature ? "aspect-[2.7/1]" : "aspect-[16/10]"}`}
      >
        {post.cover ? (
          <ResponsiveImage
            media={post.cover}
            priority={lead}
            sizes={imageSizes}
            className="transition-transform duration-500 group-hover:scale-[1.025]"
          />
        ) : (
          <CoverFallback title={post.title} />
        )}
      </div>
      <div className={`flex min-w-0 flex-col gap-2 ${row ? "" : "pt-3"}`}>
        <CategoryPill post={post} />
        <Heading
          className={`font-bold leading-tight [overflow-wrap:anywhere] ${lead ? "text-3xl md:text-5xl" : "text-lg md:text-xl"}`}
        >
          <Link
            to="/articles/$slug"
            params={{ slug: post.slug }}
            className="hover:text-signal hover:underline"
          >
            {post.title}
          </Link>
        </Heading>
        {post.excerpt && (
          <p
            className={`leading-relaxed text-muted-foreground ${lead ? "text-base" : "line-clamp-2 text-sm"}`}
          >
            {post.excerpt}
          </p>
        )}
        <PostMeta post={post} />
      </div>
    </article>
  );
}
