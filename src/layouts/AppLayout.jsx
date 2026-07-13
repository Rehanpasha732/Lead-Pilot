import { useState } from "react";
import {
  NavLink,
  Link,
  Outlet,
  Navigate,
  useNavigate,
} from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  MessagesSquare,
  Settings,
  Menu,
  X,
  LogOut,
} from "lucide-react";
import { Logo } from "../components/Logo.jsx";
import { Avatar } from "../components/ui.jsx";
import { PageLoader } from "../components/states.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useBusiness } from "../lib/queries.js";
import { PLAN_META } from "../lib/mappers.js";

const navItems = [
  { to: "/app", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/app/leads", label: "Leads", icon: Users },
  { to: "/app/conversations", label: "Conversations", icon: MessagesSquare },
  { to: "/app/settings", label: "Settings", icon: Settings },
];

// business comes from AppLayout's single query — the sidebar must not
// run its own copy (its mount/unmount would re-trigger the query the
// layout's loading guard depends on).
function SidebarNav({ business, onNavigate }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const planName = PLAN_META[business?.plan]?.name;

  const handleLogout = () => {
    onNavigate?.();
    logout();
    navigate("/");
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center border-b border-slate-200 px-5">
        <Link to="/app" onClick={onNavigate}>
          <Logo size="sm" />
        </Link>
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`
            }
          >
            <item.icon size={17} />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-slate-200 p-3">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-slate-100 transition-colors cursor-pointer"
          title="Log out"
        >
          <Avatar name={business?.name || "LeadPilot"} size="sm" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-slate-900">
              {business?.name ?? "Your business"}
            </span>
            <span className="block text-xs text-slate-500">
              {planName ? `${planName} plan` : "Log out"}
            </span>
          </span>
          <LogOut size={15} className="text-slate-400" />
        </button>
      </div>
    </div>
  );
}

export default function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const businessQuery = useBusiness();

  const noBusinessYet =
    businessQuery.isError && businessQuery.error?.response?.status === 404;

  // Don't flash half-loaded screens — wait for the business check first.
  if (businessQuery.isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <PageLoader label="Loading your workspace…" />
      </div>
    );
  }

  // A logged-in user with no business belongs in onboarding, not on a
  // dashboard full of errors. (Onboarding lives outside this layout.)
  if (noBusinessYet) {
    return <Navigate to="/onboarding" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r border-slate-200 bg-white lg:block">
        <SidebarNav business={businessQuery.data} />
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
        <Link to="/app">
          <Logo size="sm" />
        </Link>
        <button
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-900/40"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-64 bg-white shadow-xl">
            <button
              className="absolute right-3 top-4 rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
            <SidebarNav
              business={businessQuery.data}
              onNavigate={() => setMobileOpen(false)}
            />
          </div>
        </div>
      )}

      <main className="lg:pl-60">
        <Outlet />
      </main>
    </div>
  );
}
