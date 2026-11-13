import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowUpRight, Menu, Rss, Search, X } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { ThemeToggle } from "@/components/theme";
import { MAIN_SITE_URL, ORG_NAME, SITE_TAGLINE } from "@/lib/config";

function Logo() {
  return (
    <Link to="/" className="group flex items-center gap-2.5" aria-label="ITServiceLK Blog home">
      <span className="grid size-9 place-items-center rounded-lg bg-primary font-display text-sm font-extrabold text-primary-foreground transition-transform group-hover:-rotate-6">
        IT
      </span>
      <span className="font-display text-lg font-bold leading-none tracking-tight">
        {ORG_NAME}
        <span className="text-signal">/</span>
        <span className="font-medium text-muted-foreground">blog</span>
      </span>
    </Link>
  );
}

const nav = [
  { to: "/", label: "Home" },
  { to: "/articles", label: "Articles" },
  { to: "/topics", label: "Topics" },
] as const;

function SearchForm({ onDone }: { onDone?: () => void }) {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    if (term.length < 2) return;
    navigate({ to: "/articles", search: { q: term } });
    onDone?.();
  };
  return (
    <form role="search" onSubmit={submit} className="relative">
      <label htmlFor="site-search" className="sr-only">Search articles</label>
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <input
        id="site-search"
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        minLength={2}
        maxLength={100}
        placeholder="Search articles…"
        className="h-9 w-full rounded-full border border-border bg-card pl-9 pr-4 text-sm outline-none transition focus:border-signal md:w-56"
      />
    </form>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="container-blog flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.to === "/" }}
              className="rounded-full px-3.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground data-[status=active]:bg-secondary data-[status=active]:text-foreground"
            >
              {n.label}
            </Link>
          ))}
          <a href={MAIN_SITE_URL} className="inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
            Main site <ArrowUpRight className="size-3.5" aria-hidden />
          </a>
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <SearchForm />
          <ThemeToggle />
        </div>
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-card"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>
      {open && (
        <div id="mobile-nav" className="border-t border-border bg-background md:hidden">
          <div className="container-blog flex flex-col gap-1 py-4">
            <SearchForm onDone={() => setOpen(false)} />
            {nav.map((n) => (
              <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 font-medium hover:bg-secondary">
                {n.label}
              </Link>
            ))}
            <a href={MAIN_SITE_URL} className="rounded-lg px-3 py-2.5 font-medium hover:bg-secondary">Main site ↗</a>
          </div>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-24 border-t border-border bg-secondary/40">
      <div className="container-blog grid gap-10 py-14 md:grid-cols-[1.5fr_1fr_1fr]">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">{SITE_TAGLINE}</p>
          <a href="/rss.xml" className="inline-flex items-center gap-2 text-sm font-medium text-signal hover:underline">
            <Rss className="size-4" aria-hidden /> Subscribe via RSS
          </a>
        </div>
        <nav aria-label="Blog">
          <h2 className="mb-3 font-sans text-xs font-semibold uppercase tracking-widest text-muted-foreground">Blog</h2>
          <ul className="space-y-2 text-sm">
            <li><Link to="/" className="hover:text-signal">Latest</Link></li>
            <li><Link to="/articles" className="hover:text-signal">All articles</Link></li>
            <li><Link to="/topics" className="hover:text-signal">Topics</Link></li>
            <li><a href="/sitemap.xml" className="hover:text-signal">Sitemap</a></li>
          </ul>
        </nav>
        <nav aria-label="Company">
          <h2 className="mb-3 font-sans text-xs font-semibold uppercase tracking-widest text-muted-foreground">{ORG_NAME}</h2>
          <ul className="space-y-2 text-sm">
            <li><a href={MAIN_SITE_URL} className="hover:text-signal">Main website</a></li>
            <li><a href={`${MAIN_SITE_URL}/contact`} className="hover:text-signal">Contact us</a></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-border">
        <div className="container-blog flex flex-col justify-between gap-2 py-5 text-xs text-muted-foreground sm:flex-row">
          <p>© {year} {ORG_NAME}. All rights reserved.</p>
          <p>Made in Sri Lanka</p>
        </div>
      </div>
    </footer>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only z-50 rounded bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
