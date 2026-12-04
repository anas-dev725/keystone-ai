import { useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { buyerInsights, leads } from "@/data/mockData";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { MapPin, AlertTriangle, Building, Mail, MessageSquare, Phone, Send, Banknote, PhoneCall, CheckCircle2, Clock } from "lucide-react";
import { toast } from "sonner";
import BuyerProfileCard, { type BuyerProfile } from "@/components/dashboard/BuyerProfileCard";
import ListingMatches from "@/components/dashboard/ListingMatches";

const topObjections = buyerInsights.flatMap((b) => b.objections);
const uniqueObjections = [...new Set(topObjections)];
const trendingLocations = [...new Set(buyerInsights.flatMap((b) => b.locationPreferences))].slice(0, 6);

function timelineToUrgency(timeline: string): number {
  const match = timeline.match(/(\d+)/);
  if (!match) return 50;
  const months = parseInt(match[1]);
  if (months <= 1) return 90;
  if (months <= 2) return 70;
  if (months <= 3) return 55;
  if (months <= 6) return 30;
  return 15;
}

// Rich mock data for dossier cards
const mockEnrichment: Record<string, Partial<BuyerProfile>> = {
  l1: { financingType: "Mortgage (Pre-approved)", priceSensitivity: "Moderate", beds: "3", baths: "3", sqft: "2,000–2,500 sqft", mustHaves: ["Sea Views", "Covered Parking", "Modern Kitchen"], proximityNeeds: ["Walk to Marina Mall", "Near Metro"], sentiment: "Positive", keyInsight: "Highly motivated buyer focused on sea-view lifestyle. Ready for weekend viewings — fast conversion likely if inventory is shown promptly." },
  l3: { financingType: "Cash Buyer", priceSensitivity: "Low", beds: "5+", baths: "6", sqft: "5,500+ sqft", mustHaves: ["Private Pool", "Garden Facing", "Private Beach"], proximityNeeds: ["Within 15 mins of Dubai Mall"], sentiment: "Positive", keyInsight: "Ultra-high-net-worth buyer ready to close within weeks. Biggest deal-breaker is lack of private pool — only show villas with this feature." },
  l6: { financingType: "Mortgage (Exploring)", priceSensitivity: "High", beds: "4", baths: "4", sqft: "3,200–3,800 sqft", mustHaves: ["Family Community", "Near Schools", "Maid's Room"], proximityNeeds: ["Within 20 mins of Abu Dhabi CBD"], sentiment: "Neutral", keyInsight: "Distance to Abu Dhabi CBD is the primary blocker. Presenting commute-time data and community amenities will address core objection." },
  l9: { financingType: "Cash Buyer", priceSensitivity: "Moderate", beds: "3", baths: "3", sqft: "2,200–2,600 sqft", mustHaves: ["Covered Parking", "High Floor", "Cultural District View"], proximityNeeds: ["Near Louvre Abu Dhabi", "Walking distance to beach"], sentiment: "Positive", keyInsight: "Emotionally attached to Saadiyat cultural district. Leverage proximity to Louvre and beach access to close — she's comparing only 2 finalists." },
  l4: { financingType: "Mortgage (Pre-approved)", priceSensitivity: "High", beds: "2", baths: "2", sqft: "1,200–1,500 sqft", mustHaves: ["Handover Ready", "Newer Build", "Balcony"], proximityNeeds: ["Near Al Khail Road access"], sentiment: "Neutral", keyInsight: "Budget-constrained but decisive. Limited inventory in his range is the main frustration — show newer handover-ready units immediately to retain engagement." },
  l10: { financingType: "Mortgage (Exploring)", priceSensitivity: "High", beds: "2+", baths: "2", sqft: "1,200–1,800 sqft", mustHaves: ["Sea Views", "Covered Parking", "Modern Kitchen"], proximityNeeds: ["Near Metro", "Walk to Marina Mall"], sentiment: "Positive", keyInsight: "Serious buyer with a 2-month window. Loves the waterfront lifestyle — presenting Dubai Marina options with sea views will drive fast conversion." },
};

function mockToProfile(b: typeof buyerInsights[0]): BuyerProfile {
  const enrichment = mockEnrichment[b.leadId] ?? {};
  return {
    leadId: b.leadId,
    leadName: b.leadName,
    budget: b.budget,
    financingType: enrichment.financingType ?? "Not specified",
    priceSensitivity: enrichment.priceSensitivity ?? "Unknown",
    beds: enrichment.beds ?? "—",
    baths: enrichment.baths ?? "—",
    sqft: enrichment.sqft ?? "—",
    mustHaves: enrichment.mustHaves ?? [],
    locationPreferences: b.locationPreferences,
    proximityNeeds: enrichment.proximityNeeds ?? [],
    timeline: b.timeline,
    objections: b.objections,
    requirements: b.objections.slice(0, 3),
    sentiment: enrichment.sentiment ?? "Neutral",
    keyInsight: enrichment.keyInsight ?? b.recommendedListings[0]?.rationale ?? "No key insight available.",
    urgencyPercent: timelineToUrgency(b.timeline),
    isFromDatabase: false,
    recommendedListings: b.recommendedListings,
  };
}

type ShareTarget = { leadName: string; leadId: string; listingAddress: string } | null;

export default function AIInsights() {
  const [activeTab, setActiveTab] = useState("profiles");
  const [shareTarget, setShareTarget] = useState<ShareTarget>(null);
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const allProfiles = buyerInsights.map(mockToProfile);

  const handleTagClick = useCallback((tag: string) => {
    setActiveTag((prev) => prev === tag ? null : tag);
    setActiveTab("recommendations");
  }, []);

  // Filter listings based on active tag
  const filteredInsights = activeTag
    ? buyerInsights.filter((i) =>
        i.objections.some((o) => o.toLowerCase().includes(activeTag.toLowerCase())) ||
        i.locationPreferences.some((l) => l.toLowerCase().includes(activeTag.toLowerCase()))
      )
    : buyerInsights;

  const handleShare = (channel: string) => {
    if (!shareTarget) return;
    const lead = leads.find((l) => l.id === shareTarget.leadId);
    const channelLabels: Record<string, string> = {
      email: `Email sent to ${lead?.email ?? shareTarget.leadName}`,
      whatsapp: `WhatsApp message sent to ${lead?.phone ?? shareTarget.leadName}`,
      sms: `SMS sent to ${lead?.phone ?? shareTarget.leadName}`,
      call: `Call scheduled with ${shareTarget.leadName} to discuss ${shareTarget.listingAddress}`,
    };
    toast.success(channelLabels[channel] ?? "Shared successfully");
    setShareTarget(null);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold font-display tracking-tight text-foreground">Buyer Intelligence</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {allProfiles.length} profiled buyers · Call-extracted requirements, objections & inventory matches
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" size="sm" className="rounded-md" asChild>
            <Link to="/dashboard/calls">
              <PhoneCall className="h-3.5 w-3.5 mr-1.5" /> Call Center
            </Link>
          </Button>
          <Button size="sm" className="rounded-md" asChild>
            <Link to="/dashboard/listings">
              <Building className="h-3.5 w-3.5 mr-1.5" /> View Listings
            </Link>
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-border/60 shadow-none">
          <CardHeader className="pb-2.5 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Top Must-Haves</CardTitle>
            <span className="h-7 w-7 rounded-md bg-primary/10 text-primary flex items-center justify-center">
              <CheckCircle2 className="h-3.5 w-3.5" />
            </span>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-1.5">
              {(() => {
                const allMustHaves = allProfiles.flatMap((p) => p.mustHaves);
                const unique = [...new Set(allMustHaves)];
                return unique.length > 0
                  ? unique.slice(0, 5).map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => handleTagClick(tag)}
                        className="text-left"
                      >
                        <Badge variant="outline" className="text-xs hover:border-primary/50 hover:text-foreground transition-colors cursor-pointer">
                          {tag}
                        </Badge>
                      </button>
                    ))
                  : <p className="text-xs text-muted-foreground">No must-haves recorded yet</p>;
              })()}
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/60 shadow-none">
          <CardHeader className="pb-2.5 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Trending Locations</CardTitle>
            <span className="h-7 w-7 rounded-md bg-primary/10 text-primary flex items-center justify-center">
              <MapPin className="h-3.5 w-3.5" />
            </span>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-1.5">
              {(() => {
                const allLocs = [...new Set(allProfiles.flatMap((p) => p.locationPreferences))].slice(0, 6);
                return allLocs.length > 0
                  ? allLocs.map((loc) => (
                      <button
                        key={loc}
                        type="button"
                        onClick={() => handleTagClick(loc)}
                      >
                        <Badge variant="secondary" className="text-xs hover:bg-primary/15 hover:text-primary transition-colors cursor-pointer">
                          {loc}
                        </Badge>
                      </button>
                    ))
                  : <p className="text-xs text-muted-foreground">No locations recorded yet</p>;
              })()}
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/60 shadow-none">
          <CardHeader className="pb-2.5 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Demand & Urgency</CardTitle>
            <span className="h-7 w-7 rounded-md bg-primary/10 text-primary flex items-center justify-center">
              <Banknote className="h-3.5 w-3.5" />
            </span>
          </CardHeader>
          <CardContent>
            {(() => {
              const budgets = allProfiles
                .map((p) => p.budget)
                .filter((b) => b && b !== "Not specified")
                .map((b) => {
                  const nums = b.match(/[\d.]+/g);
                  if (!nums) return 0;
                  const values = nums.map((n) => { const v = parseFloat(n); return v < 100 ? v * 1_000_000 : v; });
                  return Math.max(...values);
                })
                .filter((v) => v > 0);
              if (budgets.length === 0) return <p className="text-sm text-muted-foreground">No budget data yet</p>;
              const min = Math.min(...budgets);
              const max = Math.max(...budgets);
              const urgentCount = allProfiles.filter((p) => p.urgencyPercent >= 75).length;
              const fmt = (v: number) => v >= 1_000_000 ? `AED ${(v / 1_000_000).toFixed(1)}M` : `AED ${(v / 1_000).toFixed(0)}K`;
              return (
                <div className="space-y-1.5">
                  <p className="text-xl font-bold tracking-tight">{fmt(min)} – {fmt(max)}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <Clock className="h-3 w-3 text-primary shrink-0" />
                    <span>{urgentCount} urgent {urgentCount === 1 ? "buyer" : "buyers"} (≤ 30d) · {budgets.length} profiled</span>
                  </p>
                </div>
              );
            })()}
          </CardContent>
        </Card>
      </div>

      {/* Tabbed Sections */}
      <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v); if (v !== "recommendations") setActiveTag(null); }}>
        <TabsList className="flex w-full sm:w-auto gap-1.5 bg-transparent p-0 h-auto flex-wrap">
          <TabsTrigger value="profiles" className="rounded-full border border-border bg-card text-muted-foreground data-[state=active]:bg-primary data-[state=active]:border-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none text-xs px-3.5 py-1.5 h-auto">Buyer Profiles</TabsTrigger>
          <TabsTrigger value="recommendations" className="rounded-full border border-border bg-card text-muted-foreground data-[state=active]:bg-primary data-[state=active]:border-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none text-xs px-3.5 py-1.5 h-auto">
            Listing Matches
            {activeTag && <Badge variant="secondary" className="ml-1.5 text-[10px] px-1.5 py-0">{activeTag}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="objections" className="rounded-full border border-border bg-card text-muted-foreground data-[state=active]:bg-primary data-[state=active]:border-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none text-xs px-3.5 py-1.5 h-auto">Objections & Risks</TabsTrigger>
        </TabsList>

        {/* Buyer Profiles Tab */}
        <TabsContent value="profiles" className="mt-4">
          <div className="grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
            {allProfiles.map((profile) => (
              <BuyerProfileCard
                key={`${profile.isFromDatabase ? "db" : "mock"}-${profile.leadId}`}
                profile={profile}
                onTagClick={handleTagClick}
                activeTag={activeTag}
              />
            ))}
          </div>
        </TabsContent>

        {/* Listing Matches Tab */}
        <TabsContent value="recommendations" className="mt-4">
          <ListingMatches allProfiles={allProfiles} activeTag={activeTag} onClearTag={() => setActiveTag(null)} />
        </TabsContent>

        {/* Objections & Risks Tab */}
        <TabsContent value="objections" className="mt-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="border-border/60 shadow-none">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold">Common Objections</CardTitle>
                <CardDescription className="text-xs">Most frequently raised concerns across buyer conversations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="divide-y divide-border/50">
                  {uniqueObjections.map((obj) => {
                    const count = topObjections.filter((o) => o === obj).length;
                    return (
                      <button
                        key={obj}
                        type="button"
                        onClick={() => handleTagClick(obj)}
                        className="w-full flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-1 hover:bg-muted/30 -mx-2 px-2 rounded-lg transition-colors text-left"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <AlertTriangle className="h-3.5 w-3.5 text-destructive shrink-0" />
                          <span className="text-xs sm:text-sm text-foreground truncate">{obj}</span>
                        </div>
                        <Badge variant="secondary" className="text-[10px] shrink-0">
                          {count} buyer{count > 1 ? "s" : ""}
                        </Badge>
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
            <Card className="border-border/60 shadow-none">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold">Buyer Risk Summary</CardTitle>
                <CardDescription className="text-xs">Buyers with tight timelines or multiple objections</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="divide-y divide-border/50">
                  {allProfiles
                    .filter((i) => i.timeline.includes("1 month") || i.objections.length >= 2)
                    .map((insight) => (
                      <div
                        key={insight.leadId}
                        className="flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-1 text-sm"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-foreground truncate">{insight.leadName}</p>
                          <div className="flex items-center gap-1.5 mt-1">
                            <Badge variant="outline" className="text-[10px] font-normal">{insight.timeline}</Badge>
                            <Badge variant="destructive" className="text-[10px] font-normal">
                              {insight.objections.length} objection{insight.objections.length > 1 ? "s" : ""}
                            </Badge>
                          </div>
                        </div>
                        <Button variant="outline" size="sm" className="h-7 px-2.5 text-xs gap-1 rounded-md shrink-0" asChild>
                          <Link to={`/dashboard/calls?lead=${encodeURIComponent(insight.leadId)}`}>
                            <PhoneCall className="h-3 w-3" /> Call
                          </Link>
                        </Button>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Share Channel Dialog */}
      <Dialog open={!!shareTarget} onOpenChange={() => setShareTarget(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Share with {shareTarget?.leadName}</DialogTitle>
            <DialogDescription>Choose a channel to share "{shareTarget?.listingAddress}"</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 pt-2">
            <Button variant="outline" className="flex flex-col items-center gap-2 h-auto py-4" onClick={() => handleShare("email")}>
              <Mail className="h-5 w-5" />
              <span className="text-xs">Email</span>
            </Button>
            <Button variant="outline" className="flex flex-col items-center gap-2 h-auto py-4" onClick={() => handleShare("whatsapp")}>
              <MessageSquare className="h-5 w-5" />
              <span className="text-xs">WhatsApp</span>
            </Button>
            <Button variant="outline" className="flex flex-col items-center gap-2 h-auto py-4" onClick={() => handleShare("sms")}>
              <Send className="h-5 w-5" />
              <span className="text-xs">SMS</span>
            </Button>
            <Button variant="outline" className="flex flex-col items-center gap-2 h-auto py-4" onClick={() => handleShare("call")}>
              <Phone className="h-5 w-5" />
              <span className="text-xs">Schedule Call</span>
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
