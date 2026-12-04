import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Lightbulb, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BuyerProfile {
  leadId: string;
  leadName: string;
  budget: string;
  financingType: string;
  priceSensitivity: string;
  beds: string;
  baths: string;
  sqft: string;
  mustHaves: string[];
  locationPreferences: string[];
  proximityNeeds: string[];
  timeline: string;
  objections: string[];
  requirements: string[];
  sentiment: "Positive" | "Neutral" | "Negative";
  keyInsight: string;
  urgencyPercent: number;
  isFromDatabase?: boolean;
  recommendedListings: { listingId: string; rationale: string }[];
}

interface BuyerProfileCardProps {
  profile: BuyerProfile;
  onTagClick?: (tag: string) => void;
  activeTag?: string | null;
}

const sentimentStyle: Record<string, string> = {
  Positive: "bg-green-500/15 text-green-700 dark:text-green-400",
  Neutral: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400",
  Negative: "bg-red-500/15 text-red-700 dark:text-red-400",
};

function getPriorityColor(profile: BuyerProfile) {
  const budgetMatch = profile.budget.match(/[\d.]+/g);
  const maxBudget = budgetMatch ? Math.max(...budgetMatch.map(Number)) : 0;
  if (maxBudget >= 5 || profile.urgencyPercent >= 75) return "bg-primary";
  if (maxBudget >= 2) return "bg-primary/50";
  return "bg-muted-foreground/40";
}

export default function BuyerProfileCard({ profile, onTagClick, activeTag }: BuyerProfileCardProps) {
  const priorityColor = getPriorityColor(profile);
  const allTags = [...new Set([...profile.mustHaves, ...profile.requirements])].slice(0, 4);
  const initials = profile.leadName
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <Card className="overflow-hidden relative flex flex-col border-border/60 shadow-none hover:border-primary/40 transition-colors">
      {/* Priority strip */}
      <div className={cn("absolute left-0 top-0 bottom-0 w-1", priorityColor)} />

      <CardHeader className="pl-5 pb-3 pt-4 pr-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 rounded-full bg-primary/10 text-primary border border-primary/20 flex items-center justify-center text-[11px] font-semibold shrink-0">
              {initials}
            </div>
            <CardTitle className="text-sm font-semibold truncate">{profile.leadName}</CardTitle>
          </div>
          <Badge variant="secondary" className={cn("text-[10px] font-normal shrink-0", sentimentStyle[profile.sentiment] ?? sentimentStyle.Neutral)}>
            {profile.sentiment}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="pl-5 pr-4 pb-4 pt-0 space-y-3 flex-1 flex flex-col">
        {/* Key details */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
          <div>
            <span className="text-muted-foreground">Budget</span>
            <p className="font-semibold text-foreground">{profile.budget}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Timeline</span>
            <p className="font-semibold text-foreground">{profile.timeline}</p>
          </div>
        </div>

        {/* Urgency bar */}
        <div>
          <Progress value={profile.urgencyPercent} className="h-1.5" />
        </div>

        {/* Location */}
        <div className="text-xs">
          <span className="text-muted-foreground flex items-center gap-1 mb-0.5">
            <MapPin className="h-3 w-3" /> Target Areas
          </span>
          <p className="font-medium text-foreground">{profile.locationPreferences.join(", ")}</p>
        </div>

        {/* Requirement tags */}
        {allTags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {allTags.map((tag) => (
              <Badge
                key={tag}
                variant={activeTag === tag ? "default" : "outline"}
                className="text-[10px] cursor-pointer hover:bg-primary/10 transition-colors"
                onClick={() => onTagClick?.(tag)}
              >
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {/* Key Takeaway */}
        {profile.keyInsight && (
          <div className="mt-auto rounded-md bg-muted/40 border border-border/60 p-2.5">
            <div className="flex items-center gap-1.5 mb-1">
              <Lightbulb className="h-3 w-3 text-primary" />
              <p className="text-[10px] font-semibold text-foreground uppercase tracking-wider">Key Takeaway</p>
            </div>
            <p className="text-xs text-muted-foreground leading-snug line-clamp-2">{profile.keyInsight}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
