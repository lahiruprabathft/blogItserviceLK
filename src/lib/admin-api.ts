import { apiFetch, type Category, type Media, type Paginated, type PostSummary } from "./api";

const KEY = "itslk_admin_token";

export interface AdminUser { id: number; name: string; email: string; role: "admin" | "editor"; bio: string | null; avatarUrl: string | null }

/** Token lives in sessionStorage so it is dropped when the browser closes. */
export const tokenStore = {
  get: () => (typeof window === "undefined" ? null : sessionStorage.getItem(KEY)),
  set: (t: string) => sessionStorage.setItem(KEY, t),
  clear: () => sessionStorage.removeItem(KEY),
};

function authed<T>(path: string, init: RequestInit = {}) {
  const t = tokenStore.get();
  const isForm = init.body instanceof FormData;
  return apiFetch<T>(path, {
    ...init,
    headers: { ...(isForm ? {} : { "Content-Type": "application/json" }), ...(t ? { Authorization: `Bearer ${t}` } : {}), ...init.headers },
  }, isForm ? 60_000 : 15_000);
}

export interface AdminPost extends PostSummary {
  contentHtml: string;
  metaTitle: string | null;
  metaDescription: string | null;
  canonicalUrl: string | null;
  focusKeyword: string | null;
  coverMediaId: number | null;
  categoryId: number | null;
}

export interface PostInput {
  title: string;
  slug: string;
  excerpt: string;
  contentHtml: string;
  coverMediaId: number | null;
  categoryId: number | null;
  tags: string[];
  status: "draft" | "published";
  featured: boolean;
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  focusKeyword: string;
  publishedAt: string | null;
}

export const admin = {
  login: (email: string, password: string) =>
    apiFetch<{ token: string; user: AdminUser }>("/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) }),
  me: () => authed<{ user: AdminUser }>("/auth/me").then((r) => r.user),
  logout: () => authed<void>("/auth/logout", { method: "POST" }),
  changePassword: (currentPassword: string, newPassword: string) =>
    authed<void>("/auth/change-password", { method: "POST", body: JSON.stringify({ currentPassword, newPassword }) }),
  stats: () => authed<{ data: { published: number; drafts: number; total: number; categories: number; media: number } }>("/admin/stats").then((r) => r.data),
  posts: (p: { page: number; status?: string; q?: string }) => {
    const s = new URLSearchParams({ page: String(p.page), limit: "20" });
    if (p.status) s.set("status", p.status);
    if (p.q) s.set("q", p.q);
    return authed<Paginated<PostSummary>>(`/admin/posts?${s}`);
  },
  post: (id: number) => authed<{ data: AdminPost }>(`/admin/posts/${id}`).then((r) => r.data),
  createPost: (b: PostInput) => authed<{ data: { id: number } }>("/admin/posts", { method: "POST", body: JSON.stringify(b) }).then((r) => r.data),
  updatePost: (id: number, b: PostInput) => authed<{ data: { id: number } }>(`/admin/posts/${id}`, { method: "PUT", body: JSON.stringify(b) }).then((r) => r.data),
  deletePost: (id: number) => authed<void>(`/admin/posts/${id}`, { method: "DELETE" }),
  categories: () => authed<{ data: Category[] }>("/admin/categories").then((r) => r.data),
  saveCategory: (b: { name: string; slug: string; description: string }, id?: number) =>
    authed<{ data: Category }>(id ? `/admin/categories/${id}` : "/admin/categories", { method: id ? "PUT" : "POST", body: JSON.stringify(b) }).then((r) => r.data),
  deleteCategory: (id: number) => authed<void>(`/admin/categories/${id}`, { method: "DELETE" }),
  media: (page = 1) => authed<{ data: Media[] }>(`/admin/media?page=${page}`).then((r) => r.data),
  upload: (file: File, alt = "") => {
    const fd = new FormData();
    fd.append("file", file);
    if (alt) fd.append("alt", alt);
    return authed<{ data: Media }>("/admin/media", { method: "POST", body: fd }).then((r) => r.data);
  },
  updateMediaAlt: (id: number, alt: string) => authed<void>(`/admin/media/${id}`, { method: "PATCH", body: JSON.stringify({ alt }) }),
  deleteMedia: (id: number) => authed<void>(`/admin/media/${id}`, { method: "DELETE" }),
};

/** Mirrors the server's password policy. */
export function passwordProblems(p: string) {
  const out: string[] = [];
  if (p.length < 12) out.push("at least 12 characters");
  if (!/[a-z]/.test(p)) out.push("a lowercase letter");
  if (!/[A-Z]/.test(p)) out.push("an uppercase letter");
  if (!/\d/.test(p)) out.push("a number");
  if (!/[^A-Za-z0-9]/.test(p)) out.push("a symbol");
  return out;
}
