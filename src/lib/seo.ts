import { SITE_NAME, absoluteUrl } from "./config";
import type { Media } from "./api";

interface SeoInput {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  image?: Media | null;
  noindex?: boolean;
  canonical?: string | null;
  article?: { publishedAt?: string | null | undefined; updatedAt?: string | undefined; section?: string | undefined; tags?: string[] | undefined; author?: string | undefined };
}

/** Pick a share-sized (~1200px) rendition of an uploaded image. */
export function shareImage(m?: Media | null) {
  if (!m) return null;
  const v = m.variants.find((x) => x.width >= 1200) ?? m.variants[m.variants.length - 1];
  return { url: v?.url ?? m.url, width: v?.width ?? m.width, height: Math.round(((v?.width ?? m.width) * m.height) / m.width) };
}

export function clip(text: string, max: number) {
  const t = text.replace(/\s+/g, " ").trim();
  return t.length <= max ? t : `${t.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

/** Full head() payload: title, description, Open Graph, Twitter, canonical. */
export function seo(i: SeoInput) {
  const title = i.title.includes(SITE_NAME) ? i.title : `${i.title} | ${SITE_NAME}`;
  const description = clip(i.description, 160);
  const url = i.canonical || absoluteUrl(i.path);
  const img = shareImage(i.image);
  const meta: Record<string, string>[] = [
    { title },
    { name: "description", content: description },
    { name: "robots", content: i.noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large, max-snippet:-1" },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:locale", content: "en_US" },
    { property: "og:type", content: i.type ?? "website" },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
  ];
  if (img) {
    meta.push(
      { property: "og:image", content: img.url },
      { property: "og:image:width", content: String(img.width) },
      { property: "og:image:height", content: String(img.height) },
      { property: "og:image:alt", content: i.image?.alt || i.title },
      { name: "twitter:image", content: img.url },
    );
  }
  if (i.article) {
    if (i.article.publishedAt) meta.push({ property: "article:published_time", content: i.article.publishedAt });
    if (i.article.updatedAt) meta.push({ property: "article:modified_time", content: i.article.updatedAt });
    if (i.article.section) meta.push({ property: "article:section", content: i.article.section });
    if (i.article.author) meta.push({ name: "author", content: i.article.author });
    for (const t of i.article.tags ?? []) meta.push({ property: "article:tag", content: t });
  }
  return { meta, links: [{ rel: "canonical", href: url }] };
}

export const jsonLd = (data: unknown) => ({ type: "application/ld+json", children: JSON.stringify(data) });
