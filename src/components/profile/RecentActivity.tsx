import { Link } from "react-router";
import { encodeDebateId } from "@contracts/debate-id";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { trpc } from "@/providers/trpc";

export default function RecentActivity({ userId }: { userId: number }) {
  const { data, isLoading } = trpc.user.getUserArguments.useQuery(
    { userId, limit: 6 },
    { staleTime: 60000 }
  );

  const recentArguments = data?.items ?? [];
  return (
    <Card className="border-border/40">
      <CardHeader className="pb-0">
        <h3 className="font-semibold flex items-center gap-2">Recent Activity</h3>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="py-12 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : recentArguments.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">
            No arguments yet
          </p>
        ) : (
          <div className="flex flex-col divide-y divide-border/40">
            {recentArguments.slice(0, 6).map((arg) => (
              <Link
                key={arg.id}
                to={`/debate/${encodeDebateId(arg.debateId)}`}
                className="block py-4 first:pt-0 last:pb-0 group"
              >
                <div className="flex flex-col gap-2.5 group-hover:opacity-80 transition-opacity">
                  <div className="flex items-center justify-between">
                    <Badge
                      variant="outline"
                      className={`shrink-0 ${
                        arg.side === "for"
                          ? "border-emerald-500/30 text-emerald-400 bg-emerald-500/10"
                          : "border-rose-500/30 text-rose-400 bg-rose-500/10"
                      }`}
                    >
                      {arg.side.toUpperCase()}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {new Date(arg.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-medium line-clamp-1">{arg.title}</p>
                    <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                      {arg.debateTitle}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
