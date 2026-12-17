import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { LogOut, MapPin, Package, ShieldCheck, User } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/account")({
  component: AccountLayout,
});

const TABS = [
  { to: "/account", label: "Profile", icon: User },
  { to: "/account/orders", label: "Orders", icon: Package },
  { to: "/account/addresses", label: "Addresses", icon: MapPin },
];

function AccountLayout() {
  const { user, logout } = useAuth();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <div className="container-x py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">My account</p>
          <h1 className="display-title mt-3 text-[clamp(2rem,4vw,3rem)]">
            Hello, {user?.full_name?.split(" ")[0] || "there"}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => logout()}
          className="flex h-11 items-center gap-2 rounded-full border border-border px-5 text-[11px] uppercase tracking-[0.14em] hover:border-primary"
        >
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[220px_1fr]">
        <aside>
          <nav className="flex flex-wrap gap-2 lg:flex-col">
            {TABS.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className={cn(
                  "flex h-11 items-center gap-2 rounded-full px-4 text-[11px] uppercase tracking-[0.14em] transition-colors",
                  pathname === to
                    ? "bg-primary text-primary-foreground"
                    : "border border-border hover:border-primary"
                )}
              >
                <Icon className="h-4 w-4" /> {label}
              </Link>
            ))}
            {user?.role === "admin" && (
              <Link
                to="/admin"
                className="flex h-11 items-center gap-2 rounded-full border border-accent/60 px-4 text-[11px] uppercase tracking-[0.14em] text-accent-foreground hover:border-accent"
              >
                <ShieldCheck className="h-4 w-4" /> Admin panel
              </Link>
            )}
          </nav>
        </aside>
        <div>
          <Outlet />
        </div>
      </div>
    </div>
  );
}