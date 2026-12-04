import { useState, useEffect, useCallback, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Device, Call } from "@twilio/voice-sdk";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { createDemoCall, deleteDemoCall, getDemoCalls, getDemoLeads, updateDemoCall } from "@/lib/demo-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Phone, Clock, SmilePlus, Mic, MicOff, PhoneOff, Radio, Loader2, Banknote, PhoneIncoming, PhoneCall, Search, MapPin, Users } from "lucide-react";
import { toast } from "sonner";

// ── Types ──────────────────────────────────────────────────────────────────────
type CallStatus = "idle" | "connecting" | "ringing" | "in-progress" | "ended" | "incoming";

type TranscriptLine = { speaker: string; text: string };

type CallRecord = {
  id: string;
  lead_id: string;
  date: string;
  duration: string;
  sentiment: string;
  summary: string | null;
  recorded: boolean;
  transcript: string | null;
  ai_insights: Record<string, unknown> | null;
  created_at: string;
  leads: { name: string } | null;
};

type LeadOption = {
  id: string;
  name: string;
  status: string | null;
  phone: string | null;
};

// ── Constants ─────────────────────────────────────────────────────────────────
// Verified phone numbers (Twilio trial only allows these)
const VERIFIED_PHONES = ["+14372863323"]; // Muhammad Afnan

function isVerifiedNumber(phone: string | null): boolean {
  if (!phone) return false;
  const normalized = phone.replace(/[\s\-()]/g, "");
  return VERIFIED_PHONES.some((v) => normalized === v || normalized.endsWith(v.slice(1)));
}

const sentimentStyle: Record<string, string> = {
  Positive: "bg-green-500/15 text-green-700 dark:text-green-400",
  Neutral: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400",
  Negative: "bg-red-500/15 text-red-700 dark:text-red-400",
};

