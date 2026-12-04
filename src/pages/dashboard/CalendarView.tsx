import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarCheck, Clock, MapPin, PhoneCall, Plus, Trash2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import {
  DEMO_DATA_EVENT,
  addDemoViewing,
  deleteDemoViewing,
  getDemoLeads,
  getDemoListings,
  getDemoViewings,
  toggleDemoViewingStatus,
  type DemoViewing,
} from "@/lib/demo-data";

function toYmd(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function CalendarView() {
  const [viewings, setViewings] = useState<DemoViewing[]>(() => getDemoViewings());
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [showAll, setShowAll] = useState(true);
  const [bookOpen, setBookOpen] = useState(false);

  const buyers = useMemo(() => getDemoLeads(), []);
  const listings = useMemo(() => getDemoListings().filter((l) => l.status !== "Sold"), []);

  const [buyerId, setBuyerId] = useState(buyers[0]?.id || "");
  const [propertyAddress, setPropertyAddress] = useState(listings[0]?.address || "");
  const [bookDate, setBookDate] = useState(() => toYmd(new Date()));
  const [bookTime, setBookTime] = useState("11:00 AM");
  const [bookStatus, setBookStatus] = useState<"Confirmed" | "Pending">("Confirmed");

  useEffect(() => {
    const sync = () => setViewings(getDemoViewings());
    window.addEventListener(DEMO_DATA_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(DEMO_DATA_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const bookedDates = useMemo(
    () => viewings.map((v) => new Date(`${v.date}T12:00:00`)),
    [viewings]
  );

  const todayYmd = toYmd(new Date());
  const todayCount = viewings.filter((v) => v.date === todayYmd).length;
  const pendingCount = viewings.filter((v) => v.status === "Pending").length;

  const selectedYmd = selectedDate ? toYmd(selectedDate) : null;
  const displayedViewings = useMemo(() => {
    const list = showAll || !selectedYmd
      ? viewings
      : viewings.filter((v) => v.date === selectedYmd);
    return [...list].sort((a, b) => a.date.localeCompare(b.date));
  }, [viewings, showAll, selectedYmd]);

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    const buyer = buyers.find((b) => b.id === buyerId) ?? buyers[0];
    if (!buyer || !propertyAddress) {
      toast.error("Please select a buyer and property.");
      return;
    }
    addDemoViewing({
      date: bookDate,
      time: bookTime.trim() || "11:00 AM",
      property: propertyAddress,
      buyer: buyer.name,
      leadId: buyer.id,
      status: bookStatus,
    });
    setBookOpen(false);
    toast.success(`Appointment booked for ${buyer.name}`);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold font-display tracking-tight text-foreground">
            Appointments & Viewings
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {viewings.length} scheduled {viewings.length === 1 ? "viewing" : "viewings"} · {todayCount} today · {pendingCount} pending confirmation
          </p>
        </div>
        <Button
          size="sm"
          className="rounded-md shrink-0"
          onClick={() => {
            if (selectedYmd) setBookDate(selectedYmd);
            setBookOpen(true);
          }}
        >
          <Plus className="h-4 w-4 mr-1.5" /> Book Viewing
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr] items-start">
        {/* Monthly Calendar Card */}
        <Card className="border-border/60 shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Schedule Calendar</CardTitle>
            <CardDescription className="text-xs">Highlighted dates have booked viewings</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center pt-1">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={(date) => {
                setSelectedDate(date);
                if (date) setShowAll(false);
              }}
              modifiers={{ booked: bookedDates }}
              modifiersClassNames={{
                booked: "ring-1 ring-primary/60 bg-primary/10 text-primary font-semibold",
              }}
              className="rounded-md"
            />
            <div className="w-full pt-3 mt-2 border-t border-border/50 flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <span className="h-2.5 w-2.5 rounded-full bg-primary/30 ring-1 ring-primary/60" />
                Has viewing
              </span>
              <button
                type="button"
                onClick={() => setShowAll(true)}
                className={`font-medium transition-colors ${showAll ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}
              >
                Show all ({viewings.length})
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Agenda List */}
        <Card className="border-border/60 shadow-none">
          <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
            <div>
              <div className="flex items-center gap-2">
                <CalendarCheck className="h-4 w-4 text-primary" />
                <CardTitle className="text-base font-semibold">
                  {showAll || !selectedDate
                    ? "All Upcoming Appointments"
                    : `Appointments for ${selectedDate.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}`}
                </CardTitle>
              </div>
              <CardDescription className="text-xs mt-0.5">
                {displayedViewings.length} {displayedViewings.length === 1 ? "appointment" : "appointments"} shown
              </CardDescription>
            </div>
            {!showAll && (
              <Button variant="ghost" size="sm" className="text-xs" onClick={() => setShowAll(true)}>
                View all
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {displayedViewings.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                <p className="text-sm">No viewings scheduled for this date.</p>
                <Button
                  variant="link"
                  size="sm"
                  className="mt-1 text-xs"
                  onClick={() => {
                    if (selectedYmd) setBookDate(selectedYmd);
                    setBookOpen(true);
                  }}
                >
                  + Book a viewing for this day
                </Button>
              </div>
            ) : (
              <div className="divide-y divide-border/50">
                {displayedViewings.map((v) => {
                  const initials = v.buyer
                    .split(" ")
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join("")
                    .toUpperCase();

                  return (
                    <div
                      key={v.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-1"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="h-9 w-9 rounded-full bg-primary/10 text-primary border border-primary/20 flex items-center justify-center text-xs font-semibold shrink-0 mt-0.5">
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-semibold text-primary flex items-center gap-1">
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
                                {v.status === "Confirmed" && <CheckCircle2 className="h-2.5 w-2.5 mr-1 text-green-600" />}
                                {v.status}
                              </Badge>
                            </button>
                          </div>
                          <p className="text-sm font-semibold text-foreground truncate mt-0.5">{v.buyer}</p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1 truncate">
                            <MapPin className="h-3 w-3 shrink-0" />
                            <span className="truncate">{v.property}</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0 pl-12 sm:pl-0">
                        <Button variant="outline" size="sm" className="h-8 px-2.5 text-xs gap-1 rounded-md" asChild>
                          <Link to={`/dashboard/calls?lead=${encodeURIComponent(v.leadId)}`}>
                            <PhoneCall className="h-3 w-3" /> Call
                          </Link>
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => {
                            deleteDemoViewing(v.id);
                            toast.success("Viewing removed");
                          }}
                          title="Cancel viewing"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Book Viewing Dialog */}
      <Dialog open={bookOpen} onOpenChange={setBookOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Book Property Viewing</DialogTitle>
            <DialogDescription>Schedule a tour with a buyer and property from your portfolio.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleBook} className="grid gap-3.5">
            <div className="grid gap-1.5">
              <Label>Buyer</Label>
              <Select value={buyerId} onValueChange={setBuyerId}>
                <SelectTrigger><SelectValue placeholder="Select buyer" /></SelectTrigger>
                <SelectContent>
                  {buyers.map((b) => (
                    <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label>Property</Label>
              <Select value={propertyAddress} onValueChange={setPropertyAddress}>
                <SelectTrigger><SelectValue placeholder="Select property" /></SelectTrigger>
                <SelectContent>
                  {listings.map((l) => (
                    <SelectItem key={l.id} value={l.address}>{l.address}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="book-date">Date</Label>
                <Input
                  id="book-date"
                  type="date"
                  value={bookDate}
                  onChange={(e) => setBookDate(e.target.value)}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="book-time">Time</Label>
                <Input
                  id="book-time"
                  placeholder="11:00 AM"
                  value={bookTime}
                  onChange={(e) => setBookTime(e.target.value)}
                />
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label>Status</Label>
              <Select value={bookStatus} onValueChange={(v) => setBookStatus(v as "Confirmed" | "Pending")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Confirmed">Confirmed</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setBookOpen(false)}>Cancel</Button>
              <Button type="submit">Book Viewing</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
