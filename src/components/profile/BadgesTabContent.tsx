import { Card, CardContent } from "@/components/ui/card";
import { Award, Activity, BookOpen, Shield, Library, Crown, Trophy, Loader2 } from "lucide-react";
import { trpc } from "@/providers/trpc";

const getBadgeStyle = (name: string) => {
  const lower = name.toLowerCase();
  const baseStyle = { color: "text-foreground", bg: "bg-foreground/10" };
  
  if (lower.includes("first")) return { icon: BookOpen, ...baseStyle };
  if (lower.includes("counter")) return { icon: Shield, ...baseStyle };
  if (lower.includes("evidence")) return { icon: Library, ...baseStyle };
  if (lower.includes("host")) return { icon: Crown, ...baseStyle };
  if (lower.includes("victory") || lower.includes("winner")) return { icon: Trophy, ...baseStyle };
  if (lower.includes("active") || lower.includes("streak")) return { icon: Activity, ...baseStyle };
  return { icon: Award, ...baseStyle };
};

export default function BadgesTabContent({ userId }: { userId: number }) {
  const { data: badges, isLoading } = trpc.user.getUserBadges.useQuery(
    { userId },
    { staleTime: 60000 }
  );

  if (isLoading) {
    return (
      <div className="py-20 flex justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const badgesList = badges ?? [];

  if (badgesList.length === 0) {
    return (
      <Card className="border-border/40">
        <CardContent className="p-8 text-center">
          <Award className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-sm font-medium mb-1">No badges yet</p>
          <p className="text-xs text-muted-foreground">
            Badges are earned through active participation
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {badgesList.map((badge) => {
        const style = getBadgeStyle(badge.name);
        const Icon = style.icon;
        return (
          <Card key={badge.id} className="border-border/40 card-hover">
            <CardContent className="p-4 flex items-start gap-4">
              <div className={`w-12 h-12 rounded-xl ${style.bg} flex items-center justify-center shrink-0`}>
                <Icon className={`w-6 h-6 ${style.color}`} />
              </div>
              <div>
                <h4 className="font-semibold text-sm">{badge.name}</h4>
                <p className="text-xs text-muted-foreground mt-1">
                  {badge.description}
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  Earned: {new Date(badge.earnedAt).toLocaleDateString()}
                </p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
