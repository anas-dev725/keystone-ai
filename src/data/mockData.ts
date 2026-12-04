export type LeadStatus = "New" | "Contacted" | "Qualified" | "Negotiating" | "Closed";
export type Sentiment = "Positive" | "Neutral" | "Negative";
export type PropertyType = "Villa" | "Apartment" | "Townhouse" | "Penthouse";
export type PropertyStatus = "Active" | "Pending" | "Sold";

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: LeadStatus;
  budget: string;
  location: string;
  timeline: string;
  source: string;
  lastContact: string;
  avatar?: string;
}

export interface CallRecord {
  id: string;
  leadId: string;
  leadName: string;
  date: string;
  duration: string;
  durationMinutes: number;
  recorded: boolean;
  sentiment: Sentiment;
  summary: string;
  transcript?: string;
}

export interface Listing {
  id: string;
  address: string;
  price: number;
  beds: number;
  baths: number;
  sqft: number;
  type: PropertyType;
  status: PropertyStatus;
  image: string;
  daysOnMarket: number;
  matchedLeads: number;
}

export interface BuyerInsight {
  leadId: string;
  leadName: string;
  budget: string;
  locationPreferences: string[];
  timeline: string;
  objections: string[];
  recommendedListings: { listingId: string; rationale: string }[];
}

export const leads: Lead[] = [
  { id: "l1", name: "Fatima Al Maktoum", email: "fatima.m@email.com", phone: "+971 50 123 4567", status: "Qualified", budget: "AED 3.5M - AED 5M", location: "Dubai Marina", timeline: "3 months", source: "Property Finder", lastContact: "2026-02-11" },
  { id: "l2", name: "Ahmed Al Nahyan", email: "ahmed.n@email.com", phone: "+971 55 234 5678", status: "New", budget: "AED 1.8M - AED 2.5M", location: "Al Reem Island, Abu Dhabi", timeline: "6 months", source: "Referral", lastContact: "2026-02-13" },
  { id: "l3", name: "Layla Hassan", email: "layla.h@email.com", phone: "+971 52 345 6789", status: "Negotiating", budget: "AED 8M - AED 12M", location: "Palm Jumeirah", timeline: "1 month", source: "Open House", lastContact: "2026-02-10" },
  { id: "l4", name: "Omar Khalifa", email: "omar.k@email.com", phone: "+971 56 456 7890", status: "Contacted", budget: "AED 2M - AED 3M", location: "JVC, Dubai", timeline: "4 months", source: "Bayut", lastContact: "2026-02-09" },
  { id: "l5", name: "Sara Al Qasimi", email: "sara.q@email.com", phone: "+971 50 567 8901", status: "Closed", budget: "AED 4.2M", location: "Downtown Dubai", timeline: "Closed", source: "Instagram Ad", lastContact: "2026-02-01" },
  { id: "l6", name: "Khalid Bin Rashid", email: "khalid.r@email.com", phone: "+971 54 678 9012", status: "Qualified", budget: "AED 2.5M - AED 3.5M", location: "Yas Island, Abu Dhabi", timeline: "2 months", source: "Property Finder", lastContact: "2026-02-12" },
  { id: "l7", name: "Noor Al Suwaidi", email: "noor.s@email.com", phone: "+971 58 789 0123", status: "New", budget: "AED 1.2M - AED 1.8M", location: "Al Furjan, Dubai", timeline: "8 months", source: "Facebook Ad", lastContact: "2026-02-13" },
  { id: "l8", name: "Rashid Al Falasi", email: "rashid.f@email.com", phone: "+971 50 890 1234", status: "Contacted", budget: "AED 5M - AED 7M", location: "Emirates Hills", timeline: "2 months", source: "Referral", lastContact: "2026-02-08" },
  { id: "l9", name: "Aisha Mahmoud", email: "aisha.m@email.com", phone: "+971 55 901 2345", status: "Negotiating", budget: "AED 2.8M - AED 3.5M", location: "Saadiyat Island, Abu Dhabi", timeline: "1 month", source: "Open House", lastContact: "2026-02-12" },
];

