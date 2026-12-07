import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowUpRight, Menu, Search, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ThemeToggle } from "@/components/theme";
import { MAIN_SITE_URL, ORG_NAME } from "@/lib/config";

function Logo() {
  return (
    <Link
      to="/"
      className="shrink-0 whitespace-nowrap font-display text-lg font-extrabold tracking-tight sm:text-xl"
      aria-label="ITServiceLK Blog home"
    >
      {ORG_NAME} <span className="font-medium text-[var(--editorial-accent)]">/ Blog</span>
    </Link>
  );
}

const nav = [
  { to: "/", label: "Home" },
  { to: "/articles", label: "Articles" },
  { to: "/topics", label: "Topics" },
] as const;

export function SearchForm({
  initialQuery = "",
  onDone,
  focus = false,
}: {
  initialQuery?: string;
  onDone?: () => void;
  focus?: boolean;
}) {
  const navigate = useNavigate();
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (focus) input.current?.focus();
  }, [focus]);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const field = input.current;
    if (!field) return;
    const q = field.value.trim();
    if (q.length < 2) {
      field.setCustomValidity("Enter at least two characters.");
      field.reportValidity();
      return;
    }
    void navigate({ to: "/articles", search: { q } });
    onDone?.();
  };
  return (
    <form
      role="search"
      action="/articles"
      method="get"
      onSubmit={submit}
      className="flex min-w-0 gap-2"
    >
      <label className="min-w-0 flex-1">
        <span className="sr-only">Search articles</span>
        <input
          ref={input}
          type="search"
          name="q"
          defaultValue={initialQuery}
          onInput={(event) => event.currentTarget.setCustomValidity("")}
          required
          minLength={2}
          maxLength={100}
          placeholder="Search articles"
          className="h-11 w-full rounded-md border border-input bg-card px-3 text-sm text-foreground"
        />
      </label>
      <button type="submit" className="editorial-button">
        Search
      </button>
    </form>
  );
}

export function SiteHeader() {
  const [panel, setPanel] = useState<"menu" | "search" | null>(null);
  const searchButton = useRef<HTMLButtonElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const closePanel = () => setPanel(null);

  return (
    <header
      className="editorial-chrome sticky top-0 z-40 border-b"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !panel) return;
        closePanel();
        (panel === "search" ? searchButton : menuButton).current?.focus();
      }}
    >
      <div className="container-blog flex min-h-15 items-center justify-between gap-2 sm:gap-6">
        <Logo />
        <div className="flex shrink-0 items-center gap-1 sm:gap-3">
          <nav aria-label="Main" className="hidden items-center gap-6 md:flex">
            {nav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === "/", includeSearch: false }}
                className="editorial-nav-link"
                onClick={closePanel}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-0.5 sm:gap-1 md:border-l md:border-[var(--editorial-line)] md:pl-3">
            <button
              ref={searchButton}
              type="button"
              aria-label={panel === "search" ? "Close search" : "Open search"}
              aria-expanded={panel === "search"}
              aria-controls="blog-header-search"
              onClick={() => setPanel(panel === "search" ? null : "search")}
              className="editorial-icon-button"
            >
              {panel === "search" ? (
                <X className="size-5" aria-hidden />
              ) : (
                <Search className="size-5" aria-hidden />
              )}
            </button>
            <ThemeToggle className="editorial-icon-button" />
            <button
              ref={menuButton}
              type="button"
              aria-expanded={panel === "menu"}
              aria-controls="blog-mobile-nav"
              aria-label={panel === "menu" ? "Close menu" : "Open menu"}
              onClick={() => setPanel(panel === "menu" ? null : "menu")}
              className="editorial-icon-button md:hidden"
            >
              {panel === "menu" ? (
                <X className="size-5" aria-hidden />
              ) : (
                <Menu className="size-5" aria-hidden />
              )}
            </button>
          </div>
          <a
            href={MAIN_SITE_URL}
            className="editorial-text-link hidden border-l border-[var(--editorial-line)] pl-4 text-[var(--editorial-accent)] md:inline-flex"
          >
            Main site <ArrowUpRight className="size-4" aria-hidden />
          </a>
        </div>
      </div>
      <div
        id="blog-header-search"
        hidden={panel !== "search"}
        className="border-t border-[var(--editorial-line)]"
      >
        {panel === "search" && (
          <div className="container-blog py-3">
            <div className="ml-auto max-w-md">
              <SearchForm focus onDone={closePanel} />
            </div>
          </div>
        )}
      </div>
      <div
        id="blog-mobile-nav"
        hidden={panel !== "menu"}
        className="border-t border-[var(--editorial-line)] md:hidden"
      >
        <nav aria-label="Mobile" className="container-blog grid py-2">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={closePanel}
              className="editorial-nav-link py-3"
            >
              {item.label}
            </Link>
          ))}
          <a
            href={MAIN_SITE_URL}
            className="editorial-text-link py-3 text-[var(--editorial-accent)]"
          >
            Main site <ArrowUpRight className="size-4" aria-hidden />
          </a>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="editorial-chrome border-t">
      <div className="container-blog flex flex-col gap-4 py-6 md:flex-row md:items-center md:justify-between">
        <Logo />
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-3 text-sm">
          <Link to="/articles">Articles</Link>
          <Link to="/topics">Topics</Link>
          <a href="/rss.xml">RSS</a>
          <a href="/sitemap.xml">Sitemap</a>
          <a href={`${MAIN_SITE_URL}/contact`}>Contact</a>
        </nav>
      </div>
    </footer>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="editorial-site flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
