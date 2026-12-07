import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Props {
  page: number;
  totalPages: number;
  /** Builds link props for a page number. */
  to: string;
  params?: Record<string, string>;
  search?: Record<string, unknown>;
}

/** Crawlable numbered pagination (real links, rel=prev/next). */
export function Pager({ page, totalPages, to, params, search = {} }: Props) {
  if (totalPages <= 1) return null;
  const pages: (number | "…")[] = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) pages.push(i);
    else if (pages[pages.length - 1] !== "…") pages.push("…");
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const linkFor = (p: number): any => ({
    to,
    params,
    search: { ...search, page: p === 1 ? undefined : p },
  });
  const base =
    "inline-flex h-10 min-w-10 items-center justify-center rounded-md border border-border px-3 text-sm font-medium transition-colors";
  return (
    <nav aria-label="Pagination" className="mt-14 flex flex-wrap items-center justify-center gap-2">
      {page > 1 && (
        <Link
          {...linkFor(page - 1)}
          rel="prev"
          className={`${base} hover:border-signal hover:text-signal`}
        >
          <ChevronLeft className="size-4" aria-hidden />
          <span className="sr-only">Previous page</span>
        </Link>
      )}
      {pages.map((p, i) =>
        p === "…" ? (
          <span key={`e${i}`} className="px-2 text-muted-foreground">
            …
          </span>
        ) : (
          <Link
            key={p}
            {...linkFor(p)}
            aria-current={p === page ? "page" : undefined}
            className={`${base} ${p === page ? "border-primary bg-primary text-primary-foreground" : "hover:border-signal hover:text-signal"}`}
          >
            {p}
          </Link>
        ),
      )}
      {page < totalPages && (
        <Link
          {...linkFor(page + 1)}
          rel="next"
          className={`${base} hover:border-signal hover:text-signal`}
        >
          <ChevronRight className="size-4" aria-hidden />
          <span className="sr-only">Next page</span>
        </Link>
      )}
    </nav>
  );
}
