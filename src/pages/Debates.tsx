import { Link } from "react-router";
import { encodeDebateId } from "@contracts/debate-id";
import { trpc } from "@/providers/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SEO } from "@/components/SEO";

export default function Debates() {
  const { data: debates, isLoading, error } = trpc.debate.list.useQuery({ limit: 30 });

  return (
    <div className="container mx-auto max-w-4xl py-8 space-y-6">
      <SEO title="Debates | xDebates" />
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Debates</h1>
          <p className="text-sm text-muted-foreground">
            Browse open discussions or start a new debate topic.
          </p>
        </div>
        <Link to="/create-debate">
          <Button>New Debate</Button>
        </Link>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading debates...</p>
      ) : error ? (
        <p className="text-sm text-destructive">{error.message}</p>
      ) : !debates || debates.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center space-y-3">
            <p className="text-sm text-muted-foreground">No debates created yet.</p>
            <Link to="/create-debate">
              <Button variant="outline">Create the first debate</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {debates.map((debate) => (
            <Link
              key={debate.id}
              to={`/debate/${encodeDebateId(debate.id)}`}
              className="block"
            >
              <Card className="hover:border-primary/40 transition-colors">
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                    <Badge variant="secondary" className="capitalize">
                      {debate.category}
                    </Badge>
                    <span>{debate.topic}</span>
                    <span>•</span>
                    <span>{debate.argumentsCount} arguments</span>
                  </div>
                  <CardTitle className="text-lg">{debate.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {debate.description}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
