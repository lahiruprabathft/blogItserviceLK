import { Link, useRouter } from "@tanstack/react-router";
import { FileText, WifiOff } from "lucide-react";
import type { ReactNode } from "react";

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-md border border-dashed border-border bg-card px-6 py-12 text-center">
      <FileText className="mx-auto size-8 text-signal" aria-hidden />
      <h2 className="mt-4 text-xl font-bold">{title}</h2>
      {children && (
        <div className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{children}</div>
      )}
    </div>
  );
}

export function LoadError({ error, reset }: { error: unknown; reset?: () => void }) {
  const router = useRouter();
  const message = error instanceof Error ? error.message : "Something went wrong.";
  return (
    <div className="container-blog py-24">
      <div className="mx-auto max-w-lg rounded-md border border-border bg-card p-8 text-center">
        <WifiOff className="mx-auto size-8 text-signal" aria-hidden />
        <h1 className="mt-4 text-2xl font-bold">Articles couldn't load</h1>
        <p className="mt-2 text-sm text-muted-foreground">{message}</p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              router.invalidate();
              reset?.();
            }}
            className="editorial-button"
          >
            Try again
          </button>
          <Link
            to="/"
            className="rounded-full border border-border px-5 py-2 text-sm font-semibold hover:bg-secondary"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className="editorial-masthead border-b">
      <div className="masthead-blueprint" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className="container-blog relative py-10 sm:py-14">
        {eyebrow && (
          <p className="mb-3 font-mono text-xs font-semibold uppercase tracking-widest text-teal-200">
            {eyebrow}
          </p>
        )}
        <h1 className="max-w-4xl text-4xl font-extrabold leading-[1.05] [overflow-wrap:anywhere] md:text-6xl">
          {title}
        </h1>
        {children && (
          <div className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
            {children}
          </div>
        )}
      </div>
    </header>
  );
}
