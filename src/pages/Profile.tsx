import { useState, lazy, Suspense } from "react";
import { useParams, Link } from "react-router";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/providers/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { TrustBadge } from "@/components/TrustBadge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  User,
  Trophy,
  MessageSquare,
  BarChart3,
  Award,
  Zap,
  UserPlus,
  UserMinus,
  Loader2,
  Pencil,
} from "lucide-react";


import { SEO } from "@/components/SEO";

const ProfileEditDialog = lazy(() => import('@/components/profile/ProfileEditDialog'));
const RecentActivity = lazy(() => import('@/components/profile/RecentActivity'));
const ArgumentsTabContent = lazy(() => import('@/components/profile/ArgumentsTabContent'));
const BadgesTabContent = lazy(() => import('@/components/profile/BadgesTabContent'));
const FollowersList = lazy(() => import('@/components/profile/FollowsLists').then(m => ({ default: m.FollowersList })));
const FollowingList = lazy(() => import('@/components/profile/FollowsLists').then(m => ({ default: m.FollowingList })));

export default function Profile() {
  const { username } = useParams<{ username: string }>();
  const { user: authUser, isAuthenticated, isLoading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [editOpen, setEditOpen] = useState(false);

  const [followsModalOpen, setFollowsModalOpen] = useState(false);
  const [followsModalTab, setFollowsModalTab] = useState<"followers" | "following">("followers");

  // If there's a :username param, view that user's profile. Otherwise show own.
  const viewingOwnProfile = !username;

  // Fetch the profile data from the API
  const { data: profile, isLoading: profileLoading } = trpc.user.getProfile.useQuery(
    { username: username },
    { enabled: true }
  );

  const profileId = viewingOwnProfile ? authUser?.id : profile?.id;

  // Follow/unfollow
  const utils = trpc.useUtils();
  const { data: isFollowing } = trpc.user.isFollowing.useQuery(
    { userId: profileId ?? 0 },
    { enabled: isAuthenticated && !viewingOwnProfile && !!authUser?.id && !!profileId }
  );

  const toggleFollow = trpc.user.toggleFollow.useMutation({
    onMutate: async ({ userId }) => {
      await utils.user.isFollowing.cancel({ userId });
      await utils.user.getProfile.cancel({ username });
      
      const previousIsFollowing = utils.user.isFollowing.getData({ userId });
      const previousProfile = utils.user.getProfile.getData({ username });

      utils.user.isFollowing.setData({ userId }, (old) => !old);
      
      if (previousProfile) {
        utils.user.getProfile.setData({ username }, (old) => {
          if (!old) return old;
          return {
            ...old,
            followersCount: Math.max(0, old.followersCount + (previousIsFollowing ? -1 : 1)),
          };
        });
      }

      return { previousIsFollowing, previousProfile };
    },
    onError: (_err, { userId }, context) => {
      if (context?.previousIsFollowing !== undefined) {
        utils.user.isFollowing.setData({ userId }, context.previousIsFollowing);
      }
      if (context?.previousProfile !== undefined) {
        utils.user.getProfile.setData({ username }, context.previousProfile);
      }
      toast.error("Failed to update follow status.");
    },
    onSettled: () => {
      utils.user.isFollowing.invalidate();
      utils.user.getProfile.invalidate();
    },
  });

  // Not signed in and no profile requested
  if (!username && !authLoading && !authUser) {
    return (
      <div className="container mx-auto py-20 text-center">
        <User className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-xl font-bold mb-2">Sign In Required</h2>
        <p className="text-muted-foreground mb-6">
          Please sign in to view your profile
        </p>
        <Link to="/login">
          <Button className="rounded-lg">Sign In</Button>
        </Link>
      </div>
    );
  }

  if (profileLoading || (viewingOwnProfile && authLoading)) {
    return (
      <div className="w-full bg-background">
        <div className="border-b border-border/40 bg-muted/20">
          <div className="container mx-auto py-8">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6 md:gap-8">
              <Skeleton className="w-24 h-24 md:w-36 md:h-36 shrink-0 rounded-full" />
              <div className="space-y-3 flex-1 w-full">
                <Skeleton className="h-8 w-48 max-w-[80%]" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-16 w-full max-w-lg mt-3" />
                <div className="flex gap-4 mt-3">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-24" />
                </div>
                <div className="flex gap-3 mt-4">
                  <Skeleton className="h-6 w-32 rounded-lg" />
                  <Skeleton className="h-6 w-24 rounded-lg" />
                </div>
              </div>
            </div>
            <div className="mt-6">
              <Skeleton className="h-4 w-40" />
            </div>
          </div>
        </div>
        <div className="container mx-auto py-6">
          <Skeleton className="w-full h-12 rounded-xl mb-6" />
          <div className="space-y-6">
            <Skeleton className="w-full h-64 rounded-xl" />
            <Card className="border-border/40">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Skeleton className="w-4 h-4 rounded-sm" />
                  <Skeleton className="h-5 w-24" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-[62px] rounded-lg" />
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="container mx-auto py-20 text-center">
        <User className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-xl font-bold mb-2">User Not Found</h2>
        <p className="text-muted-foreground mb-6">
          This profile doesn't exist or has been removed.
        </p>
        <Link to="/">
          <Button className="rounded-lg">Back to Home</Button>
        </Link>
      </div>
    );
  }

  const stats = {
    totalDebates: profile.totalDebates,
    totalArguments: profile.totalArguments,
    forArguments: profile.forArguments,
    againstArguments: profile.againstArguments,
    totalContributions: profile.totalContributions,
    followersCount: profile.followersCount,
    followingCount: profile.followingCount,
  };

  const viewingCurrentUser = authUser?.id === profile.id;

  const openProfileEditor = () => {
    setEditOpen(true);
  };

  return (
    <main className="w-full bg-background">
      <SEO
        title={`${profile.displayName ?? "User"} | xDebates Profile`}
        description={profile.bio ?? `Check out ${profile.displayName ?? "User"}'s profile and debate statistics on xDebates.`}
        canonicalUrl={`/profile/${profile.username}`}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          mainEntity: {
            "@type": "Person",
            name: profile.displayName ?? "Anonymous User",
            description: profile.bio ?? undefined,
            image: profile.avatarUrl ?? undefined,
            interactionStatistic: [
              {
                "@type": "InteractionCounter",
                interactionType: "https://schema.org/WriteAction",
                userInteractionCount: profile.totalArguments
              }
            ]
          }
        }}
      />
      {/* Profile Header */}
      <div className="border-b border-border/40 bg-background pb-0">
        {/* Banner (Mobile Only) */}
        <div className="w-full h-24 md:hidden bg-muted relative overflow-hidden flex items-center justify-center">
           <div className="absolute inset-0 opacity-[0.1] bg-[radial-gradient(#000_1px,transparent_1px)] dark:bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />
           <span className="relative z-10 text-3xl sm:text-5xl font-black text-foreground/10 tracking-[0.2em] uppercase select-none pointer-events-none">
             XDEBATES
           </span>
        </div>

        <div className="container mx-auto pb-2 md:py-8 relative z-10">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-2 md:gap-8">
            <Avatar className="w-24 h-24 md:w-32 md:h-32 shrink-0 border-4 md:border-0 border-background shadow-xl md:shadow-lg bg-background -mt-10 md:mt-0">
              <AvatarImage src={profile.avatarUrl ?? undefined} className="object-cover" />
              <AvatarFallback className="text-3xl md:text-5xl bg-gradient-to-br from-blue-500 to-violet-600 text-white font-bold">
                {profile.displayName?.charAt(0).toUpperCase() ?? "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0 w-full mt-0">
              {profile.username && (
                <p className="text-muted-foreground text-sm mb-1">
                  @{profile.username}
                </p>
              )}
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-bold tracking-tight truncate">
                  {profile.displayName ?? "Anonymous User"}
                </h1>
                {profile.role === "admin" && (
                  <Badge className="bg-gradient-to-r from-blue-500 to-violet-600 text-white border-0">
                    Admin
                  </Badge>
                )}
                {profile.role === "moderator" && (
                  <Badge variant="outline" className="border-amber-500/30 text-amber-400">
                    Moderator
                  </Badge>
                )}
                <div className="ml-1">
                  <TrustBadge level={profile.overallReputation ?? 1} />
                </div>
              </div>
              {profile.bio && (
                <p className="text-muted-foreground mt-1 max-w-lg">{profile.bio}</p>
              )}
              <div className="flex items-center flex-wrap gap-4 mt-3">
                <div className="flex items-center text-sm text-muted-foreground">
                  <button
                    className={`flex items-center ${viewingCurrentUser ? "hover:underline hover:text-foreground cursor-pointer transition-colors" : "cursor-default"}`}
                    onClick={() => {
                      if (viewingCurrentUser) {
                        setFollowsModalTab("followers");
                        setFollowsModalOpen(true);
                      }
                    }}
                  >
                    <span className="text-xl font-bold text-foreground mr-1.5">{stats.followersCount}</span> followers
                  </button>
                  <span className="mx-2 text-muted-foreground/40">·</span>
                  <button
                    className={`flex items-center ${viewingCurrentUser ? "hover:underline hover:text-foreground cursor-pointer transition-colors" : "cursor-default"}`}
                    onClick={() => {
                      if (viewingCurrentUser) {
                        setFollowsModalTab("following");
                        setFollowsModalOpen(true);
                      }
                    }}
                  >
                    <span className="text-xl font-bold text-foreground mr-1.5">{stats.followingCount}</span> following
                  </button>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {isAuthenticated && !viewingOwnProfile && authUser?.id !== profileId && (
                    <Button
                      size="sm"
                      variant={isFollowing ? "outline" : "default"}
                      className="rounded-lg gap-2"
                      onClick={() => toggleFollow.mutate({ userId: profileId! })}
                      disabled={toggleFollow.isPending}
                    >
                      {isFollowing ? (
                        <UserMinus className="w-4 h-4" />
                      ) : (
                        <UserPlus className="w-4 h-4" />
                      )}
                      {isFollowing ? "Unfollow" : "Follow"}
                    </Button>
                  )}
                  {viewingCurrentUser && (
                    <Button size="sm" variant="outline" className="rounded-lg gap-2" onClick={openProfileEditor}>
                      <Pencil className="h-4 w-4" />
                      Edit profile
                    </Button>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 mt-4">
                <Badge variant="secondary" className="gap-1.5 px-3 py-1">
                  <Zap className="w-3.5 h-3.5" />
                  {stats.totalContributions.toLocaleString()} contributions
                </Badge>
                {profile.badgesCount > 0 && (
                  <Badge 
                    variant="outline" 
                    className="px-3 py-1 cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => setActiveTab("badges")}
                  >
                    <Trophy className="w-3.5 h-3.5 mr-1" />
                    {profile.badgesCount} badges
                  </Badge>
                )}
              </div>

            </div>
          </div>

          <div className="mt-3 text-sm text-muted-foreground text-left">
            Member since{" "}
            {new Date(profile.createdAt).toLocaleDateString("en-US", {
              month: "long",
              year: "numeric",
            })}
          </div>
        </div>
      </div>

      {/* Content Tabs */}
      <div className="container mx-auto pt-4 pb-6 md:pt-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full flex h-auto flex-wrap gap-1 bg-muted/30 p-1 rounded-xl mb-3">
            {[
              { value: "overview", label: "Overview", icon: BarChart3 },
              { value: "arguments", label: "Arguments", icon: MessageSquare },
              { value: "badges", label: "Badges", icon: Award },
            ].map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="group flex-1 gap-2 rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm data-[state=active]:text-primary transition-all duration-300"
              >
                <tab.icon className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline group-data-[state=active]:inline text-[10px] sm:text-sm whitespace-nowrap">{tab.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Overview */}
          <TabsContent value="overview" className="space-y-6">
            {/* Quick Stats */}
            <Card className="border-border/40">
              <CardContent className="pt-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="space-y-1">
                    <span className="text-xs text-muted-foreground">Debates Created</span>
                    <p className="text-xl font-bold">{stats.totalDebates}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs text-muted-foreground">Total Arguments</span>
                    <p className="text-xl font-bold">{stats.totalArguments}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs text-muted-foreground">For Side</span>
                    <p className="text-xl font-bold text-emerald-500">{stats.forArguments}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs text-muted-foreground">Against Side</span>
                    <p className="text-xl font-bold text-rose-500">{stats.againstArguments}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Arguments */}
            <Suspense fallback={<div className="h-64 rounded-xl bg-muted/20 animate-pulse" />}>
              {profileId && <RecentActivity userId={profileId} />}
            </Suspense>
          </TabsContent>

          {/* Arguments */}
          <TabsContent value="arguments" className="space-y-4">
            <Suspense fallback={<div className="h-64 rounded-xl bg-muted/20 animate-pulse" />}>
              {activeTab === "arguments" && profileId && (
                <ArgumentsTabContent userId={profileId} viewingOwnProfile={viewingOwnProfile} />
              )}
            </Suspense>
          </TabsContent>

          {/* Badges */}
          <TabsContent value="badges" className="space-y-4">
            <Suspense fallback={<div className="h-64 rounded-xl bg-muted/20 animate-pulse" />}>
              {activeTab === "badges" && profileId && (
                <BadgesTabContent userId={profileId} />
              )}
            </Suspense>
          </TabsContent>
        </Tabs>
      </div>

      <Suspense fallback={null}>
        {editOpen && (
          <ProfileEditDialog
            open={editOpen}
            onOpenChange={setEditOpen}
            profile={profile}
          />
        )}
      </Suspense>

      <Dialog open={followsModalOpen} onOpenChange={setFollowsModalOpen}>
        <DialogContent className="sm:max-w-[425px] flex flex-col gap-0 p-0 overflow-hidden">
          <DialogHeader className="px-6 py-4 border-b border-border/40 pb-4">
            <DialogTitle>Connections</DialogTitle>
            <DialogDescription className="hidden">View your followers and following</DialogDescription>
          </DialogHeader>
          <div className="p-0 overflow-hidden flex flex-col flex-1 max-h-[60vh]">
            <Tabs value={followsModalTab} onValueChange={(val) => setFollowsModalTab(val as "followers" | "following")} className="w-full flex flex-col h-full">
              <TabsList className="w-full justify-start rounded-none border-b border-border/40 bg-transparent px-4 h-12">
                <TabsTrigger value="followers" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-full relative -bottom-[1px]">
                  Followers
                </TabsTrigger>
                <TabsTrigger value="following" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-full relative -bottom-[1px]">
                  Following
                </TabsTrigger>
              </TabsList>
              <div className="flex-1 overflow-y-auto px-2 py-4">
                <TabsContent value="followers" className="m-0 h-full">
                  <Suspense fallback={<div className="p-4 text-center"><Loader2 className="w-5 h-5 animate-spin mx-auto" /></div>}>
                    {followsModalTab === "followers" && <FollowersList onClose={() => setFollowsModalOpen(false)} />}
                  </Suspense>
                </TabsContent>
                <TabsContent value="following" className="m-0 h-full">
                  <Suspense fallback={<div className="p-4 text-center"><Loader2 className="w-5 h-5 animate-spin mx-auto" /></div>}>
                    {followsModalTab === "following" && <FollowingList onClose={() => setFollowsModalOpen(false)} />}
                  </Suspense>
                </TabsContent>
              </div>
            </Tabs>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}

