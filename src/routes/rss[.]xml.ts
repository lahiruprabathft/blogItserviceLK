import { createFileRoute } from "@tanstack/react-router";
import { SITE_DESCRIPTION, SITE_NAME, absoluteUrl } from "@/lib/config";
import { escapeXml, feedUnavailable, readPublicFeed } from "@/lib/public-feed";

export const Route = createFileRoute("/rss.xml")({
  server: {
    handlers: {
      GET: async () => {
        const result = await readPublicFeed().catch(() => null);
        if (!result) return feedUnavailable();

        const items = result.data.posts.slice(0, 50).map((post) => {
          const link = escapeXml(absoluteUrl(`/articles/${encodeURIComponent(post.slug)}`));
          const timestamp = Date.parse(post.publishedAt);
          const pubDate = Number.isFinite(timestamp)
            ? `<pubDate>${new Date(timestamp).toUTCString()}</pubDate>`
            : "";
          return `<item><title>${escapeXml(post.title)}</title><link>${link}</link><guid isPermaLink="true">${link}</guid><description>${escapeXml(post.excerpt)}</description>${pubDate}</item>`;
        });
        const body = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${escapeXml(SITE_NAME)}</title><link>${escapeXml(absoluteUrl("/"))}</link><description>${escapeXml(SITE_DESCRIPTION)}</description><language>en</language><atom:link href="${escapeXml(absoluteUrl("/rss.xml"))}" rel="self" type="application/rss+xml"/>\n${items.join("\n")}\n</channel></rss>`;
        return new Response(body, {
          headers: {
            "content-type": "application/rss+xml; charset=utf-8",
            "cache-control": `public, max-age=${result.stale ? 60 : 600}`,
          },
        });
      },
    },
  },
});
