import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import {
  Phone,
  Users,
  CheckCircle2,
  ArrowRight,
  Menu,
  X,
  Sun,
  Moon,
  CalendarCheck,
  MapPin,
  Bed,
  Bath,
  Maximize,
  Lightbulb,
  AlertTriangle,
  LayoutDashboard,
  Brain,
  Building,
  Quote,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { useTheme } from "next-themes";

const HERO_RESIDENCE_IMG = "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80";
const MARINA_APT_IMG = "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80";

// ─── LOGO ───────────────────────────────────────────────
const Logo = ({
  className = "",
  textSize = "text-xl",
  light = false,
}: {
  className?: string;
  iconSize?: string;
  textSize?: string;
  light?: boolean;
}) => (
  <div className={`flex items-center gap-2.5 ${className}`}>
    <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
      <BrandMark className="h-5 w-5 text-primary-foreground" />
    </div>
    <span className={`font-display ${textSize} font-bold tracking-tight ${light ? "text-footer-foreground" : "text-foreground"}`}>
      Keystone <span className="text-primary">AI</span>
    </span>
  </div>
);

// ─── DARK MODE TOGGLE ───────────────────────────────────
const DarkModeToggle = () => {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors duration-200"
      aria-label="Toggle dark mode"
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
};

// ─── NAVBAR ─────────────────────────────────────────────
const navLinks = [
  { label: "Platform", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Why Keystone", href: "#compare" },
  { label: "FAQ", href: "#faq" },
];

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 border-b ${
        scrolled
          ? "bg-background/90 backdrop-blur-md border-border/80"
          : "bg-background/60 backdrop-blur-sm border-border/40"
      }`}
    >
      <div className="container mx-auto flex items-center justify-between h-[70px] px-4 lg:px-6">
        <Link to="/" className="shrink-0">
          <Logo />
        </Link>
        <div className="hidden lg:flex items-center gap-8 text-[13.5px] font-medium tracking-[0.01em]">
          {navLinks.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="relative py-1 text-muted-foreground hover:text-foreground transition-colors duration-200 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[1.5px] after:bg-primary after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200"
            >
              {l.label}
            </a>
          ))}
        </div>
        <div className="hidden lg:flex items-center gap-1.5">
          <DarkModeToggle />
          <span className="h-4 w-px bg-border/70 mx-1.5" />
          <Button variant="ghost" size="sm" className="rounded-md text-muted-foreground hover:text-foreground" asChild>
            <Link to="/signin">Sign In</Link>
          </Button>
          <Button size="sm" className="rounded-md px-4 font-medium" asChild>
            <Link to="/signup">
              Get Started <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
        <div className="lg:hidden flex items-center gap-1">
          <DarkModeToggle />
          <button
            type="button"
            className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-background border-b border-border px-4 pb-4"
          >
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setMobileOpen(false)}
                className="block py-2.5 text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
              >
                {l.label}
              </a>
            ))}
            <div className="flex gap-2 mt-3">
              <Button variant="outline" size="sm" asChild className="flex-1">
                <Link to="/signin">Sign In</Link>
              </Button>
              <Button size="sm" asChild className="flex-1">
                <Link to="/signup">Get Started</Link>
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

// ─── NATIVE CHARCOAL & COPPER DASHBOARD PREVIEW ─────────
const NativeDashboardPreview = () => (
  <div className="rounded-xl border border-border/80 bg-card shadow-xl overflow-hidden text-left">
    {/* Window chrome */}
    <div className="h-10 border-b border-border/70 bg-muted/40 px-4 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="h-5 w-5 rounded bg-primary flex items-center justify-center">
          <BrandMark className="h-3.5 w-3.5 text-primary-foreground" />
        </div>
        <span className="text-xs font-semibold text-foreground">Keystone AI — Brokerage Workspace</span>
      </div>
      <div className="flex items-center gap-2">
        <Badge variant="outline" className="text-[10px] font-normal hidden sm:inline-flex">Today: 2 Viewings</Badge>
        <Badge variant="secondary" className="text-[10px] font-medium">Pipeline: AED 38.3M</Badge>
      </div>
    </div>

    <div className="grid lg:grid-cols-[170px_1fr]">
      {/* Mini Sidebar */}
      <div className="hidden lg:flex flex-col justify-between border-r border-border/60 bg-cta-bg text-cta-foreground p-3">
        <div className="space-y-1 text-[11px]">
          {[
            { icon: LayoutDashboard, label: "Overview", active: true },
            { icon: Users, label: "Leads", count: "9" },
            { icon: Phone, label: "Call Center" },
            { icon: CalendarCheck, label: "Viewings", count: "3" },
            { icon: Brain, label: "AI Insights" },
            { icon: Building, label: "Listings", count: "20" },
          ].map((item) => (
            <div
              key={item.label}
              className={`flex items-center justify-between px-2.5 py-1.5 rounded-md ${
                item.active
                  ? "bg-white/10 text-primary font-medium"
                  : "text-cta-foreground/65"
              }`}
            >
              <span className="flex items-center gap-2">
                <item.icon className="h-3.5 w-3.5" />
                {item.label}
              </span>
              {item.count && (
                <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-white/10 text-cta-foreground/80">
                  {item.count}
                </span>
              )}
            </div>
          ))}
        </div>
        <div className="rounded-lg border border-white/10 bg-white/5 p-2.5 space-y-1">
          <p className="text-[9px] uppercase tracking-wider text-cta-foreground/50">Active Demand</p>
          <p className="text-xs font-bold text-cta-foreground">AED 38.3M</p>
          <p className="text-[10px] text-primary font-medium">8 active buyers</p>
        </div>
      </div>

      {/* Main Workspace Area */}
      <div className="p-4 sm:p-5 space-y-4 bg-background/40">
        {/* Top KPI Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {[
            { label: "Active Buyers", val: "9", sub: "1 closed deal" },
            { label: "Client Calls (7d)", val: "8", sub: "50% positive" },
            { label: "Scheduled Tours", val: "3", sub: "1 today · 4:00 PM" },
            { label: "Deal Volume", val: "AED 38.3M", sub: "Across 8 buyers" },
          ].map((k) => (
            <div key={k.label} className="rounded-lg border border-border/60 bg-card p-2.5">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{k.label}</p>
              <p className="text-base font-bold text-foreground mt-0.5">{k.val}</p>
              <p className="text-[10px] text-muted-foreground">{k.sub}</p>
            </div>
          ))}
        </div>

        {/* Lower Split: Call Insights + Property Match */}
        <div className="grid lg:grid-cols-[1.2fr_1fr] gap-4">
          <div className="space-y-3">
            {/* Call Insight Card */}
            <div className="rounded-lg border border-border/60 bg-card p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-7 w-7 rounded-full bg-primary/15 text-primary flex items-center justify-center text-[10px] font-bold">
                    LH
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-foreground">Layla Hassan · Call Summary</p>
                    <p className="text-[10px] text-muted-foreground">Palm Jumeirah · AED 8M–12M · 1 month</p>
                  </div>
                </div>
                <Badge variant="destructive" className="text-[10px] font-normal">Urgent</Badge>
              </div>
              <div className="rounded-md bg-muted/40 border border-border/50 p-2.5 text-[11px] text-muted-foreground leading-relaxed">
                <span className="font-semibold text-foreground">Key Takeaway:</span> Cash buyer seeking 4–5BR villa with private pool. Main objection: transfer fee clarity before making an offer.
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Badge variant="outline" className="text-[10px] border-primary/40 text-primary">Private Pool</Badge>
                <Badge variant="outline" className="text-[10px] border-primary/40 text-primary">Cash Buyer</Badge>
                <Badge variant="outline" className="text-[10px] border-destructive/40 text-destructive">
                  <AlertTriangle className="h-2.5 w-2.5 mr-1" /> Transfer Fees
                </Badge>
              </div>
            </div>

            {/* Upcoming Viewing Row */}
            <div className="rounded-lg border border-border/60 bg-card px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <CalendarCheck className="h-4 w-4 text-primary shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-foreground truncate">Today · 4:00 PM — Marina Residences</p>
                  <p className="text-[10px] text-muted-foreground truncate">Buyer: Fatima Al Maktoum</p>
                </div>
              </div>
              <Badge variant="secondary" className="text-[10px] shrink-0">Confirmed</Badge>
            </div>
          </div>

          {/* Right: Matched Property Card (kept the residence image) */}
          <div className="rounded-lg border border-border/60 bg-card overflow-hidden flex flex-col">
            <div className="relative aspect-[16/9] bg-muted overflow-hidden">
              <img src={HERO_RESIDENCE_IMG} alt="Reem Hills Villa, Abu Dhabi" className="w-full h-full object-cover" />
              <Badge className="absolute top-2.5 left-2.5 text-[10px] font-medium">96% Buyer Match</Badge>
            </div>
            <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-sm font-bold text-foreground">AED 4,200,000</p>
                  <span className="text-[10px] text-muted-foreground">Villa · Active</span>
                </div>
                <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5 truncate">
                  <MapPin className="h-3 w-3 text-primary shrink-0" />
                  Reem Hills Villa, Abu Dhabi
                </p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-border/50 text-[11px] text-muted-foreground">
                <div className="flex items-center gap-2.5">
                  <span className="flex items-center gap-1"><Bed className="h-3 w-3" />4</span>
                  <span className="flex items-center gap-1"><Bath className="h-3 w-3" />5</span>
                  <span className="flex items-center gap-1"><Maximize className="h-3 w-3" />3,800 sqft</span>
                </div>
                <span className="text-primary font-medium">3 Buyers</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

// ─── HERO (CENTERED WITH DYNAMIC ROTATING PHRASE) ──────
const rotatingWords = ["Call Intelligence", "Buyer Insights", "Smart Recommendations", "Deal Acceleration"];

const Hero = () => {
  const [wordIndex, setWordIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % rotatingWords.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative pt-32 pb-20 border-b border-border/50 overflow-hidden" style={{ background: "var(--gradient-hero)" }}>
      <div className="container mx-auto px-4 max-w-6xl text-center relative z-10">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary mb-5">
          Built for Real Estate Brokerages
        </p>
        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground leading-[1.12] tracking-tight max-w-4xl mx-auto">
          Close More Deals with{" "}
          <span className="relative inline-block">
            <AnimatePresence mode="wait">
              <motion.span
                key={rotatingWords[wordIndex]}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.35 }}
                className="text-primary inline-block"
              >
                {rotatingWords[wordIndex]}
              </motion.span>
            </AnimatePresence>
          </span>
        </h1>
        <p className="mt-6 text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Your CRM that listens to calls, understands buyers, and tells you exactly which property to pitch next.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button size="lg" className="rounded-md px-7 h-11 font-medium" asChild>
            <Link to="/signin">
              Open Live Demo <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" className="rounded-md px-7 h-11 font-medium" asChild>
            <Link to="/signup">Create Account</Link>
          </Button>
        </div>
        <div className="mt-14 max-w-5xl mx-auto">
          <NativeDashboardPreview />
        </div>
      </div>
    </section>
  );
};

// ─── WORKFLOW SECTION (2-COLUMN EDITORIAL SPLIT) ─────────
const workflowPillars = [
  {
    num: "01",
    icon: Users,
    title: "Buyer Pipeline",
    tag: "Replaces messy spreadsheets",
    desc: "Track every buyer from first inquiry to closing with target areas, AED budgets, urgency scores, and 1-click stage updates.",
  },
  {
    num: "02",
    icon: Phone,
    title: "Client Call Desk",
    tag: "No forgotten call notes",
    desc: "Place and receive calls directly inside your workspace with live transcription, sentiment tracking, and instant buyer context.",
  },
  {
    num: "03",
    icon: Lightbulb,
    title: "Buyer Intelligence",
    tag: "Know what stalls every deal",
    desc: "Surface recurring objections—like service charges, handover dates, or school proximity—and match listings against real requirements.",
  },
  {
    num: "04",
    icon: CalendarCheck,
    title: "Viewings & Portfolio",
    tag: "Turns calls into property tours",
    desc: "Schedule confirmed viewings straight from any listing, track confirmed vs. pending tours on a calendar, and share via WhatsApp or email.",
  },
];

const WorkflowSection = () => (
  <section id="features" className="py-20 lg:py-24 bg-background">
    <div className="container mx-auto px-4 lg:px-6 max-w-6xl">
      <div className="grid lg:grid-cols-[0.85fr_1.15fr] gap-10 lg:gap-16 items-start">
        {/* Left sticky editorial column */}
        <div className="lg:sticky lg:top-28 space-y-5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            The Platform
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground tracking-tight leading-tight">
            One desk from first call to property tour.
          </h2>
          <p className="text-muted-foreground text-base leading-relaxed">
            Instead of juggling spreadsheets, phone logs, and listing portals, Keystone AI connects every step of a brokerage deal.
          </p>
          <div className="pt-2">
            <Button variant="outline" size="sm" className="rounded-md" asChild>
              <Link to="/signin">
                Explore the Workspace <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>

        {/* Right clean editorial rows */}
        <div className="divide-y divide-border/70 border-y border-border/70">
          {workflowPillars.map((p) => (
            <div key={p.title} className="py-6 flex items-start gap-4 sm:gap-5 group">
              <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                <p.icon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-mono text-muted-foreground">{p.num}</span>
                    <h3 className="font-display text-base sm:text-lg font-semibold text-foreground">{p.title}</h3>
                  </div>
                  <span className="text-[11px] font-medium text-primary">{p.tag}</span>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{p.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

// ─── HOW IT WORKS (NATIVE CHARCOAL & COPPER STEP PREVIEWS) ──
const steps = [
  {
    num: "01",
    title: "Call straight from the buyer record",
    desc: "Pick any active buyer, see their target area and budget before dialing, and launch the call in one click.",
  },
  {
    num: "02",
    title: "Capture live transcript & objections",
    desc: "Every requirement, budget shift, and concern (like HOA fees or handover timelines) is captured automatically.",
  },
  {
    num: "03",
    title: "Review the auto-updated buyer dossier",
    desc: "Urgency, financing status, and key takeaways appear in Buyer Intelligence without typing manual notes.",
  },
  {
    num: "04",
    title: "Match listings & book the viewing",
    desc: "Shortlist matching properties, share details over WhatsApp or email, and lock the tour on your calendar.",
  },
];

const StepPreviewCard = ({ stepIndex }: { stepIndex: number }) => {
  if (stepIndex === 0) {
    return (
      <div className="rounded-xl border border-border/80 bg-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="h-10 w-10 rounded-full bg-primary/15 text-primary border border-primary/25 flex items-center justify-center text-xs font-bold">
              FM
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">Fatima Al Maktoum</p>
              <p className="text-xs text-muted-foreground">Dubai Marina · AED 3.5M – AED 5M</p>
            </div>
          </div>
          <Badge variant="secondary" className="text-[11px]">Qualified</Badge>
        </div>
        <div className="rounded-lg border border-border/60 bg-muted/30 p-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-green-500 animate-pulse" />
            <span className="text-xs font-medium text-foreground">Call in progress · 02:14</span>
          </div>
          <Badge variant="destructive" className="text-[10px]">REC</Badge>
        </div>
        <p className="text-xs text-muted-foreground">
          Next step: Confirm availability for Saturday 10:00 AM Marina Residences viewing.
        </p>
      </div>
    );
  }

  if (stepIndex === 1) {
    return (
      <div className="rounded-xl border border-border/80 bg-card p-6 space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-border/60">
          <span className="text-xs font-semibold text-foreground">Live Call Transcript</span>
          <Badge variant="secondary" className="text-[10px]">Positive Sentiment</Badge>
        </div>
        <div className="space-y-2.5 text-xs">
          <div className="rounded-lg bg-muted/50 border border-border/60 p-3 max-w-[85%]">
            <p className="text-[10px] font-semibold text-muted-foreground mb-0.5">Agent</p>
            <p className="text-foreground">What are your must-haves besides the sea view in Dubai Marina?</p>
          </div>
          <div className="rounded-lg bg-primary/10 p-3 max-w-[85%] ml-auto">
            <p className="text-[10px] font-semibold text-primary mb-0.5">Fatima (Buyer)</p>
            <p className="text-foreground">Covered parking is a must, and I'm worried about high service charges.</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5 pt-1">
          <Badge variant="outline" className="text-[10px] border-primary/40 text-primary">Sea Views</Badge>
          <Badge variant="outline" className="text-[10px] border-primary/40 text-primary">Covered Parking</Badge>
          <Badge variant="outline" className="text-[10px] border-destructive/40 text-destructive">
            <AlertTriangle className="h-2.5 w-2.5 mr-1" /> Service Charges
          </Badge>
        </div>
      </div>
    );
  }

  if (stepIndex === 2) {
    return (
      <div className="rounded-xl border border-border/80 bg-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[11px] font-bold">
              FM
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">Fatima Al Maktoum</p>
              <p className="text-[11px] text-muted-foreground">Timeline: 3 months · Mortgage pre-approved</p>
            </div>
          </div>
          <Badge variant="secondary" className="text-[10px]">High Intent</Badge>
        </div>
        <div className="rounded-lg bg-muted/40 border border-border/60 p-3.5 space-y-1">
          <div className="flex items-center gap-1.5">
            <Lightbulb className="h-3.5 w-3.5 text-primary" />
            <span className="text-[10px] font-semibold uppercase tracking-wider text-foreground">Key Takeaway</span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Motivated 3BR buyer focused on sea views and covered parking. Ready for weekend viewings if service charges are under AED 25K/yr.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border/80 bg-card overflow-hidden">
      <div className="relative aspect-[16/8.5] bg-muted overflow-hidden">
        <img src={MARINA_APT_IMG} alt="Marina Residences, Dubai Marina" className="w-full h-full object-cover" />
        <Badge className="absolute top-3 left-3 text-[10px]">98% Match</Badge>
        <Badge variant="secondary" className="absolute top-3 right-3 text-[10px] bg-background/90">Confirmed · Sat 10:00 AM</Badge>
      </div>
      <div className="p-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-foreground">AED 3,800,000</p>
          <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
            <MapPin className="h-3 w-3 text-primary" /> Marina Residences, Dubai Marina
          </p>
        </div>
        <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><Bed className="h-3 w-3" />3</span>
          <span className="flex items-center gap-1"><Bath className="h-3 w-3" />3</span>
          <span className="flex items-center gap-1"><Maximize className="h-3 w-3" />2,200</span>
        </div>
      </div>
    </div>
  );
};

const HowItWorks = () => {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <section id="how-it-works" className="py-20 bg-muted/35 border-y border-border/50">
      <div className="container mx-auto px-4 lg:px-6 max-w-6xl">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary mb-2">
            Workflow
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
            How a call turns into a booked tour.
          </h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-2.5">
            {steps.map((s, i) => (
              <div
                key={s.num}
                className={`flex items-start gap-4 p-4 rounded-xl cursor-pointer transition-colors border ${
                  activeStep === i
                    ? "bg-card border-primary/40"
                    : "border-transparent hover:bg-card/60"
                }`}
                onClick={() => setActiveStep(i)}
                onMouseEnter={() => setActiveStep(i)}
              >
                <div
                  className={`shrink-0 h-10 w-10 rounded-lg flex items-center justify-center font-display font-bold text-xs transition-colors ${
                    activeStep === i
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {s.num}
                </div>
                <div>
                  <h3 className="font-display text-sm sm:text-base font-semibold text-foreground">{s.title}</h3>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mt-1">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeStep}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <StepPreviewCard stepIndex={activeStep} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

// ─── BEFORE VS AFTER IMPACT SECTION (REPLACES GENERIC 4-NUMBER STRIP) ─
const impactComparisons = [
  {
    label: "Post-Call CRM Prep",
    before: "45 min typing notes",
    after: "Instant buyer brief",
    detail: "Budgets, target areas, and objections are captured automatically as you speak.",
  },
  {
    label: "Property Matching",
    before: "Manual portal filtering",
    after: "Matched on the call",
    detail: "Surface fit scores and risk flags against your active portfolio immediately.",
  },
  {
    label: "Viewing Follow-Ups",
    before: "Scattered WhatsApp reminders",
    after: "One viewing calendar",
    detail: "Confirm tours, track pending buyers, and act on today's urgent alerts in one place.",
  },
];

const ImpactStrip = () => (
  <section className="py-20 bg-background border-b border-border/50">
    <div className="container mx-auto px-4 lg:px-6 max-w-6xl">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary mb-2">
          The Difference
        </p>
        <h2 className="font-display text-3xl font-bold text-foreground tracking-tight">
          Less admin between calls. More confirmed viewings.
        </h2>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {impactComparisons.map((item) => (
          <div key={item.label} className="rounded-xl border border-border/70 bg-card p-6 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{item.label}</p>
            <div className="space-y-1.5">
              <p className="text-xs text-muted-foreground line-through decoration-muted-foreground/50">{item.before}</p>
              <p className="font-display text-xl font-bold text-primary flex items-center gap-1.5">
                <ArrowRight className="h-4 w-4 shrink-0" />
                {item.after}
              </p>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed pt-2 border-t border-border/50">
              {item.detail}
            </p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

// ─── COMPARISON TABLE ───────────────────────────────────
const diffFeatures = [
  { feature: "Buyer Pipeline & Stage Tracking", keystone: true, generic: true, recording: false },
  { feature: "Real-Time Call Transcription & Sentiment", keystone: true, generic: false, recording: true },
  { feature: "Auto-Extracted Budgets & Objections", keystone: true, generic: false, recording: false },
  { feature: "Portfolio Matching by Buyer Brief", keystone: true, generic: false, recording: false },
  { feature: "Integrated Property Viewing Calendar", keystone: true, generic: false, recording: false },
];

const Differentiators = () => (
  <section id="compare" className="py-20 bg-background">
    <div className="container mx-auto px-4 lg:px-6 max-w-5xl">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary mb-2">
          Why Keystone AI
        </p>
        <h2 className="font-display text-3xl font-bold text-foreground tracking-tight">
          Purpose-built for real estate, not generic sales.
        </h2>
      </div>

      <div className="rounded-xl border border-border/80 bg-card overflow-hidden">
        <div className="hidden sm:block">
          <div className="grid grid-cols-4 border-b border-border/80 bg-muted/30">
            <div className="p-4 font-display font-semibold text-foreground text-xs uppercase tracking-wider border-r border-border/60">
              Capability
            </div>
            <div className="p-4 text-center bg-primary/5 border-r border-border/60">
              <span className="font-display font-bold text-primary text-sm">Keystone AI</span>
            </div>
            <div className="p-4 text-center border-r border-border/60">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Generic CRMs</span>
            </div>
            <div className="p-4 text-center">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Call Recorders</span>
            </div>
          </div>
          {diffFeatures.map((row, i) => (
            <div
              key={row.feature}
              className={`grid grid-cols-4 ${i < diffFeatures.length - 1 ? "border-b border-border/60" : ""}`}
            >
              <div className="p-4 text-sm font-medium text-foreground border-r border-border/60">{row.feature}</div>
              <div className="p-4 flex items-center justify-center bg-primary/5 border-r border-border/60">
                <CheckCircle2 className="h-4 w-4 text-primary" />
              </div>
              <div className="p-4 flex items-center justify-center border-r border-border/60">
                {row.generic ? (
                  <CheckCircle2 className="h-4 w-4 text-muted-foreground/40" />
                ) : (
                  <X className="h-4 w-4 text-muted-foreground/25" />
                )}
              </div>
              <div className="p-4 flex items-center justify-center">
                {row.recording ? (
                  <span className="text-[11px] text-muted-foreground bg-muted px-2 py-0.5 rounded-full">Basic</span>
                ) : (
                  <X className="h-4 w-4 text-muted-foreground/25" />
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Mobile layout */}
        <div className="sm:hidden divide-y divide-border/60">
          {diffFeatures.map((row) => (
            <div key={row.feature} className="p-4 space-y-2.5">
              <p className="font-display font-semibold text-foreground text-sm">{row.feature}</p>
              <div className="grid grid-cols-3 gap-2 text-center text-[10px]">
                <div className="rounded-md bg-primary/10 py-2 font-semibold text-primary">Keystone AI ✓</div>
                <div className="rounded-md bg-muted py-2 text-muted-foreground">
                  CRMs: {row.generic ? "✓" : "—"}
                </div>
                <div className="rounded-md bg-muted py-2 text-muted-foreground">
                  Recorders: {row.recording ? "Basic" : "—"}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

// ─── TESTIMONIALS (EDITORIAL FEATURED QUOTE + 2 BROKER NOTES) ─
const Testimonials = () => (
  <section id="testimonials" className="py-20 bg-muted/35 border-y border-border/50">
    <div className="container mx-auto px-4 lg:px-6 max-w-6xl">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary mb-2">
          Field Feedback
        </p>
        <h2 className="font-display text-3xl font-bold text-foreground tracking-tight">
          Built with active brokers across the UAE.
        </h2>
      </div>

      <div className="grid lg:grid-cols-[1.25fr_1fr] gap-6 items-stretch">
        {/* Featured Charcoal Quote */}
        <div className="rounded-2xl bg-cta-bg text-cta-foreground p-8 sm:p-10 flex flex-col justify-between gap-8 border border-border/20">
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-3">
              <Quote className="h-7 w-7 text-primary opacity-80" />
              <Badge className="text-[11px] font-medium">+40% Weekend Viewing Confirmations</Badge>
            </div>
            <blockquote className="font-display text-xl sm:text-2xl font-medium leading-snug text-cta-foreground">
              "Having call takeaways linked directly to our active listings cut our response time in half. By the time we hang up, the viewing is already on the calendar."
            </blockquote>
          </div>
          <div className="flex items-center gap-3 pt-5 border-t border-white/10">
            <div className="h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">
              TH
            </div>
            <div>
              <p className="font-display font-semibold text-sm text-cta-foreground">Tariq Haddad</p>
              <p className="text-xs text-cta-foreground/65">Brokerage Director · Abu Dhabi</p>
            </div>
          </div>
        </div>

        {/* Two Editorial Notes */}
        <div className="flex flex-col justify-between gap-4">
          {[
            {
              initials: "NA",
              name: "Nadia Al Mansoori",
              role: "Senior Luxury Advisor · Dubai Marina",
              quote: "I used to spend 45 minutes after viewings updating spreadsheets. Now every buyer's budget and objections are waiting for me before the next call.",
            },
            {
              initials: "EV",
              name: "Elena Volkov",
              role: "Private Client Consultant · Palm Jumeirah",
              quote: "Spotting objections like service-charge caps right inside the buyer dossier means we only pitch properties that actually fit.",
            },
          ].map((t) => (
            <div
              key={t.name}
              className="rounded-xl border border-border/70 border-l-2 border-l-primary bg-card p-6 flex flex-col justify-between gap-4 flex-1"
            >
              <p className="text-sm text-foreground leading-relaxed">"{t.quote}"</p>
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold">
                  {t.initials}
                </div>
                <div>
                  <p className="font-display font-semibold text-foreground text-xs">{t.name}</p>
                  <p className="text-[11px] text-muted-foreground">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

// ─── FAQ ────────────────────────────────────────────────
const faqs = [
  {
    q: "How does Keystone AI extract buyer requirements from calls?",
    a: "Calls placed through the Call Desk are transcribed in real time, capturing budget ranges, preferred communities, timeline urgency, and objections like service charges or handover dates.",
  },
  {
    q: "How are properties matched to buyers?",
    a: "Keystone AI cross-references each buyer's budget, bedroom needs, and target neighborhoods against your active portfolio and highlights both match reasons and potential risks.",
  },
  {
    q: "Can I schedule and manage property viewings in the same workspace?",
    a: "Yes. You can book viewings directly from any listing or the Viewings Calendar, toggle Confirmed vs. Pending status, and track today's tours in your notification feed.",
  },
  {
    q: "Who is Keystone AI built for?",
    a: "Independent property advisors, luxury brokerage teams, and real estate consultants who want their call notes, buyer pipeline, and listing matches in one place.",
  },
];

const FAQ = () => (
  <section id="faq" className="py-20 bg-background">
    <div className="container mx-auto px-4 lg:px-6 max-w-3xl">
      <div className="mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary mb-2">FAQ</p>
        <h2 className="font-display text-3xl font-bold text-foreground tracking-tight">Common questions</h2>
      </div>
      <Accordion type="single" collapsible className="w-full">
        {faqs.map((f, i) => (
          <AccordionItem key={i} value={`item-${i}`} className="border-border/70">
            <AccordionTrigger className="text-left font-display font-semibold text-sm sm:text-base text-foreground hover:text-primary transition-colors">
              {f.q}
            </AccordionTrigger>
            <AccordionContent className="text-sm text-muted-foreground leading-relaxed">{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  </section>
);

// ─── CTA BANNER ─────────────────────────────────────────
const CTABanner = () => (
  <section className="py-12 px-4">
    <div className="container mx-auto max-w-5xl">
      <div className="rounded-2xl bg-cta-bg border border-border/20 px-6 sm:px-12 py-12 sm:py-14 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-cta-foreground tracking-tight">
            Ready to step inside the brokerage desk?
          </h2>
          <p className="text-cta-foreground/70 text-sm sm:text-base leading-relaxed">
            Explore the live demo workspace with pre-loaded UAE buyers, calls, matched listings, and viewings.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Button size="lg" className="rounded-md px-6 font-medium" asChild>
            <Link to="/signin">
              Open Live Demo <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" className="rounded-md px-6 bg-transparent text-cta-foreground border-cta-foreground/25 hover:bg-cta-foreground/10" asChild>
            <Link to="/signup">Create Account</Link>
          </Button>
        </div>
      </div>
    </div>
  </section>
);

// ─── FOOTER ─────────────────────────────────────────────
const Footer = () => (
  <footer className="py-10 bg-footer-bg border-t border-border/20">
    <div className="container mx-auto px-4 lg:px-6 max-w-6xl flex flex-col md:flex-row items-center justify-between gap-4">
      <Logo light textSize="text-lg" />
      <div className="flex items-center gap-6 text-xs text-footer-foreground/60">
        <a href="#features" className="hover:text-footer-foreground transition-colors">Platform</a>
        <a href="#how-it-works" className="hover:text-footer-foreground transition-colors">Workflow</a>
        <a href="#compare" className="hover:text-footer-foreground transition-colors">Compare</a>
        <a href="#faq" className="hover:text-footer-foreground transition-colors">FAQ</a>
      </div>
      <p className="text-xs text-footer-foreground/45">© 2026 Keystone AI. All rights reserved.</p>
    </div>
  </footer>
);

// ─── PAGE ───────────────────────────────────────────────
const Index = () => (
  <div className="min-h-screen bg-background">
    <Navbar />
    <Hero />
    <WorkflowSection />
    <HowItWorks />
    <ImpactStrip />
    <Differentiators />
    <Testimonials />
    <FAQ />
    <CTABanner />
    <Footer />
  </div>
);

export default Index;
