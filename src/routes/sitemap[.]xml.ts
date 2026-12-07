import { createFileRoute } from "@tanstack/react-router";
import { absoluteUrl } from "@/lib/config";
import { escapeXml, feedUnavailable, readPublicFeed } from "@/lib/public-feed";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const result = await readPublicFeed().catch(() => null);
        if (!result) return feedUnavailable();

        const { data, stale } = result;
        const urls = new Map<string, string | undefined>([
          ["/", undefined],
          ["/articles", undefined],
          ["/topics", undefined],
        ]);
        for (const post of data.posts)
          urls.set(`/articles/${encodeURIComponent(post.slug)}`, post.updatedAt);
        for (const category of data.categories)
          urls.set(`/category/${encodeURIComponent(category.slug)}`, category.updatedAt);
        for (const tag of data.tags) urls.set(`/tag/${encodeURIComponent(tag.slug)}`, undefined);

        const items = Array.from(urls, ([path, lastModified]) => {
          const timestamp = lastModified ? Date.parse(lastModified) : NaN;
          const lastmod = Number.isFinite(timestamp)
            ? `<lastmod>${new Date(timestamp).toISOString()}</lastmod>`
            : "";
          return `<url><loc>${escapeXml(absoluteUrl(path))}</loc>${lastmod}</url>`;
        });
        return new Response(
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items.join("\n")}\n</urlset>`,
          {
            headers: {
              "content-type": "application/xml; charset=utf-8",
              "cache-control": `public, max-age=${stale ? 60 : 600}`,
            },
          },
        );
      },
    },
  },
});
