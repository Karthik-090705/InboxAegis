import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { Menu } from "lucide-react";
import Sidebar from "../components/Sidebar";
import { checkHealth } from "../services/api";

export default function MainLayout() {
  const [status, setStatus] = useState("Checking");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const check = async () => {
      try {
        await checkHealth();
        setStatus("Online");
      } catch {
        setStatus("Offline");
      }
    };

    check();

    const interval = setInterval(check, 30000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-950">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="border-b border-slate-800 px-4 sm:px-6 py-4 flex justify-between items-center bg-slate-950/90">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden text-slate-300 hover:text-white p-1.5 rounded-lg border border-slate-800 hover:bg-slate-800"
            >
              <Menu size={20} />
            </button>

            <p className="text-slate-400 text-sm truncate">
              <span className="font-semibold text-white">Inbox</span>
              <span className="font-semibold text-emerald-400">Aegis</span>
              <span className="hidden sm:inline text-slate-500">
                {" "}
                — AI-Powered Email Security
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                status === "Online"
                  ? "bg-emerald-400"
                  : status === "Offline"
                  ? "bg-red-400"
                  : "bg-amber-400"
              }`}
            />

            <span className="text-sm text-slate-200">
              API {status}
            </span>
          </div>
        </header>

        <main className="p-2 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
