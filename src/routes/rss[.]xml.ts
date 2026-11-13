import { createFileRoute } from "@tanstack/react-router";
import { fetchFeed } from "@/lib/api";
import { SITE_DESCRIPTION, SITE_NAME, absoluteUrl } from "@/lib/config";

const esc = (s: string) => s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]!);

export const Route = createFileRoute("/rss.xml")({
  server: {
    handlers: {
      GET: async () => {
        let posts: Awaited<ReturnType<typeof fetchFeed>>["posts"] = [];
        try {
          posts = (await fetchFeed()).posts.slice(0, 50);
        } catch {
          /* serve empty channel */
        }
        const items = posts
          .map((p) => {
            const link = absoluteUrl(`/articles/${p.slug}`);
            return `<item><title>${esc(p.title)}</title><link>${link}</link><guid isPermaLink="true">${link}</guid><description>${esc(p.excerpt)}</description><pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate></item>`;
          })
          .join("\n");
        const body = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${esc(SITE_NAME)}</title><link>${absoluteUrl("/")}</link><description>${esc(SITE_DESCRIPTION)}</description><language>en</language><atom:link href="${absoluteUrl("/rss.xml")}" rel="self" type="application/rss+xml"/>\n${items}\n</channel></rss>`;
        return new Response(body, { headers: { "content-type": "application/rss+xml; charset=utf-8", "cache-control": "public, max-age=1800" } });
      },
    },
  },
});
