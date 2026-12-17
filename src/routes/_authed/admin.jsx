import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  FolderTree,
  LayoutDashboard,
  Package,
  Settings,
  ShoppingBag,
  Ticket,
  Users,
} from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/admin")({
  component: AdminLayout,
});

const LINKS = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { to: "/admin/categories", label: "Categories", icon: FolderTree },
  { to: "/admin/coupons", label: "Coupons", icon: Ticket },
  { to: "/admin/customers", label: "Customers", icon: Users },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

function AdminLayout() {
  const { user, isLoadingAuth } = useAuth();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  if (isLoadingAuth) {
    return <div className="container-x py-24 text-center text-sm text-muted-foreground">Loading…</div>;
  }

  if (user?.role !== "admin") {
    return (
      <div className="container-x py-24 text-center">
        <h1 className="display-title text-4xl">Admins only</h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
          This area manages the store. Ask the store owner to grant your account admin access.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex h-12 items-center rounded-full bg-primary px-8 text-[11px] uppercase tracking-[0.16em] text-primary-foreground"
        >
          Back to store
        </Link>
      </div>
    );
  }

  return (
    <div className="container-x py-12">
      <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
        <BarChart3 className="h-4 w-4 text-accent" /> NEXORA admin
      </div>
      <h1 className="display-title mt-3 text-[clamp(1.9rem,3.6vw,2.8rem)]">Store control room</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[220px_1fr]">
        <aside>
          <nav className="flex flex-wrap gap-2 lg:flex-col">
            {LINKS.map(({ to, label, icon: Icon }) => (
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
          </nav>
        </aside>
        <div>
          <Outlet />
        </div>
      </div>
    </div>
  );
}