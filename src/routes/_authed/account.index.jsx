import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { formatDate } from "@/lib/format";

export const Route = createFileRoute("/_authed/account/")({
  component: ProfilePage,
});

function ProfilePage() {
  const { user, refresh } = useAuth();
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user?.full_name) setName(user.full_name);
  }, [user]);

  const save = async (event) => {
    event.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await base44.auth.updateMe({ full_name: name.trim() });
      await refresh();
      toast.success("Profile updated");
    } catch {
      toast.error("We could not save your profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-[26px] border border-border/70 bg-card p-6">
        <p className="font-display text-xl">Personal details</p>
        <form onSubmit={save} className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              Full name
            </span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="mt-1.5 h-12 w-full rounded-2xl border border-border bg-background px-4 text-sm outline-none focus:border-accent"
            />
          </label>
          <label className="block">
            <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              Email
            </span>
            <input
              value={user?.email || ""}
              disabled
              className="mt-1.5 h-12 w-full rounded-2xl border border-border bg-secondary/50 px-4 text-sm text-muted-foreground outline-none"
            />
          </label>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="h-12 rounded-full bg-primary px-7 text-[11px] uppercase tracking-[0.16em] text-primary-foreground disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-[26px] border border-border/70 bg-card p-6">
          <p className="eyebrow">Member since</p>
          <p className="mt-2 font-display text-2xl">{formatDate(user?.created_date)}</p>
        </div>
        <div className="rounded-[26px] border border-border/70 bg-card p-6">
          <p className="eyebrow">Account type</p>
          <p className="mt-2 font-display text-2xl capitalize">{user?.role || "user"}</p>
        </div>
      </section>
    </div>
  );
}