// Mock conversation templates for demo calls
function generateMockConversation(leadName: string): TranscriptLine[] {
  const conversations: TranscriptLine[][] = [
    [
      { speaker: "Agent", text: `Hello, good afternoon! Am I speaking with ${leadName}?` },
      { speaker: "Client", text: "Yes, that's me. Hi!" },
      { speaker: "Agent", text: "Great! I'm calling from Propel Real Estate regarding your property inquiry. You were looking at properties in Dubai Marina, correct?" },
      { speaker: "Client", text: "Yes, exactly. I've been looking at 2-bedroom apartments in Dubai Marina or JBR area. Something with a sea view ideally." },
      { speaker: "Agent", text: "Perfect. And may I ask what your budget range is for this?" },
      { speaker: "Client", text: "I'm looking to spend between AED 1.5 million to AED 2.2 million. I'd prefer something that's ready to move into." },
      { speaker: "Agent", text: "That's a great range for the Marina area. Are you looking to finance this or is it a cash purchase?" },
      { speaker: "Client", text: "I'm exploring mortgage options. I haven't gotten pre-approved yet but my bank said it should be straightforward." },
      { speaker: "Agent", text: "Understood. And what's your timeline for making a decision?" },
      { speaker: "Client", text: "Ideally within the next 2 to 3 months. I want to move in before summer." },
      { speaker: "Agent", text: "That works well. Any must-have features besides the sea view?" },
      { speaker: "Client", text: "Covered parking is a must. And I'd like a modern kitchen — the open-plan style. Also preferably a high floor." },
      { speaker: "Agent", text: "Noted. Any concerns or things you've been worried about in your search so far?" },
      { speaker: "Client", text: "Honestly, the service charges in some of these buildings are quite high. That's my main concern. Also I've heard some developers delay handovers." },
      { speaker: "Agent", text: "Those are valid concerns. I'll make sure to only shortlist buildings with reasonable service charges and completed handovers. I have a few options that match perfectly — shall I send them over on WhatsApp?" },
      { speaker: "Client", text: "Yes please, that would be great. Looking forward to it!" },
      { speaker: "Agent", text: "Wonderful! I'll prepare a curated list and send it today. Thank you for your time, ${leadName}!" },
    ],
    [
      { speaker: "Agent", text: `Hi ${leadName}, this is your agent from Propel Real Estate. How are you today?` },
      { speaker: "Client", text: "I'm good, thanks for calling back!" },
      { speaker: "Agent", text: "Of course! I wanted to follow up on your interest in the UAE property market. What type of property are you looking for?" },
      { speaker: "Client", text: "I'm interested in a villa, actually. Something in Arabian Ranches or Dubai Hills. 4 bedrooms minimum." },
      { speaker: "Agent", text: "Excellent choice. Those are premium family communities. What's your budget looking like?" },
      { speaker: "Client", text: "Between AED 3.5 million and AED 5 million. We're a family of five so space is important." },
      { speaker: "Agent", text: "Understood. And are you looking for something furnished or unfurnished?" },
      { speaker: "Client", text: "Unfurnished preferably. We want to set it up ourselves." },
      { speaker: "Agent", text: "Makes sense. Any specific features you need?" },
      { speaker: "Client", text: "Private pool is a must. And a maid's room. Also we need good proximity to schools — we have three kids." },
      { speaker: "Agent", text: "Of course. Dubai Hills has excellent schools nearby. How about your timeline?" },
      { speaker: "Client", text: "We're looking to buy within 4 months. We're relocating from London." },
      { speaker: "Agent", text: "Any concerns about the process since you're coming from abroad?" },
      { speaker: "Client", text: "Yes, the legal process is a bit unclear to us. And we're worried about hidden fees during the transfer." },
      { speaker: "Agent", text: "I completely understand. I'll prepare a full breakdown of the buying process and all associated costs. No surprises. I'll send you some villa options this week!" },
      { speaker: "Client", text: "That sounds perfect. Thank you so much!" },
    ],
    [
      { speaker: "Agent", text: `Good morning ${leadName}! Thanks for picking up. I'm calling about your property search.` },
      { speaker: "Client", text: "Oh yes, I've been waiting for your call!" },
      { speaker: "Agent", text: "Great to hear! Can you tell me more about what you're looking for?" },
      { speaker: "Client", text: "I want a studio or 1-bedroom in Downtown Dubai. Something in a new tower, modern finishes." },
      { speaker: "Agent", text: "Downtown is a fantastic area. What's your budget range?" },
      { speaker: "Client", text: "AED 800K to AED 1.2 million. I'm looking at it as an investment property primarily." },
      { speaker: "Agent", text: "Smart move. Downtown has excellent rental yields. Cash purchase or mortgage?" },
      { speaker: "Client", text: "Cash buyer. I want to close quickly." },
      { speaker: "Agent", text: "Perfect. What's your timeline?" },
      { speaker: "Client", text: "As soon as possible. Within 1 month if the right unit comes up." },
      { speaker: "Agent", text: "Very motivated! Any specific requirements?" },
      { speaker: "Client", text: "High floor with Burj Khalifa view if possible. Good building amenities — gym, pool. And I want something with strong rental potential." },
      { speaker: "Agent", text: "Any concerns?" },
      { speaker: "Client", text: "Just the ROI. I want to make sure the rental yield is at least 6-7%. Some agents have overpromised before." },
      { speaker: "Agent", text: "I hear you. I'll share actual rental data and comparable yields for each unit I recommend. Transparency is key. Let me put together some options for you!" },
      { speaker: "Client", text: "Appreciate that. Send them over whenever you're ready." },
    ],
  ];
  return conversations[Math.floor(Math.random() * conversations.length)];
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function parseDurationMinutes(duration: string): number {
  const parts = duration.split(":");
  if (parts.length !== 2) return 0;
  return parseInt(parts[0], 10) + parseInt(parts[1], 10) / 60;
}

function formatDate(isoString: string): string {
  return new Date(isoString).toLocaleDateString("en-AE", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatTime(s: number): string {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
}

function formatCallTime(isoString: string): string {
  return new Date(isoString).toLocaleTimeString("en-AE", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

// Normalize phone for comparison: strip spaces, dashes, parens
function normalizePhone(phone: string): string {
  return phone.replace(/[\s\-()]/g, "");
}

// ── Skeleton Cards ────────────────────────────────────────────────────────────
function StatCardSkeleton() {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-4 w-4 rounded" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-8 w-16" />
      </CardContent>
    </Card>
  );
}

// ── Status label helper ───────────────────────────────────────────────────────
function callStatusLabel(status: CallStatus, name: string): string {
  switch (status) {
    case "connecting": return `Connecting to ${name}…`;
    case "ringing":    return `Ringing ${name}…`;
    case "in-progress": return `Live Call: ${name}`;
    case "incoming":   return `Incoming Call: ${name}`;
    default:           return name;
  }
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function CallCenter() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const requestedLeadId = searchParams.get("lead");

  // ── UI state ──────────────────────────────────────────────────────────────
  const [selected, setSelected] = useState<CallRecord | null>(null);
  const [callStatus, setCallStatus] = useState<CallStatus>("idle");
  const [callSeconds, setCallSeconds] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isRecording, setIsRecording] = useState(true);
  const [liveTranscript, setLiveTranscript] = useState<TranscriptLine[]>([]);
  const liveTranscriptRef = useRef<TranscriptLine[]>([]);
  const [selectedLead, setSelectedLead] = useState<string>("");
  const [isStarting, setIsStarting] = useState(false);
  const [search, setSearch] = useState("");
  const [sentimentFilter, setSentimentFilter] = useState<string>("all");

  // ── Inbound call state ────────────────────────────────────────────────────
  const [incomingCallerName, setIncomingCallerName] = useState<string>("Unknown Caller");
  const [incomingCallerPhone, setIncomingCallerPhone] = useState<string>("");
  const [incomingLeadId, setIncomingLeadId] = useState<string | null>(null);
  const incomingCallRef = useRef<Call | null>(null);

  // ── Persistent device state ───────────────────────────────────────────────
  const [deviceReady, setDeviceReady] = useState(false);
  const [deviceLoading, setDeviceLoading] = useState(false);

  // ── Refs ──────────────────────────────────────────────────────────────────
  const transcriptEndRef = useRef<HTMLDivElement>(null);
  const deviceRef = useRef<Device | null>(null);
  const twilioCallRef = useRef<Call | null>(null);
  const activeCallRowId = useRef<string | null>(null);
  const transcriptWsRef = useRef<WebSocket | null>(null);
  const callSecondsRef = useRef(0);

  // ── User display name ─────────────────────────────────────────────────────
  const [userName, setUserName] = useState<string>("");
  useEffect(() => {
    if (user) {
      const name =
        user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        user.email?.split("@")[0] ||
        "there";
      setUserName(name);
    }
  }, [user]);

  const activeCall = callStatus !== "idle" && callStatus !== "ended";

  // ── Data Fetching ──────────────────────────────────────────────────────────
  const { data: leadsData = [], isLoading: leadsLoading } = useQuery<LeadOption[]>({
    queryKey: ["leads-for-calls"],
    queryFn: async () =>
      getDemoLeads().map((l) => ({
        id: l.id,
        name: l.name,
        status: l.status,
        phone: l.phone,
      })),
  });

  const activeLeads = leadsData.filter((l) => l.status !== "Closed");

  // Default selectedLead to requested ?lead= param or first active lead once loaded
  useEffect(() => {
    if (requestedLeadId && activeLeads.some((l) => l.id === requestedLeadId)) {
      setSelectedLead(requestedLeadId);
    } else if (!selectedLead && activeLeads.length > 0) {
      setSelectedLead(activeLeads[0].id);
    }
  }, [activeLeads, selectedLead, requestedLeadId]);

  const { data: callsData = [], isLoading: callsLoading } = useQuery<CallRecord[]>({
    queryKey: ["calls"],
    queryFn: async () => getDemoCalls() as unknown as CallRecord[],
  });

  // ── Supabase Realtime subscription ─────────────────────────────────────────
  useEffect(() => {
    const channel = supabase
      .channel("calls-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "calls" },
        () => {
          queryClient.invalidateQueries({ queryKey: ["calls"] });
        }
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "calls" },
        (payload) => {
          queryClient.invalidateQueries({ queryKey: ["calls"] });
          setSelected((prev) => {
            if (!prev || prev.id !== payload.new.id) return prev;
            return { ...prev, ...(payload.new as Partial<CallRecord>) };
          });
        }
      )
      .on(
        "postgres_changes",
        { event: "DELETE", schema: "public", table: "calls" },
        (payload) => {
          queryClient.invalidateQueries({ queryKey: ["calls"] });
          setSelected((prev) =>
            prev?.id === (payload.old as { id?: string })?.id ? null : prev
          );
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [queryClient]);

  // ── Derived Stats ──────────────────────────────────────────────────────────
  const totalCalls = callsData.length;
  const avgDuration =
    totalCalls > 0
      ? Math.round(callsData.reduce((sum, c) => sum + parseDurationMinutes(c.duration), 0) / totalCalls)
      : 0;
  const positivePercent =
    totalCalls > 0
      ? Math.round((callsData.filter((c) => c.sentiment === "Positive").length / totalCalls) * 100)
      : 0;

  const pipelineValue = getDemoLeads()
    .filter((l) => l.status !== "Closed")
    .reduce((sum, l) => {
      if (!l.budget) return sum;
      const nums = l.budget.match(/[\d.]+/g);
      if (!nums || nums.length === 0) return sum;
      const vals = nums.map(Number);
      const avg = vals.length >= 2 ? (vals[0] + vals[1]) / 2 : vals[0];
      return sum + avg * (l.budget.includes("M") ? 1_000_000 : l.budget.includes("K") ? 1_000 : 1);
    }, 0);

  const filteredCalls = callsData.filter((c) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      (c.leads?.name ?? "").toLowerCase().includes(q) ||
      (c.summary ?? "").toLowerCase().includes(q);
    const matchesSentiment = sentimentFilter === "all" || c.sentiment === sentimentFilter;
    return matchesSearch && matchesSentiment;
  });

  function formatPipelineValue(val: number): string {
    if (val >= 1_000_000) return `AED ${(val / 1_000_000).toFixed(1)}M`;
    if (val >= 1_000) return `AED ${(val / 1_000).toFixed(0)}K`;
    return `AED ${val.toFixed(0)}`;
  }

  // ── Call Timer ─────────────────────────────────────────────────────────────
  useEffect(() => {
    if (callStatus !== "in-progress") return;
    const interval = setInterval(() => {
      setCallSeconds((s) => {
        const next = s + 1;
        callSecondsRef.current = next;
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [callStatus]);

  // ── Auto-scroll Transcript ─────────────────────────────────────────────────
  useEffect(() => {
    const el = transcriptEndRef.current;
    if (el?.parentElement) {
      el.parentElement.scrollTop = el.parentElement.scrollHeight;
    }
  }, [liveTranscript]);

  // ── Cleanup on unmount ─────────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      twilioCallRef.current?.disconnect();
      deviceRef.current?.destroy();
      transcriptWsRef.current?.close();
    };
  }, []);

  // ── Connect live transcription WebSocket ───────────────────────────────────
  const connectTranscriptWs = useCallback((callSid: string) => {
    const wsUrl = `wss://suupyjhfavhledfjnjma.supabase.co/functions/v1/transcript-stream?callSid=${callSid}&role=browser`;
    const ws = new WebSocket(wsUrl);
    transcriptWsRef.current = ws;

    ws.onmessage = (event) => {
      try {
        const line: TranscriptLine = JSON.parse(event.data);
        if (line.speaker && line.text) {
          setLiveTranscript((prev) => {
            const next = [...prev, line];
            liveTranscriptRef.current = next;
            return next;
          });
        }
      } catch { /* Ignore malformed frames */ }
    };

    ws.onerror = (err) => { console.warn("Transcript WebSocket error:", err); };
    ws.onclose = () => { transcriptWsRef.current = null; };
  }, []);

  // ── End Call (works for both inbound & outbound) ──────────────────────────
  const endCall = useCallback(async (leadName?: string, leadId?: string, transcript?: TranscriptLine[]) => {
    twilioCallRef.current?.disconnect();
    transcriptWsRef.current?.close();
    twilioCallRef.current = null;
    transcriptWsRef.current = null;
    incomingCallRef.current = null;

    const seconds = callSecondsRef.current;
    const duration = formatTime(seconds);
    const lines = transcript ?? [];
    const transcriptText = lines.map((l) => `[${l.speaker}]: ${l.text}`).join("\n");

    const rowId = activeCallRowId.current;

    const hasRealTranscript = transcriptText && lines.some((l) => l.text.length > 5);
    const noPickup = !hasRealTranscript && seconds < 30;

    if (rowId) {
      updateDemoCall(rowId, {
        duration,
        sentiment: noPickup ? "Neutral" : "Positive",
        summary: noPickup
          ? `The system was waiting for the call audio, but no conversation took place in the transcript. Consequently, no requirements or preferences were discussed.`
          : transcriptText
            ? `Completed discovery call with ${leadName ?? "client"}. Captured property preferences, budget range, and timeline.`
            : `Brief call with ${leadName ?? "client"} — no transcript captured.`,
        transcript: transcriptText || null,
        recorded: noPickup ? false : isRecording,
        ai_insights: {
          sentiment: noPickup ? "Neutral" : "Positive",
          keyInsight: transcriptText && !noPickup
            ? `${leadName ?? "Client"} shared clear property requirements and is ready for curated listings.`
            : "No transcript captured.",
        },
      });
      queryClient.invalidateQueries({ queryKey: ["calls"] });

      if (transcriptText && !noPickup) {
        toast.success("✅ AI insights generated successfully!");
      } else if (noPickup) {
        toast.warning(`${leadName ?? "Client"} did not pick up.`);
      }
      activeCallRowId.current = null;
    } else if (leadId && callSeconds >= 5) {
      createDemoCall({
        lead_id: leadId,
        leadName: leadName ?? null,
        duration,
        sentiment: transcriptText ? "Positive" : "Neutral",
        summary: transcriptText
          ? `Completed discovery call with ${leadName ?? "client"}. Captured property preferences, budget range, and timeline.`
          : `Brief call with ${leadName ?? "client"}.`,
        transcript: transcriptText || null,
        recorded: isRecording,
      });
      queryClient.invalidateQueries({ queryKey: ["calls"] });
      if (transcriptText) {
        toast.success("✅ AI insights generated successfully!");
      }
    }

    setCallStatus("idle");
    setCallSeconds(0);
    callSecondsRef.current = 0;
    setLiveTranscript([]);
    liveTranscriptRef.current = [];
    setIsRecording(true);
    setIsMuted(false);
    setIncomingCallerName("Unknown Caller");
    setIncomingCallerPhone("");
    setIncomingLeadId(null);
    toast.info(`Call with ${leadName ?? "client"} ended. Duration: ${duration}`);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRecording]);

  // ── Look up a phone number against leads ──────────────────────────────────
  const lookupLeadByPhone = useCallback((phone: string): LeadOption | undefined => {
    const normalized = normalizePhone(phone);
    return leadsData.find((l) => l.phone && normalizePhone(l.phone) === normalized);
  }, [leadsData]);

  // ── Wire up an active call (inbound or outbound) ──────────────────────────
  const wireCallEvents = useCallback((call: Call, leadName: string, leadId: string | null) => {
    twilioCallRef.current = call;

    call.on("accept", () => {
      setCallStatus("in-progress");
      setIsStarting(false);
      toast.success(`Connected to ${leadName}`);
      const sid = (call as unknown as { parameters?: { CallSid?: string } }).parameters?.CallSid;
      if (sid) connectTranscriptWs(sid);
    });

    call.on("disconnect", () => endCall(leadName, leadId ?? undefined, liveTranscriptRef.current));
    call.on("cancel", () => {
      if (activeCallRowId.current) {
        deleteDemoCall(activeCallRowId.current);
        activeCallRowId.current = null;
        queryClient.invalidateQueries({ queryKey: ["calls"] });
      }
      incomingCallRef.current = null;
      setCallStatus("idle");
      setIsStarting(false);
      toast.info("Call cancelled");
    });
    call.on("error", (e) => {
      toast.error(`Call error: ${e.message}`);
      endCall(leadName, leadId ?? undefined, liveTranscriptRef.current);
    });
  }, [connectTranscriptWs, endCall]);

  // ── Initialize Twilio Device (persistent — stays alive for inbound) ───────
  const initDevice = useCallback(async () => {
    if (deviceRef.current || deviceLoading) return;
    setDeviceLoading(true);

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const jwt = sessionData?.session?.access_token;
      if (!jwt) throw new Error("Not authenticated");

      const { data: tokenData, error: fnError } = await supabase.functions.invoke(
        "get-twilio-token",
        { headers: { Authorization: `Bearer ${jwt}` } }
      );
      if (fnError) throw fnError;
      const { token } = tokenData as { token: string; identity: string };

      const device = new Device(token, { logLevel: "warn" });
      deviceRef.current = device;

      // Listen for incoming calls
      device.on("incoming", (call: Call) => {
        console.log("Incoming call from:", call.parameters?.From);
        incomingCallRef.current = call;

        const callerPhone = call.parameters?.From || "Unknown";
        setIncomingCallerPhone(callerPhone);

        // Look up caller in leads
        const matchedLead = lookupLeadByPhone(callerPhone);
        if (matchedLead) {
          setIncomingCallerName(matchedLead.name);
          setIncomingLeadId(matchedLead.id);
        } else {
          setIncomingCallerName("Unknown Caller");
          setIncomingLeadId(null);
        }

        setCallStatus("incoming");
        toast.info(`📞 Incoming call from ${matchedLead?.name ?? callerPhone}`);

        // If the caller hangs up before we answer
        call.on("cancel", () => {
          incomingCallRef.current = null;
          setCallStatus("idle");
          setIncomingCallerName("Unknown Caller");
          setIncomingCallerPhone("");
          setIncomingLeadId(null);
          toast.info("Incoming call ended — caller hung up.");
        });
      });

      device.on("error", (e) => {
        console.error("Twilio Device error:", e);
        toast.error(`Twilio device error: ${e.message}`);
      });

      device.on("tokenWillExpire", async () => {
        // Refresh the token before it expires
        try {
          const { data: sd } = await supabase.auth.getSession();
          const j = sd?.session?.access_token;
          if (!j) return;
          const { data: td } = await supabase.functions.invoke("get-twilio-token", {
            headers: { Authorization: `Bearer ${j}` },
          });
          if (td?.token) device.updateToken(td.token);
        } catch (err) {
          console.error("Failed to refresh Twilio token:", err);
        }
      });

      await new Promise<void>((resolve, reject) => {
        device.once("registered", resolve);
        device.once("error", (e) => reject(new Error(e.message)));
        device.register();
      });

      setDeviceReady(true);
      console.log("Twilio Device registered and listening for calls");
    } catch (err) {
      console.error("Failed to initialize Twilio device:", err);
      toast.error(`Twilio init failed: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setDeviceLoading(false);
    }
  }, [deviceLoading, lookupLeadByPhone]);

  // ── Accept Incoming Call ──────────────────────────────────────────────────
  const acceptIncomingCall = useCallback(async () => {
    const call = incomingCallRef.current;

    setCallSeconds(0);
    setLiveTranscript([]);
    liveTranscriptRef.current = [];
    setIsRecording(true);
    setIsMuted(false);

    const leadName = incomingCallerName;
    const leadId = incomingLeadId;

    // Demo simulated incoming call when no Twilio Call object is present
    if (!call) {
      const newRow = createDemoCall({
        lead_id: leadId,
        leadName,
        duration: "00:00",
        sentiment: "Neutral",
        summary: `Inbound call with ${leadName}…`,
        recorded: true,
      });
      activeCallRowId.current = newRow.id;
      queryClient.invalidateQueries({ queryKey: ["calls"] });
      setCallStatus("in-progress");
      toast.success(`Connected to ${leadName} (demo)`);

      const mockLines = generateMockConversation(leadName);
      for (let i = 0; i < mockLines.length; i++) {
        await new Promise((r) => setTimeout(r, 1400 + Math.random() * 1200));
        if (!activeCallRowId.current) break;
        const line = mockLines[i];
        setLiveTranscript((prev) => {
          const next = [...prev, line];
          liveTranscriptRef.current = next;
          return next;
        });
      }

      if (activeCallRowId.current) {
        await new Promise((r) => setTimeout(r, 800));
        endCall(leadName, leadId ?? undefined, liveTranscriptRef.current);
      }
      return;
    }

    wireCallEvents(call, leadName, leadId);
    call.accept();
  }, [incomingCallerName, incomingLeadId, wireCallEvents, queryClient, endCall]);

  const simulateIncomingCall = useCallback(() => {
    const allDemoLeads = getDemoLeads();
    const target = allDemoLeads.find((l) => l.id === selectedLead) ?? allDemoLeads[0];
    if (!target) return;
    incomingCallRef.current = null;
    setIncomingCallerName(target.name);
    setIncomingCallerPhone(target.phone ?? "+971 50 123 4567");
    setIncomingLeadId(target.id);
    setCallStatus("incoming");
  }, [selectedLead]);

  // ── Reject Incoming Call ──────────────────────────────────────────────────
  const rejectIncomingCall = useCallback(() => {
    const call = incomingCallRef.current;
    if (call) {
      call.reject();
      incomingCallRef.current = null;
    }
    setCallStatus("idle");
    setIncomingCallerName("Unknown Caller");
    setIncomingCallerPhone("");
    setIncomingLeadId(null);
    toast.info("Incoming call rejected.");
  }, []);

  // ── Start Outbound Call ──────────────────────────────────────────────────
  const startCall = useCallback(async () => {
    const lead = activeLeads.find((l) => l.id === selectedLead);
    if (!lead) return;

    if (!lead.phone) {
      toast.error(`${lead.name} has no phone number on file.`);
      return;
    }

    setIsStarting(true);
    setCallStatus("connecting");
    setCallSeconds(0);
    setLiveTranscript([]);
    liveTranscriptRef.current = [];
    setIsRecording(true);
    setIsMuted(false);

    // Zero-Delay local demo insert
    const newRow = createDemoCall({
      lead_id: lead.id,
      leadName: lead.name,
      duration: "00:00",
      sentiment: "Neutral",
      summary: `Call in progress with ${lead.name}…`,
      recorded: true,
    });
    activeCallRowId.current = newRow.id;
    queryClient.invalidateQueries({ queryKey: ["calls"] });

    // Check if this is a verified number — if not, run mock simulation
    if (!isVerifiedNumber(lead.phone)) {
      toast.info(`📞 Demo mode: Simulating call with ${lead.name}…`);
      setCallStatus("ringing");

      // Simulate ringing for 2 seconds
      await new Promise((r) => setTimeout(r, 2000));
      setCallStatus("in-progress");
      setIsStarting(false);
      toast.success(`Connected to ${lead.name} (demo)`);

      // Feed mock transcript lines
      const mockLines = generateMockConversation(lead.name);
      for (let i = 0; i < mockLines.length; i++) {
        await new Promise((r) => setTimeout(r, 1500 + Math.random() * 1500));
        // Check if call was manually ended
        if (!activeCallRowId.current) break;
        const line = mockLines[i];
        setLiveTranscript((prev) => {
          const next = [...prev, line];
          liveTranscriptRef.current = next;
          return next;
        });
      }

      // Auto-end after all lines
      if (activeCallRowId.current) {
        await new Promise((r) => setTimeout(r, 1000));
        endCall(lead.name, lead.id, liveTranscriptRef.current);
      }
      return;
    }

    try {
      // Ensure device is ready
      if (!deviceRef.current) {
        await initDevice();
      }

      const device = deviceRef.current;
      if (!device) throw new Error("Twilio device not initialized");

      // Connect the call
      const call = await device.connect({ params: { To: lead.phone! } });

      // Wire events
      call.on("ringing", () => setCallStatus("ringing"));
      wireCallEvents(call, lead.name, lead.id);

      toast.success(`Calling ${lead.name}…`);
    } catch (err: unknown) {
      console.error("startCall error:", err);
      toast.error(`Failed to start call: ${err instanceof Error ? err.message : String(err)}`);
      if (activeCallRowId.current) {
        deleteDemoCall(activeCallRowId.current);
        activeCallRowId.current = null;
        queryClient.invalidateQueries({ queryKey: ["calls"] });
      }
      setCallStatus("idle");
    } finally {
      setIsStarting(false);
    }
  }, [selectedLead, activeLeads, wireCallEvents, initDevice, endCall]);

  const activeLead = activeLeads.find((l) => l.id === selectedLead);

  // ── Mute toggle ────────────────────────────────────────────────────────────
  const toggleMute = useCallback(() => {
    const next = !isMuted;
    twilioCallRef.current?.mute(next);
    setIsMuted(next);
    toast(next ? "Microphone muted" : "Microphone unmuted");
  }, [isMuted]);

  // Determine the name to show in the active call panel
  const activeCallName = callStatus === "incoming" || incomingLeadId
    ? incomingCallerName
    : activeLead?.name ?? "Unknown";
  const activeCallLeadId = callStatus === "incoming" || incomingLeadId
    ? incomingLeadId
    : activeLead?.id;

  const selectedBuyerDetails = getDemoLeads().find((l) => l.id === selectedLead);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold font-display tracking-tight text-foreground">
            Client Call Desk
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {totalCalls} recorded {totalCalls === 1 ? "call" : "calls"} · {positivePercent}% positive sentiment · Avg {avgDuration}m
          </p>
        </div>
        {!activeCall && (
          <div className="flex flex-col items-stretch sm:items-end gap-1.5 shrink-0">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <Select value={selectedLead} onValueChange={setSelectedLead} disabled={leadsLoading || isStarting}>
                <SelectTrigger className="w-full sm:w-[210px]">
                  <SelectValue placeholder={leadsLoading ? "Loading…" : "Select buyer"} />
                </SelectTrigger>
                <SelectContent>
                  {activeLeads.map((lead) => (
                    <SelectItem key={lead.id} value={lead.id}>
                      {lead.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex items-center gap-2">
                <Button className="flex-1 sm:flex-initial rounded-md" onClick={startCall} disabled={!selectedLead || leadsLoading || isStarting}>
                  {isStarting ? (
                    <><Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> Connecting…</>
                  ) : (
                    <><Phone className="h-4 w-4 mr-1.5" /> Start Call</>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="rounded-md"
                  onClick={simulateIncomingCall}
                  disabled={leadsLoading || isStarting}
                  title="Preview an incoming buyer call"
                >
                  <PhoneIncoming className="h-3.5 w-3.5 mr-1.5" /> Test Inbound
                </Button>
                <div className="hidden md:flex items-center gap-1.5 text-xs text-muted-foreground font-medium select-none whitespace-nowrap pl-1">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
                  </span>
                  {deviceReady ? "System Active" : deviceLoading ? "Connecting…" : "Demo Ready"}
                </div>
              </div>
            </div>
            {selectedBuyerDetails && (
              <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                {selectedBuyerDetails.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-primary" />
                    {selectedBuyerDetails.location}
                  </span>
                )}
                {selectedBuyerDetails.budget && (
                  <span>· {selectedBuyerDetails.budget}</span>
                )}
                {selectedBuyerDetails.status && (
                  <span>· {selectedBuyerDetails.status}</span>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Incoming Call Banner ─────────────────────────────────────────── */}
      {callStatus === "incoming" && (
        <Card className="border-amber-500/50 bg-amber-500/5 animate-pulse">
          <CardContent className="py-5">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-amber-500/20 flex items-center justify-center">
                  <PhoneIncoming className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">{incomingCallerName}</p>
                  <p className="text-sm text-muted-foreground">{incomingCallerPhone || "Unknown number"}</p>
                  {incomingLeadId && (
                    <Badge variant="secondary" className="mt-1 text-xs">Known Lead</Badge>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="default"
                  className="bg-green-600 hover:bg-green-700 text-white"
                  onClick={acceptIncomingCall}
                >
                  <PhoneCall className="h-4 w-4 mr-1" /> Accept
                </Button>
                <Button variant="destructive" onClick={rejectIncomingCall}>
                  <PhoneOff className="h-4 w-4 mr-1" /> Reject
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── Active Call Panel ─────────────────────────────────────────────── */}
      {activeCall && callStatus !== "incoming" && (
        <Card className="border-primary/50 bg-primary/5">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-3">
                {callStatus === "in-progress" ? (
                  <div className="h-3 w-3 rounded-full bg-green-500 animate-pulse" />
                ) : (
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                )}
                <CardTitle className="text-lg">
                  {callStatusLabel(callStatus, activeCallName)}
                </CardTitle>
                {callStatus === "in-progress" && (
                  <Badge variant="secondary" className="font-mono">{formatTime(callSeconds)}</Badge>
                )}
              </div>

              <div className="flex items-center gap-2">
                {isRecording && callStatus === "in-progress" && (
                  <Badge
                    variant="destructive"
                    className="flex items-center gap-1 cursor-pointer select-none"
                    onClick={() => {
                      setIsRecording(!isRecording);
                      toast(isRecording ? "Recording paused" : "Recording resumed");
                    }}
                  >
                    <Radio className="h-3 w-3 animate-pulse" /> REC
                  </Badge>
                )}
                {callStatus === "in-progress" && (
                  <Button
                    variant={isMuted ? "destructive" : "outline"}
                    size="icon"
                    className="h-8 w-8"
                    onClick={toggleMute}
                  >
                    {isMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                  </Button>
                )}
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => endCall(activeCallName, activeCallLeadId ?? undefined, liveTranscriptRef.current)}
                >
                  <PhoneOff className="h-4 w-4 mr-1" /> End Call
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <p className="text-sm font-medium mb-2 text-muted-foreground">Live Transcription</p>
            <div className="bg-background rounded-lg border p-4 h-[280px] overflow-y-auto space-y-3">
              {liveTranscript.length === 0 && (
                <p className="text-sm text-muted-foreground italic">
                  {callStatus === "connecting" || callStatus === "ringing"
                    ? "Establishing connection…"
                    : "Waiting for speech…"}
                </p>
              )}
              {liveTranscript.map((line, i) => (
                <div key={i} className={`flex gap-2 ${line.speaker === "Agent" ? "" : "justify-end"}`}>
                  <div
                    className={`max-w-[80%] rounded-lg p-2.5 text-sm ${
                      line.speaker === "Agent" ? "bg-muted" : "bg-primary/10 text-foreground"
                    }`}
                  >
                    <p className="text-xs font-semibold text-muted-foreground mb-1">{line.speaker}</p>
                    <p>{line.text}</p>
                  </div>
                </div>
              ))}
              <div ref={transcriptEndRef} />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stat Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {callsLoading ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : (
          <>
            {[
              { label: "Total Calls", value: totalCalls, icon: Phone },
              { label: "Avg Duration", value: `${avgDuration} min`, icon: Clock },
              { label: "Positive Sentiment", value: `${positivePercent}%`, icon: SmilePlus },
              { label: "Active Pipeline", value: formatPipelineValue(pipelineValue), icon: Banknote },
            ].map((stat) => (
              <Card key={stat.label} className="border-border/60 shadow-none">
                <CardContent className="pt-5 pb-4 px-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{stat.label}</span>
                    <span className="h-7 w-7 rounded-md bg-primary/10 text-primary flex items-center justify-center">
                      <stat.icon className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <div className="text-2xl font-bold tracking-tight">{stat.value}</div>
                </CardContent>
              </Card>
            ))}
          </>
        )}
      </div>

      {/* Search + Sentiment Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative max-w-sm w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search calls by buyer or summary..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["all", "Positive", "Neutral", "Negative"].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSentimentFilter(s)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors border ${
                sentimentFilter === s
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-muted-foreground border-border hover:text-foreground"
              }`}
            >
              {s === "all" ? `All (${callsData.length})` : s}
            </button>
          ))}
        </div>
      </div>

      {/* Calls Table */}
      <div className="rounded-lg border border-border/80 bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Buyer</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="hidden sm:table-cell">Duration</TableHead>
              <TableHead>Sentiment</TableHead>
              <TableHead className="hidden md:table-cell">Summary</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {callsLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell className="hidden sm:table-cell"><Skeleton className="h-4 w-12" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-16 rounded-full" /></TableCell>
                  <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-64" /></TableCell>
                </TableRow>
              ))
            ) : filteredCalls.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground py-10">
                  <p className="text-sm">No calls match your filters.</p>
                  {(search || sentimentFilter !== "all") && (
                    <Button
                      type="button"
                      variant="link"
                      size="sm"
                      className="mt-1 text-xs"
                      onClick={() => { setSearch(""); setSentimentFilter("all"); }}
                    >
                      Reset filters
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ) : (
              filteredCalls.map((call) => {
                const callerName = call.leads?.name ?? "Unknown";
                const initials = callerName
                  .split(" ")
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase();

                return (
                  <TableRow
                    key={call.id}
                    className="cursor-pointer hover:bg-muted/40 transition-colors"
                    onClick={() => setSelected(call)}
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-primary/10 text-primary border border-primary/20 flex items-center justify-center text-[11px] font-semibold shrink-0">
                          {initials}
                        </div>
                        <span className="font-medium text-foreground">{callerName}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs">{formatDate(call.date)}</TableCell>
                    <TableCell className="hidden sm:table-cell text-muted-foreground text-xs">{call.duration}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={sentimentStyle[call.sentiment]}>
                        {call.sentiment}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground text-xs max-w-[340px] truncate">
                      {call.summary || <span className="italic text-muted-foreground/60">No summary available</span>}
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
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              Call with {selected?.leads?.name ?? "Unknown"}
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              {selected ? formatDate(selected.date) : ""} &middot;{" "}
              {selected ? formatCallTime(selected.date) : ""} &middot;{" "}
              {selected?.recorded ? "Recorded" : "Not recorded"}
            </DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-muted-foreground">Sentiment:</span>
                <Badge variant="secondary" className={sentimentStyle[selected.sentiment]}>
                  {selected.sentiment}
                </Badge>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1.5">Summary</p>
                <p className="text-sm text-foreground/90 leading-relaxed">
                  {selected.summary ?? "No summary available."}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1.5">Transcript</p>
                <div className="bg-muted/30 border rounded-lg p-3.5 h-[260px] overflow-y-auto space-y-2.5">
                  {selected.transcript ? (
                    selected.transcript.split("\n").filter(Boolean).map((rawLine, idx) => {
                      const match = rawLine.match(/^\[?([^:\]]+)\]?:\s*(.*)$/);
                      const speaker = match ? match[1].trim() : "Note";
                      const text = match ? match[2].trim() : rawLine;
                      const isAgent = speaker.toLowerCase() === "agent";
                      return (
                        <div key={idx} className={`flex ${isAgent ? "justify-start" : "justify-end"}`}>
                          <div
                            className={`max-w-[82%] rounded-lg px-3 py-2 text-xs leading-relaxed ${
                              isAgent ? "bg-card border border-border/60 text-foreground" : "bg-primary/10 text-foreground"
                            }`}
                          >
                            <p className="text-[10px] font-semibold text-muted-foreground mb-0.5">{speaker}</p>
                            <p>{text}</p>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-xs text-muted-foreground italic">No transcript available for this call.</p>
                  )}
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/60">
                <Button variant="outline" size="sm" asChild>
                  <Link to="/dashboard/leads">
                    <Users className="h-3.5 w-3.5 mr-1.5" /> View in Pipeline
                  </Link>
                </Button>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" onClick={() => setSelected(null)}>
                    Close
                  </Button>
                  {selected.lead_id && activeLeads.some((l) => l.id === selected.lead_id) && (
                    <Button
                      size="sm"
                      onClick={() => {
                        const targetId = selected.lead_id;
                        setSelectedLead(targetId);
                        setSelected(null);
                      }}
                    >
                      <Phone className="h-3.5 w-3.5 mr-1.5" /> Select to Call
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
