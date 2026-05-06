import { Outlet } from "react-router";
import { Sidebar } from "./Sidebar";
import { Toaster } from "sonner";
import { useEffect } from "react";
import { useRealtimeUpdates } from "../../hooks/useRealtimeUpdates";

export const DashboardLayout = () => {
  // Force dark mode
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  // Enable realtime updates simulation
  useRealtimeUpdates();

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-7xl p-8">
          <Outlet />
        </div>
      </main>
      <Toaster position="top-right" richColors />
    </div>
  );
};
