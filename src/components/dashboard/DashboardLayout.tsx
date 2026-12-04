import { useEffect, useState } from "react";
import { Outlet, useLocation, Link, useNavigate } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { Moon, Sun, Bell, LogOut, LayoutDashboard, Users, CalendarCheck, PhoneCall, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useTheme } from "next-themes";
import { useAuth } from "@/hooks/use-auth";
import { signOutDemo } from "@/lib/demo-auth";
import {
  DEMO_DATA_EVENT,
  getDemoCalls,
  getDemoLeads,
  getDemoViewings,
  toggleDemoViewingStatus,
  type DemoViewing,
} from "@/lib/demo-data";

const pageTitles: Record<string, string> = {
  "/dashboard": "Overview",
  "/dashboard/leads": "Leads",
  "/dashboard/calls": "Call Center",
  "/dashboard/calendar": "Viewings",
  "/dashboard/insights": "AI Insights",
  "/dashboard/listings": "Listings",
};

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="h-8 w-8"
      aria-label="Toggle theme"
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  );
}

interface AlertItem {
  id: string;
  category: "today" | "urgent";
  title: string;
  detail: string;
  badge: string;
  href: string;
  viewingId?: string;
  isPendingViewing?: boolean;
}

function todayYmd(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function buildLiveAlerts(viewings: DemoViewing[]): AlertItem[] {
  const today = todayYmd();
  const leads = getDemoLeads();
  const calls = getDemoCalls();

  const viewingAlerts: AlertItem[] = viewings.slice(0, 3).map((v) => ({
    id: `v-${v.id}`,
    category: v.date === today ? "today" : "urgent",
    title: `${v.day} — ${v.buyer}`,
    detail: v.property,
    badge: v.status,
    href: "/dashboard/calendar",
    viewingId: v.id,
    isPendingViewing: v.status === "Pending",
  }));

  const urgentLeadAlerts: AlertItem[] = leads
    .filter((l) => l.status === "Negotiating" || calls.some((c) => c.lead_id === l.id && c.sentiment === "Negative"))
    .slice(0, 2)
    .map((l) => ({
      id: `l-${l.id}`,
      category: "urgent",
      title: `Follow up: ${l.name}`,
      detail: [l.status, l.location, l.budget].filter(Boolean).join(" · "),
      badge: "Urgent",
      href: `/dashboard/calls?lead=${encodeURIComponent(l.id)}`,
    }));

  return [...viewingAlerts, ...urgentLeadAlerts];
}

function NotificationsMenu() {
  const [filter, setFilter] = useState<"all" | "today" | "urgent">("all");
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [readAll, setReadAll] = useState(false);
  const [alerts, setAlerts] = useState<AlertItem[]>(() => buildLiveAlerts(getDemoViewings()));

  useEffect(() => {
    const sync = () => {
      setAlerts(buildLiveAlerts(getDemoViewings()));
      setReadAll(false);
    };
    window.addEventListener(DEMO_DATA_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(DEMO_DATA_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const activeAlerts = alerts.filter((a) => !dismissedIds.includes(a.id));
  const visibleAlerts = activeAlerts.filter((a) => filter === "all" || a.category === filter);
  const unreadCount = readAll ? 0 : activeAlerts.length;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 relative"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center ring-2 ring-card">
              {unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[340px] sm:w-[380px] p-0">
        <div className="px-3.5 py-2.5 border-b border-border space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-foreground">Today & Urgent Reminders</span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => setReadAll(true)}
                className="text-[11px] text-primary hover:underline"
              >
                Mark all read
              </button>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            {(["all", "today", "urgent"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium capitalize transition-colors border ${
                  filter === tab
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="max-h-[320px] overflow-y-auto divide-y divide-border/50">
          {visibleAlerts.length === 0 ? (
            <div className="py-8 text-center text-xs text-muted-foreground">
              You're all caught up for {filter === "today" ? "today" : "now"}.
            </div>
          ) : (
            visibleAlerts.map((item) => (
              <div
                key={item.id}
                className="px-3.5 py-2.5 hover:bg-muted/30 transition-colors flex items-start justify-between gap-2.5"
              >
                <Link to={item.href} className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="text-xs font-medium text-foreground truncate">{item.title}</p>
                    <Badge
                      variant={item.badge === "Urgent" ? "destructive" : "secondary"}
                      className="text-[9px] font-normal px-1.5 py-0 shrink-0"
                    >
                      {item.badge}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-muted-foreground truncate mt-0.5">{item.detail}</p>
                </Link>
                <div className="flex items-center gap-1 shrink-0">
                  {item.isPendingViewing && item.viewingId && (
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="h-6 w-6 text-green-600 hover:text-green-700"
                      onClick={() => toggleDemoViewingStatus(item.viewingId!)}
                      title="Confirm viewing"
                    >
                      <Check className="h-3 w-3" />
                    </Button>
                  )}
                  {item.badge === "Urgent" && (
                    <Button variant="ghost" size="icon" className="h-6 w-6 text-primary" asChild title="Call buyer">
                      <Link to={item.href}>
                        <PhoneCall className="h-3 w-3" />
                      </Link>
                    </Button>
                  )}
                  <button
                    type="button"
                    onClick={() => setDismissedIds((prev) => [...prev, item.id])}
                    className="p-1 rounded text-muted-foreground hover:text-foreground"
                    title="Dismiss"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="px-3.5 py-2 border-t border-border/60 bg-muted/20 flex items-center justify-between text-[11px]">
          <Link to="/dashboard/calendar" className="text-primary font-medium hover:underline inline-flex items-center gap-1">
            <CalendarCheck className="h-3 w-3" /> Open Calendar
          </Link>
          {dismissedIds.length > 0 && (
            <button
              type="button"
              onClick={() => setDismissedIds([])}
              className="text-muted-foreground hover:text-foreground"
            >
              Restore dismissed
            </button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function AgentProfileMenu() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const fullName =
    (user?.user_metadata?.full_name as string | undefined) ||
    user?.email?.split("@")[0] ||
    "Demo Agent";
  const email = user?.email || "demo@propelai.local";
  const initials = fullName
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const handleSignOut = () => {
    signOutDemo();
    navigate("/");
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="flex items-center gap-2 rounded-full pl-1 pr-2.5 py-1 hover:bg-muted/60 transition-colors"
          aria-label="Account menu"
        >
          <span className="h-7 w-7 rounded-full bg-primary/15 text-primary border border-primary/25 flex items-center justify-center text-[11px] font-semibold">
            {initials}
          </span>
          <span className="hidden sm:inline text-xs font-medium text-foreground">{fullName}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-56 p-1.5">
        <div className="px-2.5 py-2 border-b border-border/60 mb-1">
          <p className="text-xs font-semibold text-foreground truncate">{fullName}</p>
          <p className="text-[11px] text-muted-foreground truncate">{email}</p>
        </div>
        <Link
          to="/dashboard"
          className="flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-foreground hover:bg-muted transition-colors"
        >
          <LayoutDashboard className="h-3.5 w-3.5 text-muted-foreground" />
          Overview
        </Link>
        <Link
          to="/dashboard/leads"
          className="flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-foreground hover:bg-muted transition-colors"
        >
          <Users className="h-3.5 w-3.5 text-muted-foreground" />
          Manage Buyers
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-destructive hover:bg-destructive/10 transition-colors mt-1"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </PopoverContent>
    </Popover>
  );
}

export default function DashboardLayout() {
  const { pathname } = useLocation();
  const pageTitle = pageTitles[pathname] ?? "Dashboard";

  return (
    <SidebarProvider>
      <div className="min-h-svh flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 border-b border-border bg-card flex items-center px-3 sm:px-4 gap-2.5 shrink-0">
            <SidebarTrigger />
            <span className="h-4 w-px bg-border" />
            <span className="text-sm font-medium text-foreground">{pageTitle}</span>
            <div className="ml-auto flex items-center gap-1.5">
              <NotificationsMenu />
              <ThemeToggle />
              <span className="h-4 w-px bg-border mx-0.5" />
              <AgentProfileMenu />
            </div>
          </header>
          <main className="flex-1 overflow-auto p-3 sm:p-4 md:p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
