import { Link } from "@tanstack/react-router";
import { Clock } from "lucide-react";
import type { PostSummary } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { CoverFallback, ResponsiveImage } from "./ResponsiveImage";

export function PostMeta({ post, className = "" }: { post: PostSummary; className?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground ${className}`}>
      {post.publishedAt && <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, "short")}</time>}
      <span aria-hidden>·</span>
      <span className="inline-flex items-center gap-1"><Clock className="size-3" aria-hidden />{post.readingMinutes} min read</span>
    </div>
  );
}

export function CategoryPill({ post }: { post: PostSummary }) {
  if (!post.category) return null;
  return (
    <Link
      to="/category/$slug"
      params={{ slug: post.category.slug }}
      className="relative z-10 inline-flex rounded-full bg-signal-soft px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-accent-foreground transition-colors hover:bg-signal hover:text-signal-foreground"
    >
      {post.category.name}
    </Link>
  );
}

export function PostCard({ post, headingLevel = "h3" }: { post: PostSummary; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="aspect-[16/10] overflow-hidden bg-muted">
        {post.cover ? (
          <ResponsiveImage media={post.cover} sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" className="transition-transform duration-500 group-hover:scale-[1.04]" />
        ) : (
          <CoverFallback title={post.title} />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-center justify-between gap-2">
          <CategoryPill post={post} />
        </div>
        <H className="text-xl font-bold leading-snug">
          <Link to="/articles/$slug" params={{ slug: post.slug }} className="after:absolute after:inset-0 group-hover:text-signal">
            {post.title}
          </Link>
        </H>
        <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">{post.excerpt}</p>
        <PostMeta post={post} className="mt-auto pt-2" />
      </div>
    </article>
  );
}

/** Compact horizontal row used in sidebars and "more" lists. */
export function PostRow({ post, index }: { post: PostSummary; index?: number }) {
  return (
    <article className="group relative flex gap-4 py-4">
      {index !== undefined && (
        <span className="font-display text-3xl font-extrabold leading-none text-signal/40" aria-hidden>
          {String(index + 1).padStart(2, "0")}
        </span>
      )}
      <div className="min-w-0 space-y-1.5">
        <h3 className="font-display text-base font-bold leading-snug">
          <Link to="/articles/$slug" params={{ slug: post.slug }} className="after:absolute after:inset-0 group-hover:text-signal">
            {post.title}
          </Link>
        </h3>
        <PostMeta post={post} />
      </div>
    </article>
  );
}