export const calls: CallRecord[] = [
  { id: "c1", leadId: "l1", leadName: "Fatima Al Maktoum", date: "2026-02-11", duration: "18:32", durationMinutes: 18, recorded: true, sentiment: "Positive", summary: "Very interested in 3BR apartments in Dubai Marina with sea views. Prefers move-in ready units with covered parking.", transcript: "Agent: Hi Fatima, thank you for taking my call today.\nFatima: Thank you, I've been exploring properties in Dubai Marina and I'm very excited about the area.\nAgent: That's wonderful! What features are most important to you?\nFatima: I really want sea views and covered parking. A modern kitchen is essential too.\nAgent: I have some excellent listings that match perfectly. Let me send those over to you.\nFatima: That sounds great, I'm available for viewings this weekend.\nAgent: Perfect, I'll arrange viewings for Saturday. Is morning or afternoon better?\nFatima: Morning would be ideal, around 10 AM." },
  { id: "c2", leadId: "l3", leadName: "Layla Hassan", date: "2026-02-10", duration: "24:15", durationMinutes: 24, recorded: true, sentiment: "Positive", summary: "Ready to make an offer on the Palm Jumeirah villa. Discussed pricing strategy and payment plan options.", transcript: "Agent: Layla, great news about the Palm Jumeirah property.\nLayla: Yes, I've been thinking about it all week. I want to move forward with an offer.\nAgent: Wonderful! The developer is offering a 60/40 payment plan.\nLayla: That works well for me. What's the best offer strategy?\nAgent: Given the current market, I'd suggest starting at AED 9.5M.\nLayla: That sounds reasonable. Let's proceed." },
  { id: "c3", leadId: "l4", leadName: "Omar Khalifa", date: "2026-02-09", duration: "12:45", durationMinutes: 12, recorded: true, sentiment: "Neutral", summary: "Still exploring options in JVC. Interested in townhouses but open to apartments if the price is right.", transcript: "Agent: Omar, how is the property search going?\nOmar: I'm still looking around. JVC is my top choice but I'm flexible.\nAgent: Have you considered some of the newer projects in Dubai Hills Estate?\nOmar: I haven't, tell me more about those.\nAgent: There are some excellent townhouses launching soon with competitive prices." },
  { id: "c4", leadId: "l2", leadName: "Ahmed Al Nahyan", date: "2026-02-13", duration: "8:20", durationMinutes: 8, recorded: false, sentiment: "Positive", summary: "Initial consultation call. Excited about Al Reem Island waterfront apartments. Scheduled viewing for Saturday." },
  { id: "c5", leadId: "l6", leadName: "Khalid Bin Rashid", date: "2026-02-12", duration: "15:50", durationMinutes: 15, recorded: true, sentiment: "Neutral", summary: "Interested in Yas Island but concerned about distance from Abu Dhabi city center. Exploring options near the Corniche." },
  { id: "c6", leadId: "l8", leadName: "Rashid Al Falasi", date: "2026-02-08", duration: "22:10", durationMinutes: 22, recorded: true, sentiment: "Negative", summary: "Frustrated with current villa prices in Emirates Hills. May need to adjust budget or consider Dubai Hills Estate instead." },
  { id: "c7", leadId: "l9", leadName: "Aisha Mahmoud", date: "2026-02-12", duration: "19:05", durationMinutes: 19, recorded: true, sentiment: "Positive", summary: "Narrowed down to two properties on Saadiyat Island. Planning second viewings this week. Very positive about the cultural district." },
  { id: "c8", leadId: "l7", leadName: "Noor Al Suwaidi", date: "2026-02-13", duration: "10:30", durationMinutes: 10, recorded: false, sentiment: "Neutral", summary: "First-time buyer, needs guidance on mortgage pre-approval process and Golden Visa eligibility." },
];

