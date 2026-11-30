import { Link } from "react-router";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { trpc } from "@/providers/trpc";

type FollowsUser = {
  id: number;
  userId: number;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
  bio: string | null;
  createdAt: Date;
};

function UserListItem({ user, onClose }: { user: FollowsUser; onClose: () => void }) {
  return (
    <div className="flex items-center gap-3 p-2 hover:bg-muted/30 rounded-lg transition-colors">
      <Avatar className="w-10 h-10 shrink-0">
        <AvatarImage src={user.avatarUrl ?? undefined} />
        <AvatarFallback className="bg-gradient-to-br from-blue-500 to-violet-600 text-white font-medium text-sm">
          {user.displayName?.charAt(0).toUpperCase() ?? "U"}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold truncate">{user.displayName}</p>
        {user.bio && <p className="text-xs text-muted-foreground truncate">{user.bio}</p>}
      </div>
      <Link to={`/profile/${user.username}`} className="shrink-0" onClick={onClose}>
        <Button variant="secondary" size="sm" className="h-8 text-xs rounded-full px-3">
          View
        </Button>
      </Link>
    </div>
  );
}

export function FollowersList({ onClose }: { onClose: () => void }) {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } = 
    trpc.user.getFollowers.useInfiniteQuery(
      { limit: 20 },
      { getNextPageParam: (lastPage) => lastPage.nextCursor }
    );

  if (isLoading) return <div className="p-4 text-center text-sm text-muted-foreground"><Loader2 className="w-5 h-5 animate-spin mx-auto" /></div>;

  const users = data?.pages.flatMap((page) => page.items) ?? [];
  if (users.length === 0) return <div className="p-8 text-center text-sm text-muted-foreground">You don't have any followers yet.</div>;

  return (
    <div className="space-y-3">
      {users.map((user) => (
        <UserListItem key={user.id} user={user as unknown as FollowsUser} onClose={onClose} />
      ))}
      {hasNextPage && (
        <Button variant="ghost" className="w-full mt-2" onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
          {isFetchingNextPage ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
          Load more
        </Button>
      )}
    </div>
  );
}

export function FollowingList({ onClose }: { onClose: () => void }) {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } = 
    trpc.user.getFollowing.useInfiniteQuery(
      { limit: 20 },
      { getNextPageParam: (lastPage) => lastPage.nextCursor }
    );

  if (isLoading) return <div className="p-4 text-center text-sm text-muted-foreground"><Loader2 className="w-5 h-5 animate-spin mx-auto" /></div>;

  const users = data?.pages.flatMap((page) => page.items) ?? [];
  if (users.length === 0) return <div className="p-8 text-center text-sm text-muted-foreground">You aren't following anyone yet.</div>;

  return (
    <div className="space-y-3">
      {users.map((user) => (
        <UserListItem key={user.id} user={user as unknown as FollowsUser} onClose={onClose} />
      ))}
      {hasNextPage && (
        <Button variant="ghost" className="w-full mt-2" onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
          {isFetchingNextPage ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
          Load more
        </Button>
      )}
    </div>
  );
}
