import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Users, Settings, FolderKanban, Calendar, Activity } from "lucide-react";
import Button from "../components/ui/Button.jsx";
import ThemeToggle from "../components/ui/ThemeToggle.jsx";
import OrgSwitcher from "../components/organizations/OrgSwitcher.jsx";
import NotificationBell from "../components/notifications/NotificationBell.jsx";
import { logoutUser } from "../features/auth/authSlice.js";

const NAV_LINKS = [
  { to: "/projects", label: "Projects", icon: FolderKanban },
  { to: "/calendar", label: "Calendar", icon: Calendar },
  { to: "/activity", label: "Activity", icon: Activity },
  { to: "/settings/team", label: "Team", icon: Users },
  { to: "/settings/organization", label: "Settings", icon: Settings },
];

export default function Dashboard() {
  const { user } = useSelector((state) => state.auth);
  const { active } = useSelector((state) => state.organizations);
  const dispatch = useDispatch();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-surface-dark">
      <header className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-semibold text-slate-900 dark:text-white">Dashboard</h1>
          <OrgSwitcher />
        </div>
        <div className="flex items-center gap-2">
          {NAV_LINKS.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
          <NotificationBell />
          <ThemeToggle />
          <Button variant="outline" onClick={() => dispatch(logoutUser())}>
            Logout
          </Button>
        </div>
      </header>
      <main className="p-6">
        <p className="text-slate-600 dark:text-slate-300">
          Welcome, <span className="font-medium">{user?.name}</span>
          {active && (
            <>
              {" "}— you're viewing <span className="font-medium">{active.name}</span>
            </>
          )}
          . Head to <Link to="/projects" className="font-medium text-primary-600 hover:underline">Projects</Link> to
          open a Kanban board, check the <Link to="/calendar" className="font-medium text-primary-600 hover:underline">Calendar</Link>, or
          browse the <Link to="/activity" className="font-medium text-primary-600 hover:underline">Activity</Link> feed.
        </p>
        {!user?.isEmailVerified && (
          <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
            Please verify your email to unlock all features.
          </div>
        )}
      </main>
    </div>
  );
}
