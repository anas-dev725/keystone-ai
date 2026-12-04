import { leads as seedLeads, calls as seedCalls, listings as seedListings, type Listing } from "@/data/mockData";

export interface DemoLead {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  status: string;
  budget: string | null;
  location?: string | null;
  last_contact: string | null;
  created_at: string;
}

export interface DemoCall {
  id: string;
  lead_id: string | null;
  date: string;
  duration: string | null;
  sentiment: string | null;
  summary: string | null;
  transcript: string | null;
  recorded: boolean | null;
  ai_insights: Record<string, unknown> | null;
  leads: { name: string } | null;
}

const LEADS_KEY = "propel_demo_leads";
const CALLS_KEY = "propel_demo_calls";
const LISTINGS_KEY = "propel_demo_listings";
const VIEWINGS_KEY = "propel_demo_viewings";
export const DEMO_DATA_EVENT = "propel-demo-data-change";

export interface DemoViewing {
  id: string;
  date: string; // YYYY-MM-DD
  time: string;
  day: string;
  property: string;
  buyer: string;
  leadId: string;
  status: "Confirmed" | "Pending";
  createdAt: string;
}

function offsetDateYmd(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatDayLabel(dateYmd: string, time: string): string {
  const today = offsetDateYmd(0);
  const tomorrow = offsetDateYmd(1);
  if (dateYmd === today) return `Today · ${time}`;
  if (dateYmd === tomorrow) return `Tomorrow · ${time}`;
  const d = new Date(`${dateYmd}T12:00:00`);
  const weekday = d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  return `${weekday} · ${time}`;
}

const seedViewings: DemoViewing[] = [
  {
    id: "v1",
    date: offsetDateYmd(0),
    time: "4:00 PM",
    day: `Today · 4:00 PM`,
    property: "Marina Residences, Dubai Marina",
    buyer: "Fatima Al Maktoum",
    leadId: "l1",
    status: "Confirmed",
    createdAt: new Date().toISOString(),
  },
  {
    id: "v2",
    date: offsetDateYmd(1),
    time: "2:30 PM",
    day: `Tomorrow · 2:30 PM`,
    property: "Mamsha Al Saadiyat, Abu Dhabi",
    buyer: "Aisha Mahmoud",
    leadId: "l9",
    status: "Confirmed",
    createdAt: new Date().toISOString(),
  },
  {
    id: "v3",
    date: offsetDateYmd(2),
    time: "11:00 AM",
    day: formatDayLabel(offsetDateYmd(2), "11:00 AM"),
    property: "Frond N Villa, Palm Jumeirah",
    buyer: "Layla Hassan",
    leadId: "l3",
    status: "Pending",
    createdAt: new Date().toISOString(),
  },
];

function daysAgoIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

function buildInitialLeads(): DemoLead[] {
  return seedLeads.map((l, idx) => ({
    id: l.id,
    name: l.name,
    email: l.email,
    phone: l.phone,
    status: l.status,
    budget: l.budget,
    location: l.location,
    last_contact: daysAgoIso(idx % 6).slice(0, 10),
    created_at: daysAgoIso(idx + 1),
  }));
}

function buildInitialCalls(): DemoCall[] {
  return seedCalls.map((c, idx) => ({
    id: c.id,
    lead_id: c.leadId,
    date: daysAgoIso(idx % 6),
    duration: c.duration,
    sentiment: c.sentiment,
    summary: c.summary,
    transcript: c.transcript ?? null,
    recorded: c.recorded,
    ai_insights: {
      sentiment: c.sentiment,
      keyInsight: c.summary,
    },
    leads: { name: c.leadName },
  }));
}

export function getDemoLeads(): DemoLead[] {
  try {
    const raw = localStorage.getItem(LEADS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoLead[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  const initial = buildInitialLeads();
  try {
    localStorage.setItem(LEADS_KEY, JSON.stringify(initial));
  } catch {
    // ignore
  }
  return initial;
}

export function addDemoLead(input: {
  name: string;
  email: string;
  phone: string;
  status: string;
  budget: string;
  location?: string;
  last_contact: string;
}): DemoLead {
  const current = getDemoLeads();
  const created: DemoLead = {
    id: `l-${Date.now()}`,
    name: input.name,
    email: input.email || null,
    phone: input.phone || null,
    status: input.status || "New",
    budget: input.budget || null,
    location: input.location || null,
    last_contact: input.last_contact || new Date().toISOString().slice(0, 10),
    created_at: new Date().toISOString(),
  };
  const next = [created, ...current];
  localStorage.setItem(LEADS_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(DEMO_DATA_EVENT));
  return created;
}

export function updateDemoLeadStatus(id: string, status: string): void {
  const current = getDemoLeads();
  const next = current.map((l) => (l.id === id ? { ...l, status } : l));
  localStorage.setItem(LEADS_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(DEMO_DATA_EVENT));
}

export function deleteDemoLead(id: string): void {
  const current = getDemoLeads();
  const next = current.filter((l) => l.id !== id);
  localStorage.setItem(LEADS_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(DEMO_DATA_EVENT));
}

export function getDemoCalls(): DemoCall[] {
  try {
    const raw = localStorage.getItem(CALLS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoCall[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  const initial = buildInitialCalls();
  try {
    localStorage.setItem(CALLS_KEY, JSON.stringify(initial));
  } catch {
    // ignore
  }
  return initial;
}

export function createDemoCall(input: {
  lead_id: string | null;
  leadName: string | null;
  duration?: string | null;
  sentiment?: string | null;
  summary?: string | null;
  transcript?: string | null;
  recorded?: boolean | null;
}): DemoCall {
  const current = getDemoCalls();
  const created: DemoCall = {
    id: `c-${Date.now()}`,
    lead_id: input.lead_id,
    date: new Date().toISOString(),
    duration: input.duration ?? "0:00",
    sentiment: input.sentiment ?? "Positive",
    summary: input.summary ?? `Call with ${input.leadName ?? "client"}`,
    transcript: input.transcript ?? null,
    recorded: input.recorded ?? true,
    ai_insights: {
      sentiment: input.sentiment ?? "Positive",
      keyInsight: input.summary ?? `Completed discovery call with ${input.leadName ?? "client"}.`,
    },
    leads: input.leadName ? { name: input.leadName } : null,
  };
  const next = [created, ...current];
  localStorage.setItem(CALLS_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(DEMO_DATA_EVENT));
  return created;
}

export function updateDemoCall(
  id: string,
  patch: Partial<Pick<DemoCall, "duration" | "sentiment" | "summary" | "transcript" | "recorded" | "ai_insights">>
): void {
  const current = getDemoCalls();
  const next = current.map((c) => (c.id === id ? { ...c, ...patch } : c));
  localStorage.setItem(CALLS_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(DEMO_DATA_EVENT));
}

export function deleteDemoCall(id: string): void {
  const current = getDemoCalls();
  const next = current.filter((c) => c.id !== id);
  localStorage.setItem(CALLS_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(DEMO_DATA_EVENT));
}

export function getDemoListings(): Listing[] {
  try {
    const raw = localStorage.getItem(LISTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Listing[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  try {
    localStorage.setItem(LISTINGS_KEY, JSON.stringify(seedListings));
  } catch {
    // ignore
  }
  return seedListings;
}

export function addDemoListing(input: {
  address: string;
  price: number;
  beds: number;
  baths: number;
  sqft: number;
  type: Listing["type"];
  status: Listing["status"];
  image?: string;
}): Listing {
  const current = getDemoListings();
  const created: Listing = {
    id: `p-${Date.now()}`,
    address: input.address,
    price: input.price,
    beds: input.beds,
    baths: input.baths,
    sqft: input.sqft,
    type: input.type,
    status: input.status,
    image: input.image || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80",
    daysOnMarket: 1,
    matchedLeads: 0,
  };
  const next = [created, ...current];
  localStorage.setItem(LISTINGS_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(DEMO_DATA_EVENT));
  return created;
}

export function getDemoViewings(): DemoViewing[] {
  try {
    const raw = localStorage.getItem(VIEWINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoViewing[];
      if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].date) return parsed;
    }
  } catch {
    // ignore
  }
  try {
    localStorage.setItem(VIEWINGS_KEY, JSON.stringify(seedViewings));
  } catch {
    // ignore
  }
  return seedViewings;
}

export function addDemoViewing(input: {
  date?: string;
  time?: string;
  day?: string;
  property: string;
  buyer: string;
  leadId: string;
  status: "Confirmed" | "Pending";
}): DemoViewing {
  const current = getDemoViewings();
  const date = input.date || offsetDateYmd(1);
  const time = input.time || "11:00 AM";
  const created: DemoViewing = {
    id: `v-${Date.now()}`,
    date,
    time,
    day: input.day || formatDayLabel(date, time),
    property: input.property,
    buyer: input.buyer,
    leadId: input.leadId,
    status: input.status,
    createdAt: new Date().toISOString(),
  };
  const next = [created, ...current];
  localStorage.setItem(VIEWINGS_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(DEMO_DATA_EVENT));
  return created;
}

export function toggleDemoViewingStatus(id: string): void {
  const current = getDemoViewings();
  const next = current.map((v) =>
    v.id === id ? { ...v, status: v.status === "Confirmed" ? "Pending" : "Confirmed" } : v
  ) as DemoViewing[];
  localStorage.setItem(VIEWINGS_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(DEMO_DATA_EVENT));
}

export function deleteDemoViewing(id: string): void {
  const current = getDemoViewings();
  const next = current.filter((v) => v.id !== id);
  localStorage.setItem(VIEWINGS_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(DEMO_DATA_EVENT));
}
