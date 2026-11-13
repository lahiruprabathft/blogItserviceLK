import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { admin, passwordProblems, tokenStore } from "@/lib/admin-api";

export const Route = createFileRoute("/admin/password")({ component: PasswordPage });

function PasswordPage() {
  const [cur, setCur] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [err, setErr] = useState("");
  const problems = next ? passwordProblems(next) : [];

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErr("");
    if (!cur) return setErr("Enter your current password.");
    if (passwordProblems(next).length) return setErr(`New password needs ${passwordProblems(next).join(", ")}.`);
    if (next !== confirm) return setErr("The new passwords don't match.");
    if (next === cur) return setErr("Choose a password different from your current one.");
    try {
      await admin.changePassword(cur, next);
      toast.success("Password changed. Please sign in again.");
      tokenStore.clear();
      window.location.assign("/admin");
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Couldn't change password");
    }
  };

  return (
    <form onSubmit={submit} noValidate className="max-w-md space-y-4">
      <h1 className="text-3xl font-bold">Change password</h1>
      <input type="password" autoComplete="current-password" value={cur} onChange={(e) => setCur(e.target.value)} placeholder="Current password" className="admin-input" maxLength={200} />
      <input type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} placeholder="New password" className="admin-input" maxLength={200} />
      {problems.length > 0 && <p className="text-xs text-muted-foreground">Needs {problems.join(", ")}.</p>}
      <input type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Repeat new password" className="admin-input" maxLength={200} />
      {err && <p role="alert" className="text-sm text-destructive">{err}</p>}
      <button className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground">Update password</button>
      <p className="text-xs text-muted-foreground">You'll be signed out on every device after changing it.</p>
    </form>
  );
}