export const listings: Listing[] = [
  { id: "p1", address: "Marina Residences, Dubai Marina", price: 3800000, beds: 3, baths: 3, sqft: 2200, type: "Apartment", status: "Active", image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80", daysOnMarket: 12, matchedLeads: 2 },
  { id: "p2", address: "Frond N Villa, Palm Jumeirah", price: 10500000, beds: 5, baths: 6, sqft: 5800, type: "Villa", status: "Pending", image: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80", daysOnMarket: 5, matchedLeads: 1 },
  { id: "p3", address: "Bloom Gardens, Al Salam St, Abu Dhabi", price: 2400000, beds: 3, baths: 3, sqft: 2800, type: "Townhouse", status: "Active", image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80", daysOnMarket: 21, matchedLeads: 2 },
  { id: "p4", address: "District One, MBR City, Dubai", price: 1900000, beds: 2, baths: 2, sqft: 1400, type: "Apartment", status: "Active", image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80", daysOnMarket: 8, matchedLeads: 1 },
  { id: "p5", address: "The Address Residences, Downtown Dubai", price: 4500000, beds: 2, baths: 3, sqft: 1800, type: "Apartment", status: "Active", image: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80", daysOnMarket: 15, matchedLeads: 1 },
  { id: "p6", address: "West Yas Villas, Yas Island, Abu Dhabi", price: 3200000, beds: 4, baths: 4, sqft: 3500, type: "Villa", status: "Active", image: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80", daysOnMarket: 30, matchedLeads: 1 },
  { id: "p7", address: "Boulevard Point, Downtown Dubai", price: 4200000, beds: 3, baths: 3, sqft: 1900, type: "Apartment", status: "Sold", image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80", daysOnMarket: 3, matchedLeads: 0 },
  { id: "p8", address: "Mamsha Al Saadiyat, Abu Dhabi", price: 3100000, beds: 3, baths: 3, sqft: 2400, type: "Apartment", status: "Active", image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80", daysOnMarket: 18, matchedLeads: 2 },
  { id: "p9", address: "Sobha Hartland, MBR City, Dubai", price: 2200000, beds: 2, baths: 2, sqft: 1300, type: "Apartment", status: "Active", image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80", daysOnMarket: 25, matchedLeads: 1 },
  { id: "p10", address: "Sky Collection Penthouse, JBR, Dubai", price: 18000000, beds: 4, baths: 5, sqft: 6200, type: "Penthouse", status: "Active", image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80", daysOnMarket: 10, matchedLeads: 0 },
  { id: "p11", address: "Emaar Beachfront, Dubai Harbour", price: 5200000, beds: 3, baths: 4, sqft: 2600, type: "Apartment", status: "Active", image: "https://images.unsplash.com/photo-1567767292278-a4f21aa2d36e?w=800&q=80", daysOnMarket: 7, matchedLeads: 1 },
  { id: "p12", address: "Al Bandar Residences, Al Raha Beach, Abu Dhabi", price: 1750000, beds: 2, baths: 2, sqft: 1350, type: "Apartment", status: "Active", image: "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800&q=80", daysOnMarket: 14, matchedLeads: 1 },
  { id: "p13", address: "Jumeirah Golf Estates Villa, Dubai", price: 7800000, beds: 5, baths: 5, sqft: 4800, type: "Villa", status: "Active", image: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800&q=80", daysOnMarket: 19, matchedLeads: 2 },
  { id: "p14", address: "Bluewaters Residences, Bluewaters Island, Dubai", price: 6500000, beds: 3, baths: 4, sqft: 2900, type: "Apartment", status: "Pending", image: "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800&q=80", daysOnMarket: 4, matchedLeads: 3 },
  { id: "p15", address: "Creek Harbour Tower, Dubai Creek", price: 2800000, beds: 2, baths: 2, sqft: 1500, type: "Apartment", status: "Active", image: "https://images.unsplash.com/photo-1574362848149-11496d93a7c7?w=800&q=80", daysOnMarket: 22, matchedLeads: 1 },
  { id: "p16", address: "DAMAC Hills 2 Townhouse, Dubai", price: 1600000, beds: 3, baths: 3, sqft: 2100, type: "Townhouse", status: "Active", image: "https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?w=800&q=80", daysOnMarket: 35, matchedLeads: 0 },
  { id: "p17", address: "One at Palm Jumeirah, Dubai", price: 25000000, beds: 4, baths: 6, sqft: 7500, type: "Penthouse", status: "Active", image: "https://images.unsplash.com/photo-1600573472550-8090b5e0745e?w=800&q=80", daysOnMarket: 6, matchedLeads: 1 },
  { id: "p18", address: "Reem Hills Villa, Al Reem Island, Abu Dhabi", price: 4100000, beds: 4, baths: 5, sqft: 3800, type: "Villa", status: "Active", image: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=800&q=80", daysOnMarket: 11, matchedLeads: 2 },
  { id: "p19", address: "City Walk Residences, Al Wasl, Dubai", price: 3400000, beds: 2, baths: 3, sqft: 1700, type: "Apartment", status: "Active", image: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800&q=80", daysOnMarket: 16, matchedLeads: 1 },
  { id: "p20", address: "Arabian Ranches III Villa, Dubai", price: 2900000, beds: 4, baths: 4, sqft: 3200, type: "Villa", status: "Active", image: "https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?w=800&q=80", daysOnMarket: 28, matchedLeads: 2 },
];

export const buyerInsights: BuyerInsight[] = [
  { leadId: "l1", leadName: "Fatima Al Maktoum", budget: "AED 3.5M - AED 5M", locationPreferences: ["Dubai Marina", "JBR", "Bluewaters Island"], timeline: "3 months", objections: ["Must have sea views", "HOA fees above AED 25K/yr"], recommendedListings: [{ listingId: "p1", rationale: "3BR in Dubai Marina within budget, full sea views with parking" }, { listingId: "p5", rationale: "Downtown location, premium finishes, close to Dubai Mall" }] },
  { leadId: "l3", leadName: "Layla Hassan", budget: "AED 8M - AED 12M", locationPreferences: ["Palm Jumeirah", "Emirates Hills", "Dubai Hills"], timeline: "1 month", objections: ["Needs private pool", "Prefers garden-facing plots"], recommendedListings: [{ listingId: "p2", rationale: "5BR Palm villa with private beach access, currently pending" }] },
  { leadId: "l6", leadName: "Khalid Bin Rashid", budget: "AED 2.5M - AED 3.5M", locationPreferences: ["Yas Island", "Saadiyat Island", "Al Raha Beach"], timeline: "2 months", objections: ["Distance to Abu Dhabi CBD", "Community facilities quality"], recommendedListings: [{ listingId: "p6", rationale: "Yas Island villa near F1 circuit, family-friendly community" }] },
  { leadId: "l9", leadName: "Aisha Mahmoud", budget: "AED 2.8M - AED 3.5M", locationPreferences: ["Saadiyat Island", "Al Reem Island", "Corniche Area"], timeline: "1 month", objections: ["Needs 3+ bedrooms", "Wants covered parking"], recommendedListings: [{ listingId: "p8", rationale: "3BR Saadiyat beachfront apartment, within budget, premium community" }] },
  { leadId: "l4", leadName: "Omar Khalifa", budget: "AED 2M - AED 3M", locationPreferences: ["JVC", "Dubai Hills Estate", "Town Square"], timeline: "4 months", objections: ["Limited inventory in price range", "Prefers newer handover-ready projects"], recommendedListings: [{ listingId: "p9", rationale: "Sobha Hartland apartment, premium quality, recently handed over" }, { listingId: "p4", rationale: "District One apartment, master community with lagoon access" }] },
  { leadId: "l10", leadName: "Muhammad Afnan", budget: "AED 1.5M - AED 2M", locationPreferences: ["Dubai Marina", "Downtown Dubai"], timeline: "2 months", objections: ["HOA fees above AED 15K/yr", "Distance from Metro"], recommendedListings: [{ listingId: "p4", rationale: "District One apartment within budget, modern finishes and lagoon access" }, { listingId: "p9", rationale: "Sobha Hartland with premium quality at a competitive price point" }] },
];

export const overviewStats = {
  totalLeads: 9,
  callsThisWeek: 5,
  conversionRate: 11.1,
  pipelineValue: "AED 15.8M",
};

export const leadsByStatus = [
  { status: "New", count: 2, fill: "hsl(168, 80%, 36%)" },
  { status: "Contacted", count: 2, fill: "hsl(200, 70%, 50%)" },
  { status: "Qualified", count: 2, fill: "hsl(45, 90%, 50%)" },
  { status: "Negotiating", count: 2, fill: "hsl(280, 60%, 55%)" },
  { status: "Closed", count: 1, fill: "hsl(140, 60%, 45%)" },
];
