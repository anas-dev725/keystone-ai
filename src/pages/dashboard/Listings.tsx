import { useState, useMemo } from "react";
import { type Listing, type PropertyStatus, type PropertyType } from "@/data/mockData";
import { addDemoListing, addDemoViewing, getDemoLeads, getDemoListings } from "@/lib/demo-data";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Search, Bed, Bath, Maximize, Users, Share2, Plus, MessageSquare, Mail, Phone, MapPin, CalendarCheck } from "lucide-react";
import { toast } from "sonner";

const statusStyle: Record<string, string> = {
  Active: "bg-green-500/15 text-green-700 dark:text-green-400",
  Pending: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400",
  Sold: "bg-muted text-muted-foreground",
};

const emptyListingForm = {
  address: "",
  price: "",
  beds: "2",
  baths: "2",
  sqft: "1500",
  type: "Apartment" as PropertyType,
  status: "Active" as PropertyStatus,
  image: "",
};

export default function Listings() {
  const [listings, setListings] = useState<Listing[]>(() => getDemoListings());
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [bedsFilter, setBedsFilter] = useState("all");
  const [sortBy, setSortBy] = useState("default");
  const [selected, setSelected] = useState<Listing | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [viewingOpen, setViewingOpen] = useState(false);
  const [viewingBuyerId, setViewingBuyerId] = useState("");
  const [viewingDate, setViewingDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  });
  const [viewingDay, setViewingDay] = useState("11:00 AM");
  const [viewingStatus, setViewingStatus] = useState<"Confirmed" | "Pending">("Confirmed");
  const [form, setForm] = useState(emptyListingForm);

  const allLeads = useMemo(
    () =>
      getDemoLeads().map((l) => ({
        id: l.id,
        name: l.name,
        phone: l.phone || "",
        email: l.email || "",
      })),
    []
  );

  const handleShareToLead = (lead: { name: string; phone: string; email: string }, channel: "whatsapp" | "sms" | "email") => {
    if (!selected) return;
    const message = `Hi ${lead.name}, I'd like to share this property with you:\n\n📍 ${selected.address}\n💰 AED ${selected.price.toLocaleString()}\n🛏️ ${selected.beds} Bedrooms · ${selected.sqft.toLocaleString()} sqft\n\nWould you like to schedule a viewing?`;

    if (channel === "whatsapp") {
      const phone = lead.phone.replace(/[\s+()-]/g, "");
      window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, "_blank");
      toast.success(`WhatsApp message prepared for ${lead.name}`);
    } else if (channel === "sms") {
      const phone = lead.phone.replace(/[\s+()-]/g, "");
      window.open(`sms:${phone}?body=${encodeURIComponent(message)}`, "_blank");
      toast.success(`SMS prepared for ${lead.name}`);
    } else {
      const subject = `Property for you: ${selected.address}`;
      window.open(`mailto:${lead.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`, "_blank");
      toast.success(`Email draft prepared for ${lead.name}`);
    }
    setShareOpen(false);
  };

  const handleAddListing = (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = parseFloat(form.price.replace(/[^0-9.]/g, ""));
    if (!form.address.trim() || isNaN(priceNum) || priceNum <= 0) {
      toast.error("Please enter a valid address and price.");
      return;
    }
    addDemoListing({
      address: form.address.trim(),
      price: priceNum,
      beds: parseInt(form.beds, 10) || 2,
      baths: parseInt(form.baths, 10) || 2,
      sqft: parseInt(form.sqft, 10) || 1500,
      type: form.type,
      status: form.status,
      image: form.image.trim() || undefined,
    });
    setListings(getDemoListings());
    setAddOpen(false);
    setForm(emptyListingForm);
    toast.success("Property added to your portfolio");
  };

  const handleScheduleViewing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    const buyer = allLeads.find((l) => l.id === viewingBuyerId) ?? allLeads[0];
    if (!buyer) {
      toast.error("Please select a buyer first.");
      return;
    }
    addDemoViewing({
      date: viewingDate,
      time: viewingDay.trim() || "11:00 AM",
      property: selected.address,
      buyer: buyer.name,
      leadId: buyer.id,
      status: viewingStatus,
    });
    setViewingOpen(false);
    toast.success(`Viewing scheduled with ${buyer.name}`);
  };

  const statusCounts = useMemo(
    () =>
      listings.reduce<Record<string, number>>((acc, l) => {
        acc[l.status] = (acc[l.status] || 0) + 1;
        return acc;
      }, {}),
    [listings]
  );

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    const list = listings.filter((l) => {
      const matchesSearch = !q || l.address.toLowerCase().includes(q) || l.type.toLowerCase().includes(q);
      const matchesStatus = statusFilter === "all" || l.status === statusFilter;
      const matchesType = typeFilter === "all" || l.type === typeFilter;
      const matchesBeds = bedsFilter === "all" || l.beds >= parseInt(bedsFilter, 10);
      return matchesSearch && matchesStatus && matchesType && matchesBeds;
    });

    if (sortBy === "price-asc") return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === "price-desc") return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === "matched") return [...list].sort((a, b) => b.matchedLeads - a.matchedLeads);
    return list;
  }, [listings, search, statusFilter, typeFilter, bedsFilter, sortBy]);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-semibold font-display tracking-tight text-foreground">Property Portfolio</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {listings.length} properties · {statusCounts.Active || 0} active · {statusCounts.Pending || 0} pending · {statusCounts.Sold || 0} sold
          </p>
        </div>
        <Button size="sm" onClick={() => setAddOpen(true)} className="shrink-0 w-full sm:w-auto rounded-md">
          <Plus className="h-4 w-4 mr-1.5" /> Add Listing
        </Button>
      </div>

      {/* Filters + Status Pills */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by address, community, or property type..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-full sm:w-[140px]"><SelectValue placeholder="Type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="Villa">Villa</SelectItem>
              <SelectItem value="Apartment">Apartment</SelectItem>
              <SelectItem value="Townhouse">Townhouse</SelectItem>
              <SelectItem value="Penthouse">Penthouse</SelectItem>
            </SelectContent>
          </Select>
          <Select value={bedsFilter} onValueChange={setBedsFilter}>
            <SelectTrigger className="w-full sm:w-[130px]"><SelectValue placeholder="Bedrooms" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any Beds</SelectItem>
              <SelectItem value="1">1+ Beds</SelectItem>
              <SelectItem value="2">2+ Beds</SelectItem>
              <SelectItem value="3">3+ Beds</SelectItem>
              <SelectItem value="4">4+ Beds</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-full sm:w-[165px]"><SelectValue placeholder="Sort" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="default">Sort: Featured</SelectItem>
              <SelectItem value="price-asc">Price: Low to High</SelectItem>
              <SelectItem value="price-desc">Price: High to Low</SelectItem>
              <SelectItem value="matched">Most Matched Buyers</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {["all", "Active", "Pending", "Sold"].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors border ${
                statusFilter === status
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-muted-foreground border-border hover:text-foreground"
              }`}
            >
              {status === "all" ? `All (${listings.length})` : `${status} (${statusCounts[status] || 0})`}
            </button>
          ))}
        </div>
      </div>

      {/* Listings Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((listing) => {
          const pricePerSqft = listing.sqft > 0 ? Math.round(listing.price / listing.sqft) : 0;
          return (
            <Card
              key={listing.id}
              className="group cursor-pointer overflow-hidden border-border/60 shadow-none hover:border-primary/40 transition-colors"
              onClick={() => setSelected(listing)}
            >
              <div className="aspect-[16/10] bg-muted relative overflow-hidden">
                <img
                  src={listing.image}
                  alt={listing.address}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  loading="lazy"
                />
                <Badge variant="secondary" className={`absolute top-2.5 right-2.5 text-[10px] font-medium ${statusStyle[listing.status]}`}>
                  {listing.status}
                </Badge>
                {listing.matchedLeads > 0 && (
                  <Badge className="absolute top-2.5 left-2.5 text-[10px] font-medium">
                    <Users className="h-3 w-3 mr-1" />{listing.matchedLeads} matched
                  </Badge>
                )}
              </div>
              <CardContent className="p-4 space-y-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-base font-bold text-foreground">AED {listing.price.toLocaleString()}</p>
                  {pricePerSqft > 0 && (
                    <span className="text-[11px] text-muted-foreground">AED {pricePerSqft.toLocaleString()}/sqft</span>
                  )}
                </div>
                <p className="text-xs font-medium text-foreground/90 truncate flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-muted-foreground shrink-0" />
                  <span className="truncate">{listing.address}</span>
                </p>
                <div className="flex items-center justify-between pt-1.5 text-xs text-muted-foreground">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1"><Bed className="h-3 w-3" />{listing.beds}</span>
                    <span className="flex items-center gap-1"><Bath className="h-3 w-3" />{listing.baths}</span>
                    <span className="flex items-center gap-1"><Maximize className="h-3 w-3" />{listing.sqft.toLocaleString()} sqft</span>
                  </div>
                  <span className="text-[11px]">{listing.daysOnMarket}d</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
        {filtered.length === 0 && (
          <div className="col-span-full text-center text-muted-foreground py-12">
            <p className="text-sm">No listings match your filters.</p>
            <Button
              type="button"
              variant="link"
              size="sm"
              className="mt-1 text-xs"
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
                setTypeFilter("all");
                setBedsFilter("all");
              }}
            >
              Reset filters
            </Button>
          </div>
        )}
      </div>

      {/* Detail Sheet */}
      <Sheet open={!!selected} onOpenChange={() => setSelected(null)}>
        <SheetContent className="w-[calc(100vw-2rem)] sm:max-w-lg overflow-y-auto">
          {selected && (
            <>
              <SheetHeader className="space-y-1.5">
                <div className="flex items-center gap-2 pr-6">
                  <Badge variant="secondary" className="text-[10px] font-medium">{selected.type}</Badge>
                  <Badge variant="secondary" className={`text-[10px] font-medium ${statusStyle[selected.status]}`}>
                    {selected.status}
                  </Badge>
                </div>
                <SheetTitle className="text-xl font-bold">AED {selected.price.toLocaleString()}</SheetTitle>
                <SheetDescription>{selected.address}</SheetDescription>
              </SheetHeader>

              <div className="space-y-4 mt-4">
                <div className="aspect-video rounded-lg overflow-hidden bg-muted">
                  <img src={selected.image} alt={selected.address} className="w-full h-full object-cover" />
                </div>

                {/* 3-stat spec strip */}
                <div className="grid grid-cols-3 divide-x divide-border/60 rounded-lg border border-border/60 bg-muted/20 py-2.5 text-center">
                  <div>
                    <p className="text-sm font-semibold text-foreground">{selected.beds}</p>
                    <p className="text-[11px] text-muted-foreground">Beds</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{selected.baths}</p>
                    <p className="text-[11px] text-muted-foreground">Baths</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{selected.sqft.toLocaleString()}</p>
                    <p className="text-[11px] text-muted-foreground">Sqft</p>
                  </div>
                </div>

                <Separator />

                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="text-muted-foreground">Price / Sqft</span>
                    <p className="font-semibold text-foreground mt-0.5">
                      AED {selected.sqft > 0 ? Math.round(selected.price / selected.sqft).toLocaleString() : "—"}
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Days on Market</span>
                    <p className="font-semibold text-foreground mt-0.5">{selected.daysOnMarket} days</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Matched Buyers</span>
                    <p className="font-semibold text-foreground mt-0.5">{selected.matchedLeads}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      if (!viewingBuyerId && allLeads[0]) setViewingBuyerId(allLeads[0].id);
                      setViewingOpen(true);
                    }}
                  >
                    <CalendarCheck className="h-4 w-4 mr-1.5" /> Schedule Viewing
                  </Button>
                  <Button className="w-full" onClick={() => setShareOpen(true)}>
                    <Share2 className="h-4 w-4 mr-1.5" /> Share with Buyer
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Add Listing Dialog */}
      <Dialog open={addOpen} onOpenChange={(open) => { setAddOpen(open); if (!open) setForm(emptyListingForm); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Property Listing</DialogTitle>
            <DialogDescription>Add a new property to your Keystone AI portfolio.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddListing} className="grid gap-3.5">
            <div className="grid gap-1.5">
              <Label htmlFor="listing-address">Address / Community <span className="text-destructive">*</span></Label>
              <Input
                id="listing-address"
                placeholder="e.g. Marina Gate, Dubai Marina"
                value={form.address}
                onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="listing-price">Price (AED) <span className="text-destructive">*</span></Label>
                <Input
                  id="listing-price"
                  placeholder="3200000"
                  value={form.price}
                  onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="listing-sqft">Area (sqft)</Label>
                <Input
                  id="listing-sqft"
                  type="number"
                  value={form.sqft}
                  onChange={(e) => setForm((f) => ({ ...f, sqft: e.target.value }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="listing-beds">Beds</Label>
                <Input
                  id="listing-beds"
                  type="number"
                  value={form.beds}
                  onChange={(e) => setForm((f) => ({ ...f, beds: e.target.value }))}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="listing-baths">Baths</Label>
                <Input
                  id="listing-baths"
                  type="number"
                  value={form.baths}
                  onChange={(e) => setForm((f) => ({ ...f, baths: e.target.value }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label>Property Type</Label>
                <Select value={form.type} onValueChange={(v) => setForm((f) => ({ ...f, type: v as PropertyType }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Apartment">Apartment</SelectItem>
                    <SelectItem value="Villa">Villa</SelectItem>
                    <SelectItem value="Townhouse">Townhouse</SelectItem>
                    <SelectItem value="Penthouse">Penthouse</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label>Status</Label>
                <Select value={form.status} onValueChange={(v) => setForm((f) => ({ ...f, status: v as PropertyStatus }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="Sold">Sold</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => { setAddOpen(false); setForm(emptyListingForm); }}>
                Cancel
              </Button>
              <Button type="submit">Add Listing</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Schedule Viewing Dialog */}
      <Dialog open={viewingOpen} onOpenChange={setViewingOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Schedule Property Viewing</DialogTitle>
            <DialogDescription className="truncate">{selected?.address}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleScheduleViewing} className="grid gap-3.5">
            <div className="grid gap-1.5">
              <Label>Buyer</Label>
              <Select value={viewingBuyerId || allLeads[0]?.id || ""} onValueChange={setViewingBuyerId}>
                <SelectTrigger><SelectValue placeholder="Select buyer" /></SelectTrigger>
                <SelectContent>
                  {allLeads.map((l) => (
                    <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="viewing-date">Date</Label>
                <Input
                  id="viewing-date"
                  type="date"
                  value={viewingDate}
                  onChange={(e) => setViewingDate(e.target.value)}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="viewing-day">Time</Label>
                <Input
                  id="viewing-day"
                  placeholder="11:00 AM"
                  value={viewingDay}
                  onChange={(e) => setViewingDay(e.target.value)}
                />
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label>Status</Label>
              <Select value={viewingStatus} onValueChange={(v) => setViewingStatus(v as "Confirmed" | "Pending")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Confirmed">Confirmed</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setViewingOpen(false)}>Cancel</Button>
              <Button type="submit">Save Viewing</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Share Dialog */}
      <Dialog open={shareOpen} onOpenChange={setShareOpen}>
        <DialogContent className="sm:max-w-md max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Share Listing</DialogTitle>
            <DialogDescription>
              Select a buyer and choose how to share "{selected?.address}"
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 mt-2">
            {allLeads.map((lead) => (
              <div key={lead.id} className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors">
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{lead.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{lead.phone || lead.email || "No contact"}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {lead.phone && (
                    <>
                      <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => handleShareToLead(lead, "whatsapp")} title="WhatsApp">
                        <MessageSquare className="h-4 w-4 text-green-600" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => handleShareToLead(lead, "sms")} title="SMS">
                        <Phone className="h-4 w-4 text-primary" />
                      </Button>
                    </>
                  )}
                  {lead.email && (
                    <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => handleShareToLead(lead, "email")} title="Email">
                      <Mail className="h-4 w-4 text-primary" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
            {allLeads.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">No buyers available</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
