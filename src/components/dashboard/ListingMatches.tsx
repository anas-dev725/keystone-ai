import { useState, useEffect, useMemo, useCallback } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from "@/components/ui/carousel";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Building, Building2, Bed, Bath, Maximize, Eye, Share2, AlertTriangle,
  Lightbulb, MessageSquare, Mail, Loader2, ExternalLink, CheckCircle2, PhoneCall
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { listings as mockListings, leads as mockLeads, buyerInsights, type Listing } from "@/data/mockData";
import { useScrapedListings, type ScrapedListing } from "@/lib/api/listings";
import type { BuyerProfile } from "@/components/dashboard/BuyerProfileCard";

// --- Matching Utilities ---

function parseBudgetRange(budget: string): { min: number; max: number } {
  const nums = budget.match(/[\d.]+/g);
  if (!nums || nums.length === 0) return { min: 0, max: Infinity };
  const values = nums.map((n) => {
    const val = parseFloat(n);
    // Handle "M" suffix context
    return val < 100 ? val * 1_000_000 : val;
  });
  if (values.length === 1) return { min: values[0] * 0.8, max: values[0] * 1.2 };
  return { min: Math.min(...values), max: Math.max(...values) };
}

function locationMatches(listingAddress: string, preferredLocations: string[]): boolean {
  const addr = listingAddress.toLowerCase();
  return preferredLocations.some((loc) => {
    const parts = loc.toLowerCase().split(",").map((s) => s.trim());
    return parts.some((p) => addr.includes(p));
  });
}

function bedsMatch(listingBeds: number, requiredBeds: string): boolean {
  const num = parseInt(requiredBeds);
  if (isNaN(num)) return true;
  return listingBeds >= num;
}

function getMatchedTags(listing: UnifiedListing, mustHaves: string[]): string[] {
  const text = `${listing.address} ${listing.description || ""} ${(listing.amenities || []).join(" ")}`.toLowerCase();
  return mustHaves.filter((tag) => text.includes(tag.toLowerCase()));
}

function getRiskFlags(listing: UnifiedListing, objections: string[]): string[] {
  const text = `${listing.address} ${listing.description || ""} ${(listing.amenities || []).join(" ")}`.toLowerCase();
  return objections.filter((obj) => {
    const keywords = obj.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
    return keywords.some((kw) => text.includes(kw));
  });
}

// --- Types ---

interface UnifiedListing {
  id: string;
  address: string;
  title?: string;
  price: number;
  beds: number;
  baths: number;
  sqft: number;
  type: string;
  status: string;
  images: string[];
  description?: string;
  amenities?: string[];
  developer?: string;
  furnishing?: string;
  source_url?: string;
  source: "mock" | "scraped";
}

interface BuyerSection {
  leadId: string;
  leadName: string;
  budget: string;
  timeline: string;
  locations: string[];
  beds: string;
  mustHaves: string[];
  objections: string[];
  sentiment: string;
  phone?: string;
  email?: string;
  matches: MatchedListing[];
}

interface MatchedListing {
  listing: UnifiedListing;
  matchedTags: string[];
  riskFlags: string[];
  score: number;
}

interface DetailPanelState {
  listing: UnifiedListing;
  buyer: BuyerSection;
}

function unifyMockListing(l: Listing): UnifiedListing {
  return {
    id: l.id,
    address: l.address,
    price: l.price,
    beds: l.beds,
    baths: l.baths,
    sqft: l.sqft,
    type: l.type,
    status: l.status,
    images: [l.image],
    source: "mock",
  };
}

function unifyScrapedListing(l: ScrapedListing): UnifiedListing {
  return {
    id: l.id,
    address: l.address || l.title || "Unknown",
    title: l.title || undefined,
    price: l.price || 0,
    beds: l.beds || 0,
    baths: l.baths || 0,
    sqft: l.sqft || 0,
    type: l.type || "Apartment",
    status: l.status || "Active",
    images: l.images || [],
    description: l.description || undefined,
    amenities: l.amenities || undefined,
    developer: l.developer || undefined,
    furnishing: l.furnishing || undefined,
    source_url: l.source_url || undefined,
    source: "scraped",
  };
}

