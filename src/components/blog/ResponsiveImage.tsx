import type { Media } from "@/lib/api";
import { cn } from "@/lib/utils";

interface Props {
  media: Media;
  sizes: string;
  className?: string;
  /** Above-the-fold images load eagerly with high priority (LCP). */
  priority?: boolean;
  alt?: string;
}

/** Responsive WebP image using the server-generated 480/800/1200/1600 variants. */
export function ResponsiveImage({ media, sizes, className, priority, alt }: Props) {
  return (
    <img
      src={media.variants.find((v) => v.width >= 800)?.url ?? media.url}
      srcSet={media.srcset}
      sizes={sizes}
      width={media.width}
      height={media.height}
      alt={alt ?? media.alt}
      loading={priority ? "eager" : "lazy"}
      decoding={priority ? "sync" : "async"}
      // eslint-disable-next-line react/no-unknown-property
      fetchPriority={priority ? "high" : "auto"}
      className={cn("h-full w-full object-cover", className)}
    />
  );
}

/** Branded placeholder when a post has no cover image. */
export function CoverFallback({ title, className }: { title: string; className?: string }) {
  return (
    <div className={cn("bg-grid relative flex h-full w-full items-end overflow-hidden bg-signal-soft p-5", className)} aria-hidden>
      <span className="font-display text-5xl font-extrabold leading-none text-signal/30">{title.slice(0, 1)}</span>
    </div>
  );
}
