import { Link, useRouter } from "@tanstack/react-router";
import { FileText, WifiOff } from "lucide-react";
import type { ReactNode } from "react";

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="bg-grid rounded-2xl border border-dashed border-border px-6 py-16 text-center">
      <FileText className="mx-auto size-8 text-signal" aria-hidden />
      <h2 className="mt-4 text-xl font-bold">{title}</h2>
      {children && <div className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{children}</div>}
    </div>
  );
}

export function LoadError({ error, reset }: { error: unknown; reset?: () => void }) {
  const router = useRouter();
  const message = error instanceof Error ? error.message : "Something went wrong.";
  return (
    <div className="container-blog py-24">
      <div className="mx-auto max-w-lg rounded-2xl border border-border bg-card p-10 text-center shadow-card">
        <WifiOff className="mx-auto size-8 text-signal" aria-hidden />
        <h1 className="mt-4 text-2xl font-bold">Articles couldn't load</h1>
        <p className="mt-2 text-sm text-muted-foreground">{message}</p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => { router.invalidate(); reset?.(); }}
            className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            Try again
          </button>
          <Link to="/" className="rounded-full border border-border px-5 py-2 text-sm font-semibold hover:bg-secondary">Home</Link>
        </div>
      </div>
    </div>
  );
}

export function PageHeader({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <header className="bg-grid border-b border-border">
      <div className="container-blog py-14 md:py-20">
        {eyebrow && <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-signal">{eyebrow}</p>}
        <h1 className="max-w-3xl text-4xl font-extrabold leading-[1.05] md:text-6xl">{title}</h1>
        {children && <div className="mt-4 max-w-2xl text-lg text-muted-foreground">{children}</div>}
      </div>
    </header>
  );
}
