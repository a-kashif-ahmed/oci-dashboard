import { NavLink } from "react-router-dom";
import { LayoutGrid, Server, Activity, ScrollText, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const items = [
  { to: "/", label: "Dashboard", icon: LayoutGrid, end: true },
  { to: "/compute", label: "Compute", icon: Server },
  { to: "/monitoring", label: "Monitoring", icon: Activity },
  { to: "/logs", label: "Logs", icon: ScrollText },
];

export default function Sidebar() {
  const { logout, username, role } = useAuth();

  return (
    <aside className="w-60 shrink-0 bg-console-panel border-r border-console-border flex flex-col h-screen sticky top-0">
      <div className="px-5 py-5 border-b border-console-border">
        <p className="font-mono text-console-cyan text-xs tracking-widest">OCI // CONSOLE</p>
        <p className="text-sm text-slate-400 mt-1">Cloud Management Platform</p>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {items.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                isActive
                  ? "bg-console-accent/10 text-console-accent border border-console-accent/30"
                  : "text-slate-400 hover:text-slate-100 hover:bg-white/5 border border-transparent"
              }`
            }
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-4 py-4 border-t border-console-border">
        <p className="text-xs text-slate-500">Signed in as</p>
        <p className="text-sm font-medium text-slate-200">{username}</p>
        <p className="text-xs text-console-cyan uppercase tracking-wide">{role}</p>
        <button
          onClick={logout}
          className="mt-3 flex items-center gap-2 text-xs text-slate-400 hover:text-console-accent transition-colors"
        >
          <LogOut size={14} /> Sign out
        </button>
      </div>
    </aside>
  );
}
