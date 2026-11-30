import {
  MessageSquare,
  LayoutDashboard,
  UserPlus,
  FileSignature,
  AlertCircle,
} from "lucide-react";
import { Link, Navigate } from "react-router";
import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/providers/trpc";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DebateCard } from "@/components/debate/DebateCard";
import { SEO } from "@/components/SEO";

export default function MyDebates() {
  const { isLoading, isAuthenticated } = useAuth();

  if (isLoading) {
    return (
      <div className="w-full bg-background flex items-center justify-center py-20">
        <Skeleton className="h-12 w-12 rounded-full" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login?redirect=/my-debates" replace />;
  }

  return <MyDebatesContent />;
}

function MyDebatesContent() {
  const {
    data: createdDebates,
    isLoading: isLoadingCreated,
    error: errorCreated,
  } = trpc.debate.myCreatedDebates.useQuery();

  const {
    data: participatingDebates,
    isLoading: isLoadingParticipating,
    error: errorParticipating,
  } = trpc.debate.myParticipatingDebates.useQuery();

  const {
    data: invitations,
    isLoading: isLoadingInvitations,
    error: errorInvitations,
  } = trpc.debate.myInvitations.useQuery();

  const isLoading =
    isLoadingCreated || isLoadingParticipating || isLoadingInvitations;
  const error = errorCreated || errorParticipating || errorInvitations;

  if (isLoading) {
    return (
      <div className="container mx-auto py-10">
        <div className="mb-8">
          <Skeleton className="h-10 w-48 mb-4" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-64 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto py-10 px-4 flex flex-col items-center justify-center min-h-[50vh]">
        <AlertCircle className="h-12 w-12 text-destructive mb-4" />
        <h2 className="text-xl font-semibold mb-2">Failed to load debates</h2>
        <p className="text-muted-foreground">{error.message}</p>
      </div>
    );
  }

  const createdList = createdDebates || [];
  const participantList = participatingDebates || [];
  const invitationList = invitations || [];

  const hasAnyDebates =
    createdList.length > 0 ||
    participantList.length > 0 ||
    invitationList.length > 0;

  return (
    <div className="w-full bg-background">
      <SEO title="My Debates | xDebates" noindex={true} />

      <div className="hidden md:block border-b border-border/40 bg-muted/20">
        <div className="container mx-auto py-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold tracking-tight">My Debates</h1>
          </div>
        </div>
      </div>

      <div className="container mx-auto py-6">
        {!hasAnyDebates ? (
          <div className="rounded-2xl border border-dashed border-border bg-card/50 px-6 py-16 text-center mt-10">
            <div className="mx-auto bg-muted h-16 w-16 rounded-full flex items-center justify-center mb-4">
              <LayoutDashboard className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold tracking-tight">No debates yet</h3>
            <p className="mt-2 text-muted-foreground max-w-sm mx-auto">
              You haven&apos;t joined any debates yet. Explore live debates from the home dashboard.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/">
                <Button>Explore Home Dashboard</Button>
              </Link>
            </div>
          </div>
        ) : (
          <Tabs defaultValue="participant" className="w-full">
            <TabsList className="mb-2 w-full grid grid-cols-3 h-auto p-1 bg-muted/50 rounded-lg">
              <TabsTrigger
                value="created"
                className="rounded-md px-2 sm:px-4 py-2 text-xs sm:text-sm whitespace-nowrap"
              >
                <FileSignature className="h-3 w-3 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
                Created
              </TabsTrigger>
              <TabsTrigger
                value="participant"
                className="rounded-md px-2 sm:px-4 py-2 text-xs sm:text-sm whitespace-nowrap"
              >
                <MessageSquare className="h-3 w-3 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
                Participant
              </TabsTrigger>
              <TabsTrigger
                value="invitations"
                className="rounded-md px-2 sm:px-4 py-2 text-xs sm:text-sm whitespace-nowrap flex items-center justify-center"
              >
                <UserPlus className="h-3 w-3 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
                Invitations
                {invitationList.length > 0 && (
                  <span className="ml-1.5 relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                  </span>
                )}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="created" className="mt-0 -mx-4 sm:mx-0">
              {createdList.length === 0 ? (
                <EmptyState message="You haven't created any debates yet." />
              ) : (
                <div className="flex flex-col gap-3">
                  {createdList.map((item) => (
                    <DebateCard
                      key={item.debate.id}
                      debate={item.debate}
                      role={item.role}
                      status={item.status}
                      connectionReason={item.connectionReason}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="participant" className="mt-0 -mx-4 sm:mx-0">
              {participantList.length === 0 ? (
                <EmptyState message="You aren't participating in any debates yet." />
              ) : (
                <div className="flex flex-col gap-3">
                  {participantList.map((item) => (
                    <DebateCard
                      key={item.debate.id}
                      debate={item.debate}
                      role={item.role}
                      status={item.status}
                      connectionReason={item.connectionReason}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="invitations" className="mt-0 -mx-4 sm:mx-0">
              {invitationList.length === 0 ? (
                <EmptyState message="You don't have any pending invitations." />
              ) : (
                <div className="flex flex-col gap-3">
                  {invitationList.map((item) => (
                    <DebateCard
                      key={item.debate.id}
                      debate={item.debate}
                      role={item.role}
                      status={item.status}
                      connectionReason={item.connectionReason}
                    />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-dashed border-border p-12 text-center bg-card/30">
      <p className="text-muted-foreground">{message}</p>
    </div>
  );
}
