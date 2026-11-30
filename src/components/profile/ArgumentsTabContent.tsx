import { Link } from "react-router";
import { encodeDebateId } from "@contracts/debate-id";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MessageSquare, Loader2 } from "lucide-react";
import { trpc } from "@/providers/trpc";

export default function ArgumentsTabContent({
  userId,
  viewingOwnProfile,
}: {
  userId: number;
  viewingOwnProfile: boolean;
}) {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    trpc.user.getUserArguments.useInfiniteQuery(
      { userId, limit: 10 },
      { getNextPageParam: (lastPage) => lastPage.nextCursor }
    );

  if (isLoading) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const argumentsList = data?.pages.flatMap((page) => page.items) ?? [];

  if (argumentsList.length === 0) {
    return (
      <Card className="border-border/40">
        <CardContent className="p-8 text-center">
          <MessageSquare className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-sm font-medium mb-1">No arguments yet</p>
          <p className="text-xs text-muted-foreground">
            {viewingOwnProfile
              ? "Start debating to see your arguments here!"
              : "This user hasn't posted any arguments yet."}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {argumentsList.map((arg) => (
        <Link key={arg.id} to={`/debate/${encodeDebateId(arg.debateId)}`} className="block">
          <Card className="border-border/40 card-hover">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Badge
                  variant="outline"
                  className={`${
                    arg.side === "for"
                      ? "border-emerald-500/30 text-emerald-400 bg-emerald-500/10"
                      : "border-rose-500/30 text-rose-400 bg-rose-500/10"
                  }`}
                >
                  {arg.side.toUpperCase()}
                </Badge>
                <span className="text-xs text-muted-foreground truncate">
                  {arg.debateTitle}
                </span>
              </div>
              <h4 className="font-semibold mb-2">{arg.title}</h4>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span>{new Date(arg.createdAt).toLocaleDateString()}</span>
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}

      {hasNextPage && (
        <Button
          variant="outline"
          className="w-full mt-4"
          onClick={() => fetchNextPage()}
          disabled={isFetchingNextPage}
        >
          {isFetchingNextPage ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
          Load more
        </Button>
      )}
    </div>
  );
}
