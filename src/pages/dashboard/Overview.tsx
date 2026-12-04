import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Phone, TrendingUp, DollarSign, Plus, PhoneCall, Clock, AlertTriangle, CalendarCheck, ArrowRight, ListChecks, Building2, Bed, Bath, Maximize, MapPin } from "lucide-react";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";
import { Skeleton } from "@/components/ui/skeleton";
import { listings as sampleListings } from "@/data/mockData";

interface DbLead {
  id: string;
  name: string;
  status: string | null;
  budget: string | null;
  location?: string | null;
  last_contact: string | null;
  phone: string | null;
  email: string | null;
}

interface DbCall {
  id: string;
  lead_id: string;
  date: string;
  duration: string;
  sentiment: string;
  summary: string | null;
  ai_insights: any;
  leads: { name: string } | null;
}

const chartConfig = {
  count: { label: "Buyers", color: "hsl(var(--primary))" },
};

const sentimentColor: Record<string, string> = {
  Positive: "bg-primary/15 text-primary dark:text-primary",
  Neutral: "bg-muted text-muted-foreground",
  Negative: "bg-destructive/15 text-destructive",
};

const statusColors: Record<string, string> = {
  New: "hsl(168, 80%, 36%)",
  Contacted: "hsl(200, 70%, 50%)",
  Qualified: "hsl(45, 90%, 50%)",
  Negotiating: "hsl(280, 60%, 55%)",
  Closed: "hsl(140, 60%, 45%)",
};

function parseBudgetNumber(budget: string | null): number {
  if (!budget) return 0;
  const nums = budget.match(/[\d.]+/g);
  if (!nums) return 0;
  const values = nums.map((n) => {
    const v = parseFloat(n);
    return v < 100 ? v * 1_000_000 : v;
  });
  return Math.max(...values);
}

