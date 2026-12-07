import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  FileText,
  FolderTree,
  Image as ImageIcon,
  KeyRound,
  LayoutDashboard,
  Loader2,
  LogOut,
  Plus,
} from "lucide-react";
import { admin, tokenStore, type AdminUser } from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import { ThemeToggle } from "@/components/theme";

interface Ctx {
  user: AdminUser;
  signOut: () => Promise<void>;
}
const AuthCtx = createContext<Ctx | null>(null);
export const useAdmin = () => {
  const c = useContext(AuthCtx);
  if (!c) throw new Error("useAdmin outside AdminGate");
  return c;
};

/** Signs out locally whenever the API reports the session is gone. */
export function handleAuthError(e: unknown) {
  if (e instanceof ApiError && e.status === 401) {
    tokenStore.clear();
    window.location.assign("/admin");
  }
}

export function AdminGate({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (!tokenStore.get()) return setChecking(false);
    admin
      .me()
      .then(setUser)
      .catch(() => tokenStore.clear())
      .finally(() => setChecking(false));
  }, []);

  const signOut = useCallback(async () => {
    await admin.logout().catch(() => {});
    tokenStore.clear();
    setUser(null);
  }, []);

  if (checking)
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="size-6 animate-spin text-signal" />
      </div>
    );
  if (!user) return <LoginForm onDone={setUser} />;
  return (
    <AuthCtx.Provider value={{ user, signOut }}>
      <AdminLayout>{children}</AdminLayout>
    </AuthCtx.Provider>
  );
}

function LoginForm({ onDone }: { onDone: (u: AdminUser) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      return setError("Enter a valid email address.");
    if (password.length < 8 || password.length > 200)
      return setError("Password must be 8–200 characters.");
    setBusy(true);
    try {
      const r = await admin.login(email.trim().toLowerCase(), password);
      tokenStore.set(r.token);
      setPassword("");
      onDone(r.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="editorial-masthead flex min-h-screen items-center justify-center px-4 py-8">
      <form
        onSubmit={submit}
        noValidate
        className="w-full max-w-sm rounded-md border border-border bg-card p-8 text-card-foreground shadow-card"
      >
        <p className="font-display text-xs font-bold uppercase tracking-widest text-signal">
          ITServiceLK CMS
        </p>
        <h1 className="mt-2 text-2xl font-bold">Sign in to write</h1>
        <label className="mt-6 block text-sm font-medium" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="username"
          required
          maxLength={190}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="admin-input mt-1"
        />
        <label className="mt-4 block text-sm font-medium" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          required
          maxLength={200}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="admin-input mt-1"
        />
        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {error}
          </p>
        )}
        <button
          disabled={busy}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60"
        >
          {busy && <Loader2 className="size-4 animate-spin" />} Sign in
        </button>
        <Link
          to="/"
          className="mt-4 block text-center text-xs text-muted-foreground hover:text-signal"
        >
          ← Back to the blog
        </Link>
      </form>
    </main>
  );
}

const links = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/posts", label: "Posts", icon: FileText },
  { to: "/admin/categories", label: "Topics", icon: FolderTree },
  { to: "/admin/media", label: "Images", icon: ImageIcon },
  { to: "/admin/password", label: "Password", icon: KeyRound },
] as const;

function AdminLayout({ children }: { children: ReactNode }) {
  const { user, signOut } = useAdmin();
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-background md:grid md:grid-cols-[230px_1fr]">
      <aside className="editorial-chrome border-b md:sticky md:top-0 md:h-screen md:border-b-0 md:border-r">
        <div className="flex items-center justify-between p-5">
          <Link to="/admin" className="font-display font-extrabold">
            ITServiceLK <span className="text-teal-200">CMS</span>
          </Link>
          <ThemeToggle className="editorial-icon-button" />
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col" aria-label="CMS">
          <Link
            to="/admin/posts/new"
            className="mb-2 flex shrink-0 items-center gap-2 rounded-md bg-teal-200 px-4 py-2 text-sm font-semibold text-slate-950 hover:!text-slate-950 hover:opacity-90"
          >
            <Plus className="size-4" /> New post
          </Link>
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: l.to === "/admin" }}
              activeProps={{ className: "bg-white/15 text-white" }}
              className="flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-sm text-slate-200 hover:bg-white/10"
            >
              <l.icon className="size-4" /> {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center justify-between gap-4 border-t border-white/15 p-4 text-sm md:block">
          <div>
            <p className="font-medium">{user.name}</p>
            <p className="text-xs capitalize text-slate-300">{user.role}</p>
          </div>
          <button
            onClick={async () => {
              await signOut();
              navigate({ to: "/admin" });
            }}
            className="flex min-h-10 items-center gap-2 text-xs text-slate-200 hover:text-teal-200 md:mt-3"
          >
            <LogOut className="size-3.5" /> Sign out
          </button>
        </div>
      </aside>
      <main className="min-w-0 p-5 md:p-10">{children}</main>
    </div>
  );
}
