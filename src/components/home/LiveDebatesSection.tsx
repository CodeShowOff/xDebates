import { Link } from "react-router";
import { ArrowRight, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PUBLIC_QUERY_STALE_TIME, trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { DebateCard } from "@/components/debate/DebateCard";

export default function LiveDebatesSection() {
  const { data: debatesData, isLoading: debatesLoading } = trpc.debate.homepage.useQuery(
    { sortBy: "trending", limit: 6 },
    { staleTime: PUBLIC_QUERY_STALE_TIME }
  );
  
  const { isAuthenticated } = useAuth();
  const debates = debatesData?.items ?? [];

  const debateAction = (
    <Link to={isAuthenticated ? "/create-debate" : "/login?redirect=/create-debate"} className="w-full sm:w-auto block">
      <Button variant="outline" className="h-12 w-full sm:w-auto rounded-xl px-5">
        Start a debate
      </Button>
    </Link>
  );

  return (
    <section className="bg-muted/25 pt-20 pb-10 sm:pt-24 sm:pb-12">
      <div className="container mx-auto ">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.17em] text-primary/70">Open now</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Ideas under pressure.</h2>
            <p className="mt-3 max-w-xl text-muted-foreground">Follow a live argument or add the challenge that changes the conversation.</p>
          </div>
          <Link to="/debates">
            <Button variant="outline" className="rounded-xl border-border/70 bg-background">
              Browse all debates
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>

        {debatesLoading ? (
          <div className="mt-10 grid gap-4 sm:gap-5 xl:grid-cols-2">
            {[1, 2, 3].map((item) => <Skeleton key={item} className="h-40 sm:h-36 rounded-2xl" />)}
          </div>
        ) : debates.length > 0 ? (
          <div className="mt-10 grid gap-4 sm:gap-5 xl:grid-cols-2">
            {debates.map((debate) => (
              <DebateCard key={debate.id} debate={debate} showStatLabels />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-dashed border-border bg-background px-6 py-14 text-center">
            <MessageSquare className="mx-auto h-8 w-8 text-muted-foreground" />
            <h3 className="mt-4 font-semibold">The next important question starts here.</h3>
            <p className="mt-2 text-sm text-muted-foreground">Be the first to open a debate for the community.</p>
            <div className="mt-5">{debateAction}</div>
          </div>
        )}
      </div>
    </section>
  );
}
