import { createFileRoute } from "@tanstack/react-router";
import { fetchFeed } from "@/lib/api";
import { absoluteUrl } from "@/lib/config";

const esc = (s: string) => s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]!);

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const urls: { loc: string; lastmod?: string; priority: string }[] = [
          { loc: absoluteUrl("/"), priority: "1.0" },
          { loc: absoluteUrl("/articles"), priority: "0.8" },
          { loc: absoluteUrl("/topics"), priority: "0.6" },
        ];
        try {
          const feed = await fetchFeed();
          feed.posts.forEach((p) => urls.push({ loc: absoluteUrl(`/articles/${p.slug}`), lastmod: p.updatedAt, priority: "0.9" }));
          feed.categories.forEach((c) => urls.push({ loc: absoluteUrl(`/category/${c.slug}`), lastmod: c.updatedAt, priority: "0.6" }));
          feed.tags.forEach((t) => urls.push({ loc: absoluteUrl(`/tag/${t.slug}`), priority: "0.4" }));
        } catch {
          /* API unreachable: still serve the static pages */
        }
        const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
          .map((u) => `<url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${new Date(u.lastmod).toISOString()}</lastmod>` : ""}<priority>${u.priority}</priority></url>`)
          .join("\n")}\n</urlset>`;
        return new Response(body, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } });
      },
    },
  },
});