function formatAED(value: number): string {
  if (value >= 1_000_000) return `AED ${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `AED ${(value / 1_000).toFixed(0)}K`;
  return `AED ${value}`;
}

function daysSince(dateStr: string | null): number {
  if (!dateStr) return 999;
  const d = new Date(dateStr);
  const now = new Date();
  return Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
}

function getUrgencyReason(lead: DbLead, lastCallSentiment?: string): { reason: string; priority: "high" | "medium" | "low" } {
  const days = daysSince(lead.last_contact);

  if (lastCallSentiment === "Negative") {
    return { reason: "Last call was negative — re-engage with new options", priority: "high" };
  }
  if (lead.status === "Negotiating") {
    return { reason: "In negotiation — follow up to close", priority: "high" };
  }
  if (days >= 7 && (lead.status === "Qualified" || lead.status === "Contacted")) {
    return { reason: `No contact for ${days} days — at risk of going cold`, priority: "high" };
  }
  if (lead.status === "New" && days >= 2) {
    return { reason: `New lead waiting ${days} days — make first contact`, priority: "medium" };
  }
  if (days >= 5) {
    return { reason: `Last contact ${days} days ago — schedule follow-up`, priority: "medium" };
  }
  return { reason: "On track — continue nurturing", priority: "low" };
}

const priorityBadge: Record<string, string> = {
  high: "bg-destructive/15 text-destructive border-destructive/30",
  medium: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400 border-yellow-500/30",
  low: "bg-primary/15 text-primary border-primary/30",
};

import { DEMO_DATA_EVENT, getDemoCalls, getDemoLeads, getDemoViewings, toggleDemoViewingStatus, type DemoViewing } from "@/lib/demo-data";

export default function Overview() {
  const { user, loading: authLoading } = useAuth();
  const [leads, setLeads] = useState<DbLead[]>([]);
  const [calls, setCalls] = useState<DbCall[]>([]);
  const [viewings, setViewings] = useState<DemoViewing[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    function loadDemoData() {
      setLeads(getDemoLeads());
      setCalls(getDemoCalls() as unknown as DbCall[]);
      setViewings(getDemoViewings());
      setLoadingData(false);
    }
    loadDemoData();
    window.addEventListener(DEMO_DATA_EVENT, loadDemoData);
    window.addEventListener("storage", loadDemoData);
    return () => {
      window.removeEventListener(DEMO_DATA_EVENT, loadDemoData);
      window.removeEventListener("storage", loadDemoData);
    };
  }, []);

  // Computed stats
  const totalLeads = leads.length;

  const thisWeekCalls = useMemo(() => {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    return calls.filter((c) => new Date(c.date) >= weekAgo).length;
  }, [calls]);

  const closedLeads = leads.filter((l) => l.status === "Closed").length;
  const conversionRate = totalLeads > 0 ? ((closedLeads / totalLeads) * 100).toFixed(1) : "0";

  const pipelineValue = useMemo(() => {
    // Sum budgets from AI insights on calls + lead budgets for active leads
    const activeLeads = leads.filter((l) => l.status !== "Closed");
    const total = activeLeads.reduce((sum, l) => sum + parseBudgetNumber(l.budget), 0);
    return formatAED(total);
  }, [leads]);

  const leadsByStatus = useMemo(() => {
    const stageOrder = ["New", "Contacted", "Qualified", "Negotiating", "Closed"];
    const statusMap: Record<string, number> = {};
    leads.forEach((l) => {
      const status = l.status || "New";
      statusMap[status] = (statusMap[status] || 0) + 1;
    });
    return Object.entries(statusMap)
      .sort(([a], [b]) => {
        const ia = stageOrder.indexOf(a);
        const ib = stageOrder.indexOf(b);
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      })
      .map(([status, count]) => ({
        status,
        count,
        fill: statusColors[status] || "hsl(var(--primary))",
      }));
  }, [leads]);

  const recentCalls = calls.slice(0, 5);

  // Priority follow-ups
  const priorityItems = useMemo(() => {
    const activeLeads = leads.filter((l) => l.status !== "Closed");
    const lastCallByLead: Record<string, DbCall> = {};
    calls.forEach((c) => {
      if (!lastCallByLead[c.lead_id]) lastCallByLead[c.lead_id] = c;
    });

    return activeLeads
      .map((lead) => {
        const lastCall = lastCallByLead[lead.id];
        const { reason, priority } = getUrgencyReason(lead, lastCall?.sentiment);
        return { lead, lastCall, reason, priority };
      })
      .sort((a, b) => {
        const order = { high: 0, medium: 1, low: 2 };
        return order[a.priority] - order[b.priority];
      })
      .slice(0, 5);
  }, [leads, calls]);

  // Greeting
  const hour = new Intl.DateTimeFormat('en-US', { hour: 'numeric', hour12: false, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone }).format(new Date());
  const localHour = parseInt(hour, 10);
  const displayName =
    (user?.user_metadata?.full_name as string | undefined) ||
    user?.email ||
    "Agent";
  const greeting = (localHour >= 22 || localHour < 4)
    ? `Working late, ${displayName}`
    : localHour < 12
    ? `Good morning, ${displayName}`
    : localHour < 17
    ? `Good afternoon, ${displayName}`
    : `Good evening, ${displayName}`;
  const description = (localHour >= 22 || localHour < 4)
    ? "Late-night portfolio check — here's what's pending."
    : localHour < 12
    ? "Your morning brokerage briefing — buyers and deals needing attention today."
    : "Your active buyer pipeline, calls, and matched inventory at a glance.";

  const statCards = [
    { label: "Active Buyers", value: totalLeads, icon: Users, change: `${closedLeads} closed ${closedLeads === 1 ? "deal" : "deals"}`, href: "/dashboard/leads" },
    { label: "Client Calls (7d)", value: thisWeekCalls, icon: Phone, change: `${calls.length} total recorded`, href: "/dashboard/calls" },
    { label: "Closing Rate", value: `${conversionRate}%`, icon: TrendingUp, change: `${closedLeads} of ${totalLeads} buyers`, href: "/dashboard/insights" },
    { label: "Deal Volume", value: pipelineValue, icon: DollarSign, change: `Across ${leads.filter((l) => l.status !== "Closed").length} active buyers`, href: "/dashboard/listings" },
  ];

  const featuredListings = useMemo(
    () => sampleListings.filter((l) => l.status !== "Sold").slice(0, 3),
    []
  );

  const isLoading = authLoading || loadingData;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Greeting + Primary Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          {isLoading ? (
            <Skeleton className="h-7 w-64 mb-1" />
          ) : (
            <h1 className="text-xl sm:text-2xl font-semibold font-display tracking-tight text-foreground">{greeting}</h1>
          )}
          <p className="text-muted-foreground text-sm mt-0.5">{description}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" size="sm" className="rounded-md" asChild>
            <Link to="/dashboard/calls"><PhoneCall className="h-3.5 w-3.5 mr-1.5" /> New Call</Link>
          </Button>
          <Button size="sm" className="rounded-md" asChild>
            <Link to="/dashboard/leads"><Plus className="h-3.5 w-3.5 mr-1.5" /> Add Buyer</Link>
          </Button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat, i) => (
          <Link key={stat.label} to={stat.href} className="block group">
            <Card className="animate-fade-in border-border/60 shadow-none group-hover:border-primary/40 transition-colors duration-200 h-full" style={{ animationDelay: `${i * 60}ms` }}>
              <CardContent className="pt-5 pb-4 px-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{stat.label}</span>
                  <span className="h-7 w-7 rounded-md bg-primary/10 text-primary flex items-center justify-center">
                    <stat.icon className="h-3.5 w-3.5" />
                  </span>
                </div>
                {isLoading ? (
                  <Skeleton className="h-7 w-16" />
                ) : (
                  <>
                    <div className="text-2xl font-bold tracking-tight">{stat.value}</div>
                    <p className="text-[11px] text-muted-foreground mt-1.5">{stat.change}</p>
                  </>
                )}
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Priority Follow-ups */}
      <Card className="animate-fade-in border-border/60 shadow-none" style={{ animationDelay: "240ms" }}>
        <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
          <div>
            <div className="flex items-center gap-2">
              <ListChecks className="h-4 w-4 text-primary" />
              <CardTitle className="text-base font-semibold">Priority Follow-ups</CardTitle>
            </div>
            <CardDescription className="text-xs mt-0.5">Top buyers ranked by urgency and deal readiness</CardDescription>
          </div>
          <Button variant="ghost" size="sm" className="text-xs text-muted-foreground hover:text-foreground" asChild>
            <Link to="/dashboard/leads">
              View all buyers <ArrowRight className="h-3.5 w-3.5 ml-1" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-14 w-full" />)}
            </div>
          ) : priorityItems.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No active buyers yet. Add your first buyer to get started!</p>
          ) : (
            <div className="divide-y divide-border/50">
              {priorityItems.map(({ lead, reason, priority }) => {
                const initials = lead.name
                  .split(" ")
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase();
                const avatarTone =
                  priority === "high"
                    ? "bg-destructive/12 text-destructive border-destructive/25"
                    : priority === "medium"
                    ? "bg-primary/12 text-primary border-primary/25"
                    : "bg-muted text-muted-foreground border-border";

                return (
                  <div
                    key={lead.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1 hover:bg-muted/30 -mx-2 px-2 rounded-lg transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className={`h-9 w-9 rounded-full border flex items-center justify-center text-xs font-semibold shrink-0 ${avatarTone}`}>
                        {initials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-medium truncate">{lead.name}</p>
                          <Badge variant="outline" className={`text-[10px] font-normal ${priorityBadge[priority]}`}>
                            {priority === "high" ? "Urgent" : priority === "medium" ? "Follow up" : "On track"}
                          </Badge>
                          {lead.status && (
                            <Badge variant="secondary" className="text-[10px] font-normal">{lead.status}</Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 truncate">{reason}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      {(lead.budget || lead.location) && (
                        <div className="hidden md:block text-right">
                          {lead.budget && (
                            <p className="text-xs font-semibold text-foreground">{lead.budget}</p>
                          )}
                          {lead.location && (
                            <p className="text-[11px] text-muted-foreground flex items-center justify-end gap-1">
                              <MapPin className="h-2.5 w-2.5" />
                              {lead.location}
                            </p>
                          )}
                        </div>
                      )}
                      {lead.last_contact && (
                        <span className="text-[11px] text-muted-foreground hidden sm:flex items-center gap-1 min-w-[54px] justify-end">
                          <Clock className="h-3 w-3" />
                          {daysSince(lead.last_contact)}d ago
                        </span>
                      )}
                      <Button variant="outline" size="sm" className="h-8 px-3 text-xs gap-1.5 rounded-md" asChild>
                        <Link to={`/dashboard/calls?lead=${encodeURIComponent(lead.id)}`}>
                          <PhoneCall className="h-3 w-3" /> Call
                        </Link>
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Upcoming Property Viewings */}
      <Card className="animate-fade-in border-border/60 shadow-none" style={{ animationDelay: "300ms" }}>
        <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
          <div>
            <div className="flex items-center gap-2">
              <CalendarCheck className="h-4 w-4 text-primary" />
              <CardTitle className="text-base font-semibold">Upcoming Property Viewings</CardTitle>
            </div>
            <CardDescription className="text-xs mt-0.5">Scheduled client tours across your portfolio</CardDescription>
          </div>
          <Button variant="ghost" size="sm" className="text-xs text-muted-foreground hover:text-foreground" asChild>
            <Link to="/dashboard/calendar">
              Open calendar <ArrowRight className="h-3.5 w-3.5 ml-1" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-3">
            {viewings.slice(0, 6).map((v) => (
              <div
                key={v.id}
                className="rounded-lg border border-border/60 p-3.5 flex flex-col justify-between gap-2.5 hover:border-primary/40 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-primary flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {v.day}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleDemoViewingStatus(v.id)}
                      title="Click to toggle Confirmed / Pending"
                    >
                      <Badge
                        variant={v.status === "Confirmed" ? "secondary" : "outline"}
                        className="text-[10px] font-normal cursor-pointer hover:opacity-80"
                      >
                        {v.status}
                      </Badge>
                    </button>
                  </div>
                  <p className="text-xs font-semibold text-foreground truncate">{v.property}</p>
                  <p className="text-[11px] text-muted-foreground truncate">Buyer: {v.buyer}</p>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-border/40">
                  <Link
                    to={`/dashboard/calls?lead=${encodeURIComponent(v.leadId)}`}
                    className="text-[11px] font-medium text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
                  >
                    <PhoneCall className="h-3 w-3" /> Call buyer
                  </Link>
                  <Link
                    to="/dashboard/listings"
                    className="text-[11px] text-primary hover:underline"
                  >
                    Listing →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Buyer Pipeline */}
        <Card className="animate-fade-in border-border/60 shadow-none overflow-hidden" style={{ animationDelay: "360ms" }}>
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="text-base font-semibold">Buyer Pipeline</CardTitle>
              <CardDescription className="text-xs mt-0.5">Buyers by stage</CardDescription>
            </div>
            <Button variant="ghost" size="sm" className="text-xs text-muted-foreground hover:text-foreground" asChild>
              <Link to="/dashboard/leads">
                View pipeline <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="overflow-x-auto pt-2">
            {isLoading ? (
              <Skeleton className="h-[220px] w-full" />
            ) : leadsByStatus.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-10">No buyers yet</p>
            ) : (
              <ChartContainer config={chartConfig} className="h-[220px] w-full min-w-0">
                <BarChart data={leadsByStatus} accessibilityLayer>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="status" tickLine={false} axisLine={false} fontSize={11} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={28} fontSize={11} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="count" maxBarSize={38} radius={[6, 6, 0, 0]} fill="hsl(var(--primary))" />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="animate-fade-in border-border/60 shadow-none overflow-hidden" style={{ animationDelay: "420ms" }}>
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="text-base font-semibold">Recent Activity</CardTitle>
              <CardDescription className="text-xs mt-0.5">Latest client calls and takeaways</CardDescription>
            </div>
            <Button variant="ghost" size="sm" className="text-xs text-muted-foreground hover:text-foreground" asChild>
              <Link to="/dashboard/calls">
                View all calls <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-9 w-full" />)}
              </div>
            ) : recentCalls.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-10">No calls recorded yet</p>
            ) : (
              <div className="divide-y divide-border/50">
                {recentCalls.map((call) => (
                  <Link
                    key={call.id}
                    to="/dashboard/calls"
                    className="flex items-start justify-between gap-3 py-2.5 first:pt-1 last:pb-1 hover:bg-muted/30 -mx-2 px-2 rounded-lg transition-colors"
                  >
                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                      <div className="h-7 w-7 rounded-full bg-muted flex items-center justify-center shrink-0 mt-0.5">
                        <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium truncate">{(call.leads as any)?.name || "Unknown"}</p>
                          <span className="text-[11px] text-muted-foreground shrink-0">
                            {new Date(call.date).toLocaleDateString("en-AE", { month: "short", day: "numeric" })} · {call.duration}
                          </span>
                        </div>
                        {call.summary && (
                          <p className="text-xs text-muted-foreground truncate mt-0.5">{call.summary}</p>
                        )}
                      </div>
                    </div>
                    <Badge variant="secondary" className={`shrink-0 text-[10px] font-normal mt-0.5 ${sentimentColor[call.sentiment] || sentimentColor.Neutral}`}>
                      {call.sentiment}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Featured Matched Properties */}
      <Card className="animate-fade-in border-border/60 shadow-none" style={{ animationDelay: "440ms" }}>
        <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
          <div>
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-primary" />
              <CardTitle className="text-base font-semibold">Featured Portfolio Listings</CardTitle>
            </div>
            <CardDescription className="text-xs mt-0.5">Active properties matched to your buyer pipeline</CardDescription>
          </div>
          <Button variant="ghost" size="sm" className="text-xs text-muted-foreground hover:text-foreground" asChild>
            <Link to="/dashboard/listings">
              View all <ArrowRight className="h-3.5 w-3.5 ml-1" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredListings.map((item) => (
              <Link
                key={item.id}
                to="/dashboard/listings"
                className="group rounded-lg border border-border/60 overflow-hidden bg-card hover:border-primary/40 transition-colors"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                  <img
                    src={item.image}
                    alt={item.address}
                    className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    loading="lazy"
                  />
                  <Badge
                    variant="secondary"
                    className="absolute top-2.5 left-2.5 text-[10px] font-medium bg-background/90 backdrop-blur-sm"
                  >
                    {item.status}
                  </Badge>
                  {item.matchedLeads > 0 && (
                    <Badge className="absolute top-2.5 right-2.5 text-[10px] font-medium">
                      {item.matchedLeads} {item.matchedLeads === 1 ? "match" : "matches"}
                    </Badge>
                  )}
                </div>
                <div className="p-3.5 space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-bold text-foreground">
                      AED {(item.price / 1_000_000).toFixed(1)}M
                    </span>
                    <span className="text-[11px] text-muted-foreground">{item.type}</span>
                  </div>
                  <p className="text-xs text-foreground/90 font-medium truncate flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-muted-foreground shrink-0" />
                    <span className="truncate">{item.address}</span>
                  </p>
                  <div className="flex items-center gap-3 pt-1 text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-1"><Bed className="h-3 w-3" /> {item.beds}</span>
                    <span className="flex items-center gap-1"><Bath className="h-3 w-3" /> {item.baths}</span>
                    <span className="flex items-center gap-1"><Maximize className="h-3 w-3" /> {item.sqft.toLocaleString()} sqft</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
