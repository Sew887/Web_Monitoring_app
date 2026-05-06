import { createBrowserRouter } from "react-router";
import { DashboardLayout } from "./components/layouts/DashboardLayout";
import { OverviewPage } from "./pages/OverviewPage";
import { MonitorsPage } from "./pages/MonitorsPage";
import { MonitorDetailsPage } from "./pages/MonitorDetailsPage";
import { NotFoundPage } from "./pages/NotFoundPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: DashboardLayout,
    children: [
      { index: true, Component: OverviewPage },
      { path: "monitors", Component: MonitorsPage },
      { path: "monitors/:id", Component: MonitorDetailsPage },
      { path: "*", Component: NotFoundPage },
    ],
  },
]);
