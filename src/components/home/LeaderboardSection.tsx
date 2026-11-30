import { Link } from "react-router";
import { ChevronRight, Users, Medal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { trpc } from "@/providers/trpc";

function formatNumber(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return value.toString();
}

const RANK_STYLES: Record<number, string> = {
  1: "text-amber-400",
  2: "text-slate-300",
  3: "text-amber-600",
};

export default function LeaderboardSection() {
  const { data: topUsers } = trpc.leaderboard.topUsers.useQuery({ limit: 6 });

  return (
    <section className="bg-background pt-20 pb-20 sm:pt-24 sm:pb-24 border-b border-border/60">
      <div className="container mx-auto ">
        <div className="mb-9 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.17em] text-primary/70">Top Contributors</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight">People raising the standard.</h2>
          </div>
          <Link to="/leaderboards">
            <Button variant="ghost" className="rounded-xl">View leaderboard <ChevronRight className="ml-1 h-4 w-4" /></Button>
          </Link>
        </div>

        <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
          {topUsers === undefined ? (
            [1, 2, 3].map((item) => <Skeleton key={item} className="h-20 rounded-xl" />)
          ) : topUsers.length === 0 ? (
            <Card className="border-dashed border-border/40 md:col-span-2 lg:col-span-3">
              <CardContent className="p-12 text-center">
                <Users className="mx-auto h-7 w-7 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No community contributions yet</h3>
                <p className="text-sm text-muted-foreground">The first approved contribution will appear here.</p>
              </CardContent>
            </Card>
          ) : (
            topUsers.map((user, i) => (
              <Link key={user.userId} to={`/profile/${user.username}`} className="block">
                <Card className="border-border/40 transition-all hover:border-primary/20 hover:shadow-md bg-card hover:bg-accent/30 py-2 rounded-2xl">
                  <CardContent className="p-3 sm:p-4 flex items-center gap-3 sm:gap-4">
                    {/* Rank */}
                    <div className="w-8 sm:w-12 text-center shrink-0">
                      {i < 3 ? (
                        <Medal
                          className={`w-6 h-6 sm:w-8 sm:h-8 mx-auto ${RANK_STYLES[i + 1] ?? "text-muted-foreground"}`}
                        />
                      ) : (
                        <span className="text-lg sm:text-xl font-bold text-muted-foreground">
                          {i + 1}
                        </span>
                      )}
                    </div>

                    {/* Avatar */}
                    <Avatar className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 border border-border/50">
                      <AvatarImage src={user.avatarUrl ?? undefined} alt={user.displayName ?? ""} />
                      <AvatarFallback
                        className={`text-base sm:text-lg font-bold ${
                          i === 0
                            ? "bg-amber-500/10 text-amber-400"
                            : "bg-primary/10 text-primary"
                        }`}
                      >
                        {user.displayName?.charAt(0).toUpperCase() ?? "U"}
                      </AvatarFallback>
                    </Avatar>

                    {/* Info */}
                    <div className="flex-1 min-w-0 pr-1 sm:pr-2">
                      <div className="flex items-center gap-2">
                        <p className="font-bold truncate text-base sm:text-lg">{user.displayName ?? "Anonymous"}</p>
                      </div>
                    </div>

                    {/* Score */}
                    <div className="text-right shrink-0 flex flex-col justify-center items-end max-w-[70px] sm:max-w-[120px]">
                      <p className="text-base sm:text-lg font-bold leading-none">{formatNumber(user.totalContributions)}</p>
                      <p className="text-[10px] sm:text-xs text-muted-foreground break-words leading-tight text-right mt-1 w-full">
                        contribs
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
