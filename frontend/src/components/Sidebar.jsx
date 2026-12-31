import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ScanLine,
  Files,
  History,
  BarChart3,
  Mail,
  Settings,
  X,
} from "lucide-react";
import InboxAegisLogo from "./InboxAegisLogo";

const menuItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Email Scanner", path: "/scanner", icon: ScanLine },
  { name: "Bulk Scanner", path: "/bulk", icon: Files },
  { name: "Detection History", path: "/history", icon: History },
  { name: "Model Performance", path: "/performance", icon: BarChart3 },
  { name: "Gmail Integration", path: "/gmail", icon: Mail },
  { name: "Settings", path: "/settings", icon: Settings },
];

export default function Sidebar({ isOpen = false, onClose }) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/70 backdrop-blur-xs lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0 transform transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <InboxAegisLogo size={38} />

            <div className="min-w-0">
              <h1 className="font-bold text-xl tracking-tight leading-tight">
                <span className="text-white">Inbox</span>
                <span className="text-emerald-400">Aegis</span>
              </h1>
              <p className="text-xs text-slate-400 truncate">
                AI-Powered Email Security
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="lg:hidden text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
          >
            <X size={20} />
          </button>
        </div>

        <p className="px-6 mt-2 mb-3 text-xs text-slate-500 uppercase tracking-wider">
          Workspace
        </p>

        <nav className="px-3 space-y-2">
          {menuItems.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition ${
                  isActive
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white border border-transparent"
                }`
              }
            >
              <Icon size={20} />
              {name}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto p-5">
          <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-4">
            <p className="text-emerald-400 text-sm font-semibold">
              InboxAegis Shield
            </p>
            <p className="text-xs text-slate-400 mt-2">
              Smart Detection. Stronger Protection.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
