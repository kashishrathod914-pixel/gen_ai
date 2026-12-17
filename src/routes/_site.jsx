import { createFileRoute, Outlet } from "@tanstack/react-router";
import Layout from "@/components/layout/Layout";
import { StoreProvider } from "@/lib/store";

export const Route = createFileRoute("/_site")({
  component: SiteLayout,
});

function SiteLayout() {
  return (
    <StoreProvider>
      <Layout>
        <Outlet />
      </Layout>
    </StoreProvider>
  );
}