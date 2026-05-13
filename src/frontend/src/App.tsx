import AdminDashboardPage from "@/pages/AdminDashboardPage";
import ClientLookupPage from "@/pages/ClientLookupPage";
import ClientPortalPage from "@/pages/ClientPortalPage";
import WorkOrderFormPage from "@/pages/WorkOrderFormPage";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";

const queryClient = new QueryClient();

const rootRoute = createRootRoute({
  component: Outlet,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: ClientLookupPage,
});

const portalRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/portal",
  validateSearch: (search: Record<string, unknown>) => ({
    id: typeof search.id === "string" ? search.id : undefined,
  }),
  component: ClientPortalPage,
});

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: AdminDashboardPage,
});

const newWorkOrderRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/work-orders/new",
  component: WorkOrderFormPage,
});

const editWorkOrderRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/work-orders/$id",
  component: WorkOrderFormPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  portalRoute,
  adminRoute,
  newWorkOrderRoute,
  editWorkOrderRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
