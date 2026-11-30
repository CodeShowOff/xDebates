import { Link, useNavigate } from "react-router";
import { encodeDebateId } from "@contracts/debate-id";
import { Eye, MessageSquare, Users, Shield, User, AlertCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "@/components/theme-provider";

export const CATEGORY_IMAGES: Record<string, string> = {
  technology: "",
  economics: "",
  science: "",
  environment: "",
  society: "",
  politics: "",
  ethics: "",
  philosophy: "",
  health: "",
  education: "",
  sports: "",
  entertainment: "",
  other: "",
};

export function getDebateImage(category: string, theme: string = "dark") {
  void theme;
  const cat = category.toLowerCase();
  // Simply return the image mapped to the category (add logic here if different themes need different images)
  return CATEGORY_IMAGES[cat] || null;
}

const STATUS_COLORS: Record<string, string> = {
  open: "border-emerald-400/25 bg-emerald-400/10 text-emerald-500",
  voting: "border-sky-400/25 bg-sky-400/10 text-sky-500",
  closed: "border-amber-400/25 bg-amber-400/10 text-amber-500",
  archived: "border-slate-400/25 bg-slate-400/10 text-slate-500",
};

export function formatNumber(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return value.toString();
}

export interface DebateCardProps {
  debate: {
    id: number;
    category: string;
    status: string;
    title: string;
    description: string;
    viewsCount: number;
    argumentsCount: number;
    participantsCount: number;
    visibility?: string;
    creator?: {
      username: string | null;
      displayName: string | null;
      avatarUrl: string | null;
    } | null;
  };
  role?: string;
  status?: string;
  connectionReason?: string;
  hideTopStats?: boolean;
  variant?: "card" | "list";
  className?: string;
  showStatLabels?: boolean;
}

function getRoleIcon(role: string) {
  switch (role?.toUpperCase()) {
    case "HOST":
    case "MODERATOR":
      return <Shield className="h-3 w-3 mr-1" />;
    case "JUDGE":
      return <AlertCircle className="h-3 w-3 mr-1" />;
    default:
      return <User className="h-3 w-3 mr-1" />;
  }
}

function getStatusBadgeClass(status: string) {
  switch (status?.toUpperCase()) {
    case "JOINED":
    case "APPROVED":
    case "ACCEPTED":
      return "border-emerald-500/20 bg-emerald-500/10 text-emerald-500";
    case "PENDING":
    case "REQUESTED":
      return "border-amber-500/20 bg-amber-500/10 text-amber-500";
    case "INVITED":
      return "border-sky-500/20 bg-sky-500/10 text-sky-500";
    default:
      return "border-muted bg-muted/50 text-muted-foreground";
  }
}

export function DebateCard({ debate, role, status, connectionReason, hideTopStats, showStatLabels = false, variant = "card", className = "" }: DebateCardProps) {
  const { theme } = useTheme();
  const navigate = useNavigate();

  const isList = variant === "list";
  const Container = isList ? "div" : Card;

  return (
    <Link 
      to={`/debate/${encodeDebateId(debate.id)}`} 
      className={`group block h-full transition-colors ${isList ? 'bg-card dark:bg-muted/30 hover:bg-accent/30 dark:hover:bg-muted/40' : 'rounded-2xl'} ${className}`}
    >
      <Container className={`relative overflow-hidden flex flex-col h-full gap-0 min-h-[160px] transition-all duration-300 ${
        isList 
          ? "pt-5 pb-4 sm:pt-6 sm:pb-5 px-4 sm:px-6 border-b border-border rounded-none" 
          : "px-4 pt-5 pb-4 sm:px-6 sm:pt-6 sm:pb-5 border border-border/40 bg-card hover:border-primary/30 hover:shadow-md rounded-2xl"
      }`}>
        
        {/* Background Image (User can populate CATEGORY_IMAGES to show backgrounds) */}
        {getDebateImage(debate.category, theme) && (
          <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
            <img 
              src={getDebateImage(debate.category, theme)!} 
              alt="" 
              className="w-full h-full object-cover opacity-30 dark:opacity-20 transition-all duration-500 group-hover:opacity-40 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-background/60 dark:bg-background/70" />
          </div>
        )}

        <div className="relative z-10 flex items-start justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            {!debate.creator && (
              <>
                <Badge variant="outline" className={`text-[9px] h-5 px-1.5 font-medium capitalize ${STATUS_COLORS[debate.status] ?? ""}`}>
                  {debate.status}
                </Badge>
                <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  {debate.category}
                </span>
              </>
            )}
            {debate.creator && (
              <div 
                className="flex items-center gap-2 hover:opacity-80 cursor-pointer group/creator"
                onClick={(e) => {
                  if (debate.creator?.username) {
                    e.preventDefault();
                    e.stopPropagation();
                    navigate(`/profile/${debate.creator.username}`);
                  }
                }}
              >
                {debate.creator.avatarUrl ? (
                  <img src={debate.creator.avatarUrl} alt={debate.creator.displayName || "Unknown User"} className="w-7 h-7 rounded-full object-cover bg-muted ring-1 ring-border/50" />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center shrink-0 ring-1 ring-border/50">
                    <User className="w-3.5 h-3.5 text-muted-foreground" />
                  </div>
                )}
                <div className="flex flex-row items-baseline gap-1.5 flex-wrap">
                  <span className="text-[15px] font-semibold text-foreground group-hover/creator:text-primary transition-colors leading-tight">
                    {debate.creator.displayName || "Unknown User"}
                  </span>
                  {debate.creator.username && (
                    <span className="text-[11px] text-muted-foreground font-medium">
                      @{debate.creator.username}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 shrink-0 justify-end">
            {debate.visibility === "PRIVATE" && (
              <Badge variant="outline" className="text-[9px] h-5 px-1.5 border-purple-500/20 bg-purple-500/10 text-purple-400">
                Private
              </Badge>
            )}
          </div>
        </div>
        
        <h3 className="relative z-10 line-clamp-2 text-xl font-bold leading-tight mb-2 group-hover:text-primary transition-colors">
          {debate.title}
        </h3>
        
        <p className="relative z-10 line-clamp-2 font-sans text-[15px] leading-relaxed text-foreground whitespace-pre-wrap flex-1 mb-2">
          {debate.description}
        </p>

        <div className="relative z-10 mt-auto flex flex-wrap items-center justify-between border-t border-border/40 pt-1.5 text-xs text-muted-foreground gap-2">
          {!hideTopStats && (
            <div className="flex items-center gap-3 sm:gap-4 shrink-0">
              <span className="inline-flex items-center gap-1.5"><Eye className="h-3.5 w-3.5" />{formatNumber(debate.viewsCount)}{showStatLabels && " views"}</span>
              <span className="inline-flex items-center gap-1.5"><MessageSquare className="h-3.5 w-3.5" />{formatNumber(debate.argumentsCount)}{showStatLabels && " arguments"}</span>
              <span className="inline-flex items-center gap-1.5"><Users className="h-3.5 w-3.5" />{formatNumber(debate.participantsCount)}{showStatLabels && " participants"}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-1.5 justify-end flex-1 ml-auto">
            {!!debate.creator && (
              <>
                <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  {debate.category}
                </span>
                <Badge variant="outline" className={`text-[9px] h-5 px-1.5 font-medium capitalize ${STATUS_COLORS[debate.status] ?? ""}`}>
                  {debate.status === "open" ? "Open" : debate.status}
                </Badge>
              </>
            )}

            {(role || status || connectionReason) && (
              <>
                {role && (
                  <Badge variant="secondary" className="text-[9px] h-5 px-1.5 flex items-center gap-1">
                    {getRoleIcon(role)}
                    {role}
                  </Badge>
                )}
                {status && (
                  <Badge variant="outline" className={`text-[9px] h-5 px-1.5 ${getStatusBadgeClass(status)}`}>
                    {status === "REQUESTED" ? "Pending" : status}
                  </Badge>
                )}
                {connectionReason && !role && !status && (
                  <Badge variant="secondary" className="text-[9px] h-5 px-1.5">
                    {connectionReason}
                  </Badge>
                )}
              </>
            )}
          </div>
        </div>
      </Container>
    </Link>
  );
}