// --- Component ---

interface ListingMatchesProps {
  allProfiles: BuyerProfile[];
  activeTag: string | null;
  onClearTag: () => void;
}

export default function ListingMatches({ allProfiles, activeTag, onClearTag }: ListingMatchesProps) {
  const { data: scrapedListings = [] } = useScrapedListings();
  const [detailPanel, setDetailPanel] = useState<DetailPanelState | null>(null);
  const [shareDialog, setShareDialog] = useState<{ buyer: BuyerSection; listing: UnifiedListing } | null>(null);
  const [pitch, setPitch] = useState<string | null>(null);
  const [pitchLoading, setPitchLoading] = useState(false);
  const [realtimeListings, setRealtimeListings] = useState<ScrapedListing[]>([]);
  const [dbLeads, setDbLeads] = useState<{ id: string; name: string; phone: string | null; email: string | null }[]>([]);

  // Fetch DB leads for contact info — also re-fetch when profiles change (new calls may add leads)
  useEffect(() => {
    async function fetchLeads() {
      const { data } = await supabase.from("leads").select("id, name, phone, email");
      if (data) setDbLeads(data);
    }
    fetchLeads();
  }, [allProfiles]);
  // Realtime subscription for new scraped listings
  useEffect(() => {
    const channel = supabase
      .channel("scraped-listings-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "scraped_listings" },
        (payload) => {
          const newListing = payload.new as ScrapedListing;
          setRealtimeListings((prev) => [newListing, ...prev]);
          toast.success(`New listing scraped: ${newListing.title || newListing.address}`);
        }
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  // Unify all listings — apply same filters as Listings page (images required, deduplicated)
  const allListings = useMemo(() => {
    const mock = mockListings.map(unifyMockListing);
    const scrapedWithImages = scrapedListings.filter((l) => l.images && l.images.length > 0);
    // Deduplicate scraped by address/title + price
    const uniqueScraped = scrapedWithImages.filter((listing, index, self) => {
      const key = `${(listing.address || listing.title || "").toLowerCase().trim()}_${listing.price}`;
      return index === self.findIndex((l) => {
        const lKey = `${(l.address || l.title || "").toLowerCase().trim()}_${l.price}`;
        return lKey === key;
      });
    });
    const scraped = uniqueScraped.map(unifyScrapedListing);
    const realtime = realtimeListings
      .filter((r) => !scrapedListings.some((s) => s.id === r.id))
      .filter((r) => r.images && r.images.length > 0)
      .map(unifyScrapedListing);
    return [...mock, ...scraped, ...realtime];
  }, [scrapedListings, realtimeListings]);

  // Build buyer sections with matching
  const buyerSections = useMemo(() => {
    return allProfiles
      .filter((p) => p.leadName && p.budget && p.budget !== "Not specified")
      .map((profile): BuyerSection => {
        const lead = mockLeads.find((l) => l.id === profile.leadId) || null;
        const budgetRange = parseBudgetRange(profile.budget);

        const matches: MatchedListing[] = allListings
          .filter((listing) => {
            if (listing.status === "Sold") return false;
            const priceOk = listing.price >= budgetRange.min && listing.price <= budgetRange.max;
            const locOk = profile.locationPreferences.length === 0 || locationMatches(listing.address, profile.locationPreferences);
            const bedsOk = bedsMatch(listing.beds, profile.beds);
            return priceOk && (locOk || bedsOk);
          })
          .map((listing) => {
            const matchedTags = getMatchedTags(listing, profile.mustHaves);
            const riskFlags = getRiskFlags(listing, profile.objections);
            const locOk = locationMatches(listing.address, profile.locationPreferences);
            const score = (locOk ? 3 : 0) + matchedTags.length * 2 - riskFlags.length;
            return { listing, matchedTags, riskFlags, score };
          })
          .sort((a, b) => b.score - a.score);

        // Look up contact info: try mock leads, then DB by ID, then DB by name
        const contactLead = dbLeads.find((dl) => dl.id === profile.leadId) 
          || dbLeads.find((dl) => dl.name === profile.leadName);

        return {
          leadId: profile.leadId,
          leadName: profile.leadName,
          budget: profile.budget,
          timeline: profile.timeline,
          locations: profile.locationPreferences,
          beds: profile.beds,
          mustHaves: profile.mustHaves,
          objections: profile.objections,
          sentiment: profile.sentiment,
          phone: lead?.phone || contactLead?.phone || undefined,
          email: lead?.email || contactLead?.email || undefined,
          matches,
        };
      })
      .filter((section) => section.matches.length > 0);
  }, [allProfiles, allListings]);

  // Filter by active tag
  const filteredSections = useMemo(() => {
    if (!activeTag) return buyerSections;
    return buyerSections
      .map((section) => ({
        ...section,
        matches: section.matches.filter((m) =>
          m.matchedTags.some((t) => t.toLowerCase().includes(activeTag.toLowerCase())) ||
          m.listing.address.toLowerCase().includes(activeTag.toLowerCase())
        ),
      }))
      .filter((s) => s.matches.length > 0);
  }, [buyerSections, activeTag]);

  const stripMarkdown = (text: string) => text.replace(/\*+/g, "").replace(/#+\s?/g, "");

  // Generate justification locally — no API call needed
  function generateLocalJustification(listing: UnifiedListing, buyer: BuyerSection): string {
    const budgetRange = parseBudgetRange(buyer.budget);
    const priceInBudget = listing.price >= budgetRange.min && listing.price <= budgetRange.max;
    const locMatch = locationMatches(listing.address, buyer.locations);
    const matched = getMatchedTags(listing, buyer.mustHaves);
    const risks = getRiskFlags(listing, buyer.objections);

    const parts: string[] = [];
    parts.push(`This ${listing.type.toLowerCase()} at ${listing.address} is priced at AED ${listing.price.toLocaleString()}${priceInBudget ? ", sitting comfortably within " + buyer.leadName.split(" ")[0] + "'s budget of " + buyer.budget : ", which is outside " + buyer.leadName.split(" ")[0] + "'s stated budget of " + buyer.budget}.`);

    if (locMatch) {
      parts.push(`The location aligns with their preference for ${buyer.locations.join(", ")}.`);
    } else if (buyer.locations.length > 0) {
      parts.push(`While not in their preferred areas (${buyer.locations.join(", ")}), it offers a compelling alternative worth considering.`);
    }

    if (listing.beds > 0) {
      parts.push(`With ${listing.beds} bedrooms and ${listing.baths} bathrooms across ${listing.sqft.toLocaleString()} sqft, it meets their space requirements.`);
    }

    if (matched.length > 0) {
      parts.push(`It matches key must-haves: ${matched.join(", ")}.`);
    }

    if (risks.length > 0) {
      parts.push(`Note: potential concerns around ${risks.join(", ")} should be addressed before presenting.`);
    }

    return parts.join(" ");
  }

  function generateLocalPitch(listing: UnifiedListing, buyer: BuyerSection): string {
    const firstName = buyer.leadName.split(" ")[0];
    const mustHaveText = buyer.mustHaves.length > 0 ? ` It offers key features you're looking for: ${buyer.mustHaves.slice(0, 3).join(", ")}.` : "";
    return `Hi ${firstName},\n\nI came across this ${listing.type.toLowerCase()} at ${listing.address} that I think is a great fit for you — priced at AED ${listing.price.toLocaleString()} with ${listing.beds} bedrooms and ${listing.baths} bathrooms across ${listing.sqft.toLocaleString()} sqft.${mustHaveText}\n\nWould you like to schedule a viewing this week?`;
  }

  async function fetchAIPitch(listing: UnifiedListing, buyer: BuyerSection) {
    setPitchLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("ai-listing-match", {
        body: {
          type: "pitch",
          buyerProfile: {
            name: buyer.leadName,
            budget: buyer.budget,
            mustHaves: buyer.mustHaves,
          },
          listing: {
            title: listing.title || listing.address,
            address: listing.address,
            price: listing.price,
            beds: listing.beds,
            baths: listing.baths,
            sqft: listing.sqft,
            type: listing.type,
          },
          sentiment: buyer.sentiment,
        },
      });
      if (error) throw error;
      setPitch(stripMarkdown(data?.pitch || generateLocalPitch(listing, buyer)));
    } catch (err) {
      console.error("Pitch error:", err);
      setPitch(generateLocalPitch(listing, buyer));
    } finally {
      setPitchLoading(false);
    }
  }

  const handleViewDetails = useCallback((listing: UnifiedListing, buyer: BuyerSection) => {
    setDetailPanel({ listing, buyer });
    setPitch(null);
  }, []);

  const handleShareClick = useCallback((listing: UnifiedListing, buyer: BuyerSection) => {
    setShareDialog({ buyer, listing });
    setPitchLoading(false);
    setPitch(generateLocalPitch(listing, buyer));
  }, []);

  const handleShareChannel = useCallback((channel: "whatsapp" | "email") => {
    if (!shareDialog || !pitch) return;
    const { buyer, listing } = shareDialog;
    const subject = `Property for you: ${listing.title || listing.address}`;

    if (channel === "whatsapp") {
      const phone = buyer.phone?.replace(/[\s+()-]/g, "") || "";
      const url = `https://wa.me/${phone}?text=${encodeURIComponent(pitch)}`;
      window.open(url, "_blank");
      toast.success(`WhatsApp message prepared for ${buyer.leadName}`);
    } else {
      const mailto = `mailto:${buyer.email || ""}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(pitch + `\n\nProperty: ${listing.address}\nPrice: AED ${listing.price.toLocaleString()}\n${listing.beds} Beds | ${listing.baths} Baths | ${listing.sqft.toLocaleString()} sqft\n\nSchedule a viewing today!`)}`;
      window.open(mailto, "_blank");
      toast.success(`Email draft prepared for ${buyer.leadName}`);
    }
    setShareDialog(null);
  }, [shareDialog, pitch]);

  return (
    <div className="space-y-6">
      {activeTag && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>Filtering by:</span>
          <Badge variant="default" className="text-xs">{activeTag}</Badge>
          <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={onClearTag}>Clear</Button>
        </div>
      )}

      {filteredSections.length === 0 && (
        <div className="text-center text-muted-foreground py-12">
          <Building className="h-10 w-10 mx-auto mb-3 opacity-40" />
          <p className="text-sm">No matching listings found{activeTag ? ` for "${activeTag}"` : ""}.</p>
          <p className="text-xs mt-1">Try adding more listings or adjusting buyer profiles.</p>
        </div>
      )}

      {filteredSections.map((section) => {
        const initials = section.leadName
          .split(" ")
          .map((n) => n[0])
          .slice(0, 2)
          .join("")
          .toUpperCase();

        return (
        <div key={section.leadId} className="space-y-3">
          {/* Buyer header */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-8 w-8 rounded-full bg-primary/10 text-primary border border-primary/20 flex items-center justify-center text-[11px] font-semibold shrink-0">
                {initials}
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-semibold font-display text-foreground truncate">{section.leadName}</h3>
                <p className="text-xs text-muted-foreground truncate">
                  Budget: <span className="font-medium text-foreground">{section.budget}</span>
                  {" · "}Timeline: <span className="font-medium text-foreground">{section.timeline}</span>
                  {section.locations.length > 0 && (
                    <>{" · "}{section.locations.join(", ")}</>
                  )}
                </p>
              </div>
            </div>
            <Badge variant="secondary" className="text-xs shrink-0">{section.matches.length} match{section.matches.length !== 1 ? "es" : ""}</Badge>
          </div>

          {/* Grid of property cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {section.matches.map(({ listing, matchedTags, riskFlags }) => (
              <Card key={listing.id} className="overflow-hidden flex flex-col border-border/60 shadow-none hover:border-primary/40 transition-colors">
                {/* Image */}
                <div className="aspect-[4/3] bg-muted relative overflow-hidden">
                  {listing.images.length > 0 && listing.images[0] !== "/placeholder.svg" ? (
                    <img src={listing.images[0]} alt={listing.address} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                      <Building2 className="h-8 w-8" />
                    </div>
                  )}
                  {riskFlags.length > 0 && (
                    <Badge className="absolute top-2 left-2 bg-destructive text-destructive-foreground text-[10px] gap-1">
                      <AlertTriangle className="h-3 w-3" /> Risk
                    </Badge>
                  )}
                  {listing.source === "scraped" && (
                    <Badge className="absolute top-2 right-2 bg-primary text-primary-foreground text-[10px]">Live</Badge>
                  )}
                </div>
                <CardContent className="p-3.5 space-y-2 flex-1 flex flex-col">
                  <p className="font-bold text-sm">AED {listing.price.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground truncate">{listing.address}</p>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Bed className="h-3 w-3" />{listing.beds}</span>
                    <span className="flex items-center gap-1"><Bath className="h-3 w-3" />{listing.baths}</span>
                    <span className="flex items-center gap-1"><Maximize className="h-3 w-3" />{listing.sqft.toLocaleString()}</span>
                  </div>

                  {/* Matched tags */}
                  {matchedTags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {matchedTags.map((tag) => (
                        <Badge key={tag} variant="outline" className="text-[10px] border-primary/40 text-primary">
                          <CheckCircle2 className="h-2.5 w-2.5 mr-0.5" />{tag}
                        </Badge>
                      ))}
                    </div>
                  )}

                  {/* Risk flags */}
                  {riskFlags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {riskFlags.map((flag) => (
                        <Badge key={flag} variant="outline" className="text-[10px] border-destructive/40 text-destructive">
                          <AlertTriangle className="h-2.5 w-2.5 mr-0.5" />{flag}
                        </Badge>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto pt-1">
                    <Button variant="outline" size="sm" className="w-full h-7 text-xs" onClick={() => handleViewDetails(listing, section)}>
                      <Eye className="h-3 w-3 mr-1" /> View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <Separator />
        </div>
        );
      })}

      {/* Detail Side Panel */}
      <Sheet open={!!detailPanel} onOpenChange={() => setDetailPanel(null)}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          {detailPanel && (
            <>
              <SheetHeader className="space-y-1.5">
                <div className="flex items-center gap-2 pr-6">
                  <Badge variant="secondary" className="text-[10px] font-medium">{detailPanel.listing.type}</Badge>
                  <Badge variant="outline" className="text-[10px] font-medium">{detailPanel.listing.status}</Badge>
                </div>
                <SheetTitle className="text-xl font-bold">AED {detailPanel.listing.price.toLocaleString()}</SheetTitle>
                <SheetDescription>{detailPanel.listing.address}</SheetDescription>
              </SheetHeader>
              <div className="space-y-4 mt-4">
                {/* Matched buyer context */}
                <div className="rounded-md bg-primary/10 border border-primary/20 px-3 py-2 flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-foreground truncate">
                    Matched for <span className="text-primary font-semibold">{detailPanel.buyer.leadName}</span>
                  </span>
                  <span className="text-muted-foreground shrink-0">{detailPanel.buyer.budget}</span>
                </div>

                {/* Image gallery */}
                {detailPanel.listing.images.length > 0 && detailPanel.listing.images[0] !== "/placeholder.svg" ? (
                  <Carousel className="w-full">
                    <CarouselContent>
                      {detailPanel.listing.images.map((img, i) => (
                        <CarouselItem key={i}>
                          <div className="aspect-video rounded-lg overflow-hidden bg-muted">
                            <img src={img} alt={`Property ${i + 1}`} className="w-full h-full object-cover" />
                          </div>
                        </CarouselItem>
                      ))}
                    </CarouselContent>
                    {detailPanel.listing.images.length > 1 && (
                      <>
                        <CarouselPrevious className="left-2" />
                        <CarouselNext className="right-2" />
                      </>
                    )}
                  </Carousel>
                ) : (
                  <div className="aspect-video rounded-lg bg-muted flex items-center justify-center">
                    <Building2 className="h-12 w-12 text-muted-foreground" />
                  </div>
                )}

                {/* 3-stat spec strip */}
                <div className="grid grid-cols-3 divide-x divide-border/60 rounded-lg border border-border/60 bg-muted/20 py-2.5 text-center">
                  <div>
                    <p className="text-sm font-semibold text-foreground">{detailPanel.listing.beds}</p>
                    <p className="text-[11px] text-muted-foreground">Beds</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{detailPanel.listing.baths}</p>
                    <p className="text-[11px] text-muted-foreground">Baths</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{detailPanel.listing.sqft.toLocaleString()}</p>
                    <p className="text-[11px] text-muted-foreground">Sqft</p>
                  </div>
                </div>
                {detailPanel.listing.furnishing && (
                  <p className="text-xs text-muted-foreground">
                    Furnishing: <span className="font-medium text-foreground">{detailPanel.listing.furnishing}</span>
                  </p>
                )}

                {/* Description */}
                {detailPanel.listing.description && (
                  <>
                    <Separator />
                    <div>
                      <h4 className="text-sm font-semibold mb-1">Description</h4>
                      <p className="text-sm text-muted-foreground whitespace-pre-line line-clamp-6">{detailPanel.listing.description}</p>
                    </div>
                  </>
                )}

                {/* Amenities */}
                {detailPanel.listing.amenities && detailPanel.listing.amenities.length > 0 && (
                  <>
                    <Separator />
                    <div>
                      <h4 className="text-sm font-semibold mb-2">Amenities</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {detailPanel.listing.amenities.map((a, i) => (
                          <Badge key={i} variant="outline" className="text-xs">{a}</Badge>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {/* Match Rationale */}
                <Separator />
                <div className="rounded-md bg-muted/40 border border-border/60 p-4">
                  <div className="flex items-center gap-1.5 mb-2">
                    <Lightbulb className="h-4 w-4 text-primary" />
                    <h4 className="text-sm font-semibold text-foreground">Why this fits {detailPanel.buyer.leadName}</h4>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {generateLocalJustification(detailPanel.listing, detailPanel.buyer)}
                  </p>
                </div>

                {/* Source link */}
                {detailPanel.listing.source_url && (
                  <Button variant="outline" className="w-full" asChild>
                    <a href={detailPanel.listing.source_url} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4 mr-1" /> View Original Listing
                    </a>
                  </Button>
                )}

                {/* Actions: Call + Share with Client */}
                <div className="grid grid-cols-2 gap-2.5">
                  <Button variant="outline" className="w-full" asChild>
                    <Link to={`/dashboard/calls?lead=${encodeURIComponent(detailPanel.buyer.leadId)}`}>
                      <PhoneCall className="h-4 w-4 mr-1.5" /> Call Buyer
                    </Link>
                  </Button>
                  <Button className="w-full" onClick={() => handleShareClick(detailPanel.listing, detailPanel.buyer)}>
                    <Share2 className="h-4 w-4 mr-1.5" /> Share Listing
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Share Dialog */}
      <Dialog open={!!shareDialog} onOpenChange={() => setShareDialog(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Share with {shareDialog?.buyer.leadName}</DialogTitle>
            <DialogDescription>
              {shareDialog?.listing.address} — AED {shareDialog?.listing.price.toLocaleString()}
            </DialogDescription>
          </DialogHeader>

          {/* Pitch Preview */}
          <div className="rounded-md bg-muted/50 border border-border/60 p-3 text-sm">
            <div className="flex items-center gap-1.5 mb-1.5">
              <Lightbulb className="h-3.5 w-3.5 text-primary" />
              <span className="text-xs font-semibold text-foreground">Suggested Pitch</span>
            </div>
            {pitchLoading ? (
              <div className="flex flex-col items-center justify-center py-4 gap-2">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
                <span className="text-xs text-muted-foreground">Generating your personalized pitch…</span>
              </div>
            ) : (
              <p className="text-xs text-foreground leading-relaxed whitespace-pre-line">{pitch}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <Button
              variant="outline"
              className="flex flex-col items-center gap-2 h-auto py-4"
              disabled={pitchLoading}
              onClick={() => handleShareChannel("whatsapp")}
            >
              <MessageSquare className="h-5 w-5" />
              <span className="text-xs">WhatsApp</span>
            </Button>
            <Button
              variant="outline"
              className="flex flex-col items-center gap-2 h-auto py-4"
              disabled={pitchLoading}
              onClick={() => handleShareChannel("email")}
            >
              <Mail className="h-5 w-5" />
              <span className="text-xs">Gmail</span>
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
