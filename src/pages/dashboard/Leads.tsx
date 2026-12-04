import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { addDemoLead, deleteDemoLead, getDemoLeads, updateDemoLeadStatus } from "@/lib/demo-data";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Search, Plus, PhoneCall, MapPin, Trash2 } from "lucide-react";

type Lead = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  status: string;
  budget: string | null;
  location?: string | null;
  last_contact: string | null;
  created_at: string;
};

type NewLead = {
  name: string;
  email: string;
  phone: string;
  status: string;
  budget: string;
  location: string;
  last_contact: string;
};

const STATUSES = ["New", "Contacted", "Qualified", "Negotiating", "Closed"] as const;

const statusStyle: Record<string, string> = {
  New: "bg-blue-500/15 text-blue-700 dark:text-blue-400",
  Contacted: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400",
  Qualified: "bg-primary/15 text-primary",
  Negotiating: "bg-purple-500/15 text-purple-700 dark:text-purple-400",
  Closed: "bg-green-500/15 text-green-700 dark:text-green-400",
};

const emptyForm: NewLead = {
  name: "",
  email: "",
  phone: "",
  status: "New",
  budget: "",
  location: "",
  last_contact: "",
};

export default function Leads() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState<Lead | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState<NewLead>(emptyForm);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: leads = [], isLoading } = useQuery({
    queryKey: ["leads"],
    queryFn: async () => getDemoLeads() as Lead[],
  });

  const addLead = useMutation({
    mutationFn: async (newLead: NewLead) => {
      addDemoLead(newLead);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
      toast({ title: "Buyer added", description: `${form.name} has been added to your CRM.` });
      setAddOpen(false);
      setForm(emptyForm);
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const handleStatusChange = (leadId: string, newStatus: string) => {
    updateDemoLeadStatus(leadId, newStatus);
    queryClient.invalidateQueries({ queryKey: ["leads"] });
    queryClient.invalidateQueries({ queryKey: ["leads-for-calls"] });
    setSelected((prev) => (prev && prev.id === leadId ? { ...prev, status: newStatus } : prev));
    toast({ title: "Status updated", description: `Moved to ${newStatus}.` });
  };

  const handleDeleteLead = (lead: Lead) => {
    deleteDemoLead(lead.id);
    queryClient.invalidateQueries({ queryKey: ["leads"] });
    queryClient.invalidateQueries({ queryKey: ["leads-for-calls"] });
    setSelected(null);
    toast({ title: "Buyer removed", description: `${lead.name} has been removed from your CRM.` });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast({ title: "Name required", description: "Please enter a name for this buyer.", variant: "destructive" });
      return;
    }
    addLead.mutate(form);
  };

  const filtered = leads.filter((l) => {
    const q = search.toLowerCase();
    const matchesSearch =
      l.name.toLowerCase().includes(q) ||
      (l.email ?? "").toLowerCase().includes(q) ||
      (l.phone ?? "").toLowerCase().includes(q) ||
      (l.location ?? "").toLowerCase().includes(q);
    const matchesStatus = statusFilter === "all" || l.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const statusCounts = leads.reduce<Record<string, number>>((acc, l) => {
    acc[l.status] = (acc[l.status] || 0) + 1;
    return acc;
  }, {});

  const activeBuyers = leads.filter((l) => l.status !== "Closed");
  const closedCount = leads.length - activeBuyers.length;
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

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold font-display tracking-tight text-foreground">Buyer Pipeline</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {activeBuyers.length} active {activeBuyers.length === 1 ? "buyer" : "buyers"} · {closedCount} closed · {formattedDemand} active demand
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" size="sm" className="rounded-md" asChild>
            <Link to="/dashboard/calls">
              <PhoneCall className="h-3.5 w-3.5 mr-1.5" /> Call Center
            </Link>
          </Button>
          <Button size="sm" className="rounded-md" onClick={() => setAddOpen(true)}>
            <Plus className="h-3.5 w-3.5 mr-1.5" /> Add Buyer
          </Button>
        </div>
      </div>

      {/* Search + 1-click Status Pills */}
      <div className="flex flex-col gap-3">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, area, email, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors border ${
              statusFilter === "all"
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card text-muted-foreground border-border hover:text-foreground"
            }`}
          >
            All ({leads.length})
          </button>
          {STATUSES.map((status) => (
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
              {status} ({statusCounts[status] || 0})
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-border/80 bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Buyer</TableHead>
              <TableHead className="hidden md:table-cell">Contact</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden sm:table-cell">Budget</TableHead>
              <TableHead className="hidden xl:table-cell">Last Contact</TableHead>
              <TableHead className="text-right w-[90px]">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-36" /></TableCell>
                  <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-44" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-20 rounded-full" /></TableCell>
                  <TableCell className="hidden sm:table-cell"><Skeleton className="h-4 w-28" /></TableCell>
                  <TableCell className="hidden xl:table-cell"><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-7 w-14 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground py-10">
                  <p className="text-sm">No buyers match your filters</p>
                  {(search || statusFilter !== "all") && (
                    <Button
                      type="button"
                      variant="link"
                      size="sm"
                      className="mt-1 text-xs"
                      onClick={() => { setSearch(""); setStatusFilter("all"); }}
                    >
                      Reset filters
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((lead) => {
                const initials = lead.name
                  .split(" ")
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase();

                return (
                  <TableRow
                    key={lead.id}
                    className="cursor-pointer hover:bg-muted/40 transition-colors"
                    onClick={() => setSelected(lead)}
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-primary/10 text-primary border border-primary/20 flex items-center justify-center text-[11px] font-semibold shrink-0">
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-foreground truncate">{lead.name}</p>
                          {lead.location && (
                            <p className="text-[11px] text-muted-foreground flex items-center gap-1 truncate">
                              <MapPin className="h-2.5 w-2.5 shrink-0" />
                              {lead.location}
                            </p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <p className="text-xs text-foreground truncate">{lead.phone || "—"}</p>
                      <p className="text-[11px] text-muted-foreground truncate">{lead.email || "—"}</p>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={statusStyle[lead.status]}>{lead.status}</Badge>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell text-sm font-medium">{lead.budget || "—"}</TableCell>
                    <TableCell className="hidden xl:table-cell text-xs text-muted-foreground">{lead.last_contact || "—"}</TableCell>
                    <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                      <Button variant="outline" size="sm" className="h-7 px-2.5 text-xs gap-1 rounded-md" asChild>
                        <Link to={`/dashboard/calls?lead=${encodeURIComponent(lead.id)}`}>
                          <PhoneCall className="h-3 w-3" /> Call
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Detail Dialog */}
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{selected?.name}</DialogTitle>
            <DialogDescription>{selected?.email || "No email on file"}</DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="grid gap-3.5 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Pipeline Stage</span>
                <Select
                  value={selected.status}
                  onValueChange={(val) => handleStatusChange(selected.id, val)}
                >
                  <SelectTrigger className="w-[150px] h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Target Area</span>
                <span className="font-medium">{selected.location || "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Budget</span>
                <span className="font-medium">{selected.budget || "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Phone</span>
                <span>{selected.phone || "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Last Contact</span>
                <span>{selected.last_contact || "—"}</span>
              </div>
              <DialogFooter className="pt-2 flex items-center justify-between sm:justify-between gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={() => handleDeleteLead(selected)}
                >
                  <Trash2 className="h-3.5 w-3.5 mr-1.5" /> Remove
                </Button>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => setSelected(null)}>
                    Close
                  </Button>
                  <Button size="sm" asChild>
                    <Link to={`/dashboard/calls?lead=${encodeURIComponent(selected.id)}`}>
                      <PhoneCall className="h-3.5 w-3.5 mr-1.5" /> Call Buyer
                    </Link>
                  </Button>
                </div>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Add Lead Dialog */}
      <Dialog open={addOpen} onOpenChange={(open) => { setAddOpen(open); if (!open) setForm(emptyForm); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Buyer</DialogTitle>
            <DialogDescription>Add a buyer inquiry to your Keystone AI pipeline.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Name <span className="text-destructive">*</span></Label>
              <Input
                id="name"
                placeholder="Full name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="email@example.com"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  placeholder="+971 50 000 0000"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-2">
                <Label htmlFor="location">Target Area</Label>
                <Input
                  id="location"
                  placeholder="Dubai Marina, JBR"
                  value={form.location}
                  onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="budget">Budget</Label>
                <Input
                  id="budget"
                  placeholder="AED 1.5M - AED 2M"
                  value={form.budget}
                  onChange={(e) => setForm((f) => ({ ...f, budget: e.target.value }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-2">
                <Label htmlFor="status">Stage</Label>
                <Select value={form.status} onValueChange={(v) => setForm((f) => ({ ...f, status: v }))}>
                  <SelectTrigger id="status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="last_contact">Last Contact</Label>
                <Input
                  id="last_contact"
                  type="date"
                  value={form.last_contact}
                  onChange={(e) => setForm((f) => ({ ...f, last_contact: e.target.value }))}
                />
              </div>
            </div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => { setAddOpen(false); setForm(emptyForm); }}>
                Cancel
              </Button>
              <Button type="submit" disabled={addLead.isPending}>
                {addLead.isPending ? "Adding..." : "Add Buyer"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
