import { Outlet, useNavigate } from "react-router";
import { useEffect } from "react";
import { useAuthStore } from "../stores/authStore";
import Sidebar from "../components/Sidebar";
import TaskDetailsSidebar from "../components/TaskDetailsSidebar";

export default function AppLayout() {
  const { token, _hasHydrated } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (_hasHydrated && !token) {
      navigate("/login");
    }
  }, [_hasHydrated, token, navigate]);

  if (!_hasHydrated) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-12 w-12 bg-primary/20 rounded-xl mb-4" />
          <div className="h-4 w-24 bg-muted rounded" />
        </div>
      </div>
    );
  }

  if (!token) return null;

  return (
    <div className="flex h-screen bg-background overflow-hidden relative">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Background blobs for aesthetic */}
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none" />

        <div className="flex-1 overflow-y-auto px-8 py-10 relative z-10">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </div>
      </main>
      <TaskDetailsSidebar />
    </div>
  );
}
