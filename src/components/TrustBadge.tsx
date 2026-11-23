import { Trophy, Sprout, Award } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface TrustBadgeProps {
  level?: number;
  className?: string;
  iconOnly?: boolean;
}

export function TrustBadge({ level = 1, className = "", iconOnly = false }: TrustBadgeProps) {
  const getBadgeContent = () => {
    switch (level) {
      case 3:
        return { Icon: Trophy, text: "Arbiter", colorClass: "text-emerald-500", badgeClass: "border-emerald-500 text-emerald-500 bg-emerald-500/10" };
      case 2:
        return { Icon: Award, text: "Contributor", colorClass: "text-blue-500", badgeClass: "border-blue-500 text-blue-500 bg-blue-500/10" };
      case 1:
      default:
        return { Icon: Sprout, text: "Novice", colorClass: "text-slate-500", badgeClass: "border-slate-500 text-slate-500 bg-slate-500/10" };
    }
  };

  const { Icon, text, colorClass, badgeClass } = getBadgeContent();

  if (iconOnly) {
    return (
      <span className={`inline-flex items-center justify-center ${colorClass} ${className}`} title={text}>
        <Icon className="w-4 h-4" />
      </span>
    );
  }

  return (
    <Badge variant="outline" className={`text-[10px] uppercase py-0 px-1.5 h-4 font-bold flex items-center gap-1 ${badgeClass} ${className}`}>
      <Icon className="w-2.5 h-2.5" />
      {text}
    </Badge>
  );
}
