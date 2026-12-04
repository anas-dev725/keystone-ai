import { useEffect, useState } from "react";
import { LayoutDashboard, Users, Phone, Brain, Building, LogOut, PhoneCall, CalendarCheck } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { NavLink } from "@/components/NavLink";
import { Link, useNavigate } from "react-router-dom";
import { signOutDemo } from "@/lib/demo-auth";
import { DEMO_DATA_EVENT, getDemoLeads, getDemoListings, getDemoViewings } from "@/lib/demo-data";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";

function computeSidebarStats() {
  const leads = getDemoLeads();
  const listings = getDemoListings();
  const viewings = getDemoViewings();
  const activeBuyers = leads.filter((l) => l.status !== "Closed");
  const totalDemand = activeBuyers.reduce((sum, l) => {
    if (!l.budget) return sum;
    const nums = l.budget.match(/[\d.]+/g);
    if (!nums || nums.length === 0) return sum;
    const vals = nums.map(Number);
    const avg = vals.length >= 2 ? (vals[0] + vals[1]) / 2 : vals[0];
    return sum + avg * (l.budget.includes("M") ? 1_000_000 : l.budget.includes("K") ? 1_000 : 1);
  }, 0);
  const formattedDemand =
    totalDemand >= 1_000_000
      ? `AED ${(totalDemand / 1_000_000).toFixed(1)}M`
      : totalDemand >= 1_000
      ? `AED ${(totalDemand / 1_000).toFixed(0)}K`
      : `AED ${totalDemand}`;

  return {
    leadsCount: leads.length,
    activeBuyersCount: activeBuyers.length,
    listingsCount: listings.length,
    viewingsCount: viewings.length,
    formattedDemand,
  };
}

export function AppSidebar() {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const { setOpenMobile } = useSidebar();
  const [stats, setStats] = useState(computeSidebarStats);

  useEffect(() => {
    const sync = () => setStats(computeSidebarStats());
    window.addEventListener(DEMO_DATA_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(DEMO_DATA_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const workspaceItems = [
    { title: "Overview", url: "/dashboard", icon: LayoutDashboard },
    { title: "Leads", url: "/dashboard/leads", icon: Users, badge: stats.leadsCount },
    { title: "Call Center", url: "/dashboard/calls", icon: Phone },
    { title: "Viewings", url: "/dashboard/calendar", icon: CalendarCheck, badge: stats.viewingsCount },
  ];

  const portfolioItems = [
    { title: "AI Insights", url: "/dashboard/insights", icon: Brain },
    { title: "Listings", url: "/dashboard/listings", icon: Building, badge: stats.listingsCount },
  ];

  const handleNavClick = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  const handleSignOut = () => {
    signOutDemo();
    navigate("/");
  };

  const renderNavGroup = (
    label: string,
    items: { title: string; url: string; icon: typeof LayoutDashboard; badge?: number }[]
  ) => (
    <SidebarGroup>
      <SidebarGroupLabel className="text-[10px] uppercase tracking-wider text-sidebar-foreground/45 font-semibold px-2">
        {label}
      </SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu className="gap-1">
          {items.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton asChild tooltip={item.title}>
                <NavLink
                  to={item.url}
                  end={item.url === "/dashboard"}
                  className="relative flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sidebar-foreground/75 hover:text-sidebar-foreground hover:bg-sidebar-accent/50 transition-colors group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
                  activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-[3px] before:rounded-r-full before:bg-sidebar-primary group-data-[collapsible=icon]:before:hidden"
                  onClick={handleNavClick}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span className="flex-1 truncate group-data-[collapsible=icon]:hidden">{item.title}</span>
                  {item.badge !== undefined && (
                    <span className="ml-auto text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-sidebar-foreground/10 text-sidebar-foreground/80 group-data-[collapsible=icon]:hidden">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );

  return (
    <Sidebar collapsible="icon">
      {/* Aligned to h-14 (56px) to match the main top bar */}
      <SidebarHeader className="h-14 p-0 px-3 border-b border-sidebar-border flex flex-row items-center group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
        <Link
          to="/"
          className="flex items-center gap-2.5 min-w-0 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0"
        >
          <div className="h-8 w-8 shrink-0 rounded-lg bg-primary flex items-center justify-center">
            <BrandMark className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="font-display text-lg font-bold tracking-tight text-sidebar-foreground truncate group-data-[collapsible=icon]:hidden">
            Keystone <span className="text-primary">AI</span>
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent className="pt-2">
        {renderNavGroup("Workspace", workspaceItems)}
        {renderNavGroup("Portfolio & AI", portfolioItems)}
      </SidebarContent>

      <SidebarFooter className="p-2.5 gap-2.5">
        {/* Pipeline Pulse card (hidden when collapsed) */}
        <div className="rounded-lg border border-sidebar-border bg-sidebar-accent/40 p-3 space-y-2 group-data-[collapsible=icon]:hidden">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-sidebar-foreground/60 font-semibold">
            <span>Active Demand</span>
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
          </div>
          <div>
            <p className="text-base font-bold text-sidebar-foreground leading-tight">{stats.formattedDemand}</p>
            <p className="text-[11px] text-sidebar-foreground/60 mt-0.5">
              {stats.activeBuyersCount} active {stats.activeBuyersCount === 1 ? "buyer" : "buyers"} in pipeline
            </p>
          </div>
          <Link
            to="/dashboard/calls"
            onClick={handleNavClick}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-md bg-primary text-primary-foreground text-xs font-medium py-1.5 hover:opacity-90 transition-opacity"
          >
            <PhoneCall className="h-3.5 w-3.5" /> Start Buyer Call
          </Link>
        </div>

        <SidebarSeparator className="mx-0 group-data-[collapsible=icon]:hidden" />

        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Sign Out"
              onClick={handleSignOut}
              className="text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50 cursor-pointer group-data-[collapsible=icon]:justify-center"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              <span className="group-data-[collapsible=icon]:hidden">Sign Out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
