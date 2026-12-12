import { useState } from "react";
import { NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import { LayoutDashboard, BookOpen, ListChecks, TrendingUp, UserRound, Plus, LogOut, Menu, X } from "lucide-react";
import Logo from "./Logo";
import Button from "../ui/Button";
import { useAuth } from "../../context/AuthContext";
import { cx } from "../../lib/utils";

const links = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/experiences", label: "My Experiences", icon: BookOpen },
  { to: "/plans", label: "My Action Plans", icon: ListChecks },
  { to: "/progress", label: "My Progress", icon: TrendingUp },
  { to: "/profile", label: "My Profile", icon: UserRound },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const sidebar = (
    <div className="flex h-full flex-col gap-4 p-4">
      <Logo to="/dashboard" />
      <Button to="/experiences/new" icon={Plus} className="w-full" onClick={() => setOpen(false)}>
        New experience
      </Button>
      <nav className="flex flex-col gap-1" aria-label="App">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to} to={to} onClick={() => setOpen(false)}
            className={({ isActive }) =>
              cx(
                "flex items-center gap-3  border px-3 py-2 text-[0.85rem] font-medium transition-colors",
                isActive || (to === "/experiences" && location.pathname.startsWith("/experiences/") && !location.pathname.startsWith("/experiences/new"))
                  ? "border-frame bg-frame text-ink-900"
                  : "border-transparent text-muted hover:border-frame hover:bg-zest/40 hover:text-paper"
              )
            }
          >
            <Icon size={16} /> {label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto space-y-3 border-t border-line pt-4">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{user?.name}</p>
          <p className="truncate font-mono text-[0.68rem] text-faint">{user?.email}</p>
        </div>
        <Button
          variant="ghost" size="sm" icon={LogOut} className="w-full justify-start"
          onClick={() => { logout(); navigate("/"); }}
        >
          Log out
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="sticky top-0 hidden h-screen p-3 lg:block">
        <div className="nf-card h-full overflow-y-auto bg-ink-900/85 backdrop-blur">{sidebar}</div>
      </aside>

      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-ink-900/90 px-4 backdrop-blur lg:hidden">
        <Logo to="/dashboard" />
        <button aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((o) => !o)} className=" p-2 text-muted hover:bg-ink-800">
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {open && (
        <div className="fixed inset-0 top-14 z-20 overflow-y-auto bg-ink-900 lg:hidden">{sidebar}</div>
      )}

      <main className="min-w-0 px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
        <div className={cx("mx-auto", location.pathname === "/dashboard" ? "max-w-7xl" : "max-w-5xl")}><Outlet /></div>
      </main>
    </div>
  );
}
