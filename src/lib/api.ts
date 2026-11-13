import { queryOptions } from "@tanstack/react-query";
import { API_URL, POSTS_PER_PAGE } from "./config";

/* ---------------- Types (mirror api-server/API.md) ---------------- */
export interface Media {
  id: number;
  url: string;
  width: number;
  height: number;
  alt: string;
  srcset: string;
  variants: { width: number; url: string }[];
}
export interface CategoryRef { id: number; name: string; slug: string }
export interface Category extends CategoryRef { description: string | null; postCount?: number }
export interface Tag { id: number; name: string; slug: string; postCount?: number }
export interface Author { id: number; name: string; bio: string | null; avatarUrl: string | null }
export interface PostSummary {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  status: "draft" | "published";
  featured: boolean;
  readingMinutes: number;
  publishedAt: string | null;
  updatedAt: string;
  createdAt: string;
  category: CategoryRef | null;
  author: Author;
  cover: Media | null;
  tags?: Tag[];
}
export interface PostDetail extends PostSummary {
  contentHtml: string;
  seo: { metaTitle: string | null; metaDescription: string | null; canonicalUrl: string | null; focusKeyword: string | null };
}
export interface PostPage {
  data: PostDetail;
  related: PostSummary[];
  prev: { title: string; slug: string } | null;
  next: { title: string; slug: string } | null;
}
export interface Paginated<T> { data: T[]; meta: { page: number; limit: number; total: number; totalPages: number } }
export interface FeedData {
  posts: { title: string; slug: string; excerpt: string; publishedAt: string; updatedAt: string }[];
  categories: { slug: string; updatedAt: string }[];
  tags: { slug: string }[];
}

export class ApiError extends Error {
  constructor(public status: number, message: string, public details?: { field: string; message: string }[]) {
    super(message);
  }
}

/** Low-level JSON fetch with timeout and consistent error shape. */
export async function apiFetch<T>(path: string, init: RequestInit = {}, timeoutMs = 10_000): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { ...init, signal: ctrl.signal, headers: { Accept: "application/json", ...init.headers } });
  } catch {
    throw new ApiError(0, "Can't reach the blog server right now. Please try again shortly.");
  } finally {
    clearTimeout(timer);
  }
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, body?.error || `Request failed (${res.status})`, body?.details);
  return body as T;
}

const qs = (params: Record<string, string | number | undefined | null>) => {
  const s = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== "") s.set(k, String(v));
  const out = s.toString();
  return out ? `?${out}` : "";
};

/* ---------------- Public query options ---------------- */
export interface PostListParams { page?: number | undefined; limit?: number | undefined; category?: string | undefined; tag?: string | undefined; q?: string | undefined; featured?: boolean | undefined }

export const postsQuery = (p: PostListParams = {}) =>
  queryOptions({
    queryKey: ["posts", p],
    queryFn: () =>
      apiFetch<Paginated<PostSummary>>(
        `/posts${qs({ page: p.page ?? 1, limit: p.limit ?? POSTS_PER_PAGE, category: p.category, tag: p.tag, q: p.q, featured: p.featured === undefined ? undefined : String(p.featured) })}`,
      ),
    staleTime: 60_000,
  });

export const postQuery = (slug: string) =>
  queryOptions({
    queryKey: ["post", slug],
    queryFn: () => apiFetch<PostPage>(`/posts/${encodeURIComponent(slug)}`),
    staleTime: 120_000,
  });

export const categoriesQuery = () =>
  queryOptions({
    queryKey: ["categories"],
    queryFn: () => apiFetch<{ data: Category[] }>("/categories").then((r) => r.data),
    staleTime: 300_000,
  });

export const categoryQuery = (slug: string) =>
  queryOptions({
    queryKey: ["category", slug],
    queryFn: () => apiFetch<{ data: Category }>(`/categories/${encodeURIComponent(slug)}`).then((r) => r.data),
    staleTime: 300_000,
  });

export const tagsQuery = () =>
  queryOptions({
    queryKey: ["tags"],
    queryFn: () => apiFetch<{ data: Tag[] }>("/tags").then((r) => r.data),
    staleTime: 300_000,
  });

export const tagQuery = (slug: string) =>
  queryOptions({
    queryKey: ["tag", slug],
    queryFn: () => apiFetch<{ data: Tag }>(`/tags/${encodeURIComponent(slug)}`).then((r) => r.data),
    staleTime: 300_000,
  });

export const fetchFeed = () => apiFetch<{ data: FeedData }>("/feed").then((r) => r.data);
