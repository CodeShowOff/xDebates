import { useState } from "react";
import { Link, useParams } from "react-router";
import { toast } from "sonner";
import type { ArgumentSide } from "@contracts/debate-inputs";
import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/providers/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SEO } from "@/components/SEO";

export default function DebateDetail() {
  const { debateKey = "" } = useParams<{ debateKey: string }>();
  const { isAuthenticated } = useAuth();
  const utils = trpc.useUtils();

  const [side, setSide] = useState<ArgumentSide>("for");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [evidence, setEvidence] = useState("");

  const {
    data: debate,
    isLoading: debateLoading,
    error: debateError,
  } = trpc.debate.getByKey.useQuery(
    { debateKey },
    { enabled: Boolean(debateKey) }
  );

  const { data: argumentsList, isLoading: argsLoading } =
    trpc.argument.listByDebate.useQuery(
      { debateId: debate?.id ?? 0 },
      { enabled: Boolean(debate?.id) }
    );

  const createArgument = trpc.argument.create.useMutation({
    onSuccess: async () => {
      setTitle("");
      setContent("");
      setEvidence("");
      if (debate?.id) {
        await utils.argument.listByDebate.invalidate({ debateId: debate.id });
      }
      await utils.debate.getByKey.invalidate({ debateKey });
      toast.success("Argument posted");
    },
    onError: (err) => {
      toast.error(err.message || "Could not post argument");
    },
  });

  if (debateLoading) {
    return (
      <div className="container mx-auto max-w-4xl py-10 text-sm text-muted-foreground">
        Loading debate...
      </div>
    );
  }

  if (debateError || !debate) {
    return (
      <div className="container mx-auto max-w-4xl py-10 space-y-4">
        <p className="text-sm text-destructive">
          {debateError?.message || "Debate not found"}
        </p>
        <Link to="/debates">
          <Button variant="outline">Back to Debates</Button>
        </Link>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createArgument.mutate({
      debateId: debate.id,
      side,
      title: title.trim(),
      content: content.trim(),
      evidence: evidence.trim() || undefined,
    });
  };

  return (
    <div className="container mx-auto max-w-4xl py-8 space-y-8">
      <SEO title={`${debate.title} | xDebates`} />

      <Card>
        <CardHeader className="space-y-2">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Badge variant="secondary" className="capitalize">
              {debate.category}
            </Badge>
            <span>{debate.topic}</span>
            <span>•</span>
            <span>By {debate.creatorDisplayName || debate.creatorUsername || "User"}</span>
          </div>
          <CardTitle className="text-2xl">{debate.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground whitespace-pre-wrap">
            {debate.description}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Add Argument</CardTitle>
        </CardHeader>
        <CardContent>
          {!isAuthenticated ? (
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-muted-foreground">
                Sign in to submit an argument for or against this debate.
              </p>
              <Link to={`/login?redirect=/debate/${encodeURIComponent(debateKey)}`}>
                <Button size="sm">Sign In</Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={side === "for" ? "default" : "outline"}
                  onClick={() => setSide("for")}
                >
                  For
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={side === "against" ? "default" : "outline"}
                  onClick={() => setSide("against")}
                >
                  Against
                </Button>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="argTitle">Argument Title</Label>
                <Input
                  id="argTitle"
                  placeholder="Summarize your main claim"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  minLength={3}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="argContent">Argument</Label>
                <Textarea
                  id="argContent"
                  rows={3}
                  placeholder="Explain your reasoning..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  minLength={5}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="argEvidence">Evidence / Source (optional)</Label>
                <Input
                  id="argEvidence"
                  placeholder="Reference or supporting link"
                  value={evidence}
                  onChange={(e) => setEvidence(e.target.value)}
                />
              </div>

              <Button type="submit" disabled={createArgument.isPending}>
                {createArgument.isPending ? "Posting..." : "Post Argument"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold">
          Arguments ({argumentsList?.length ?? 0})
        </h2>

        {argsLoading ? (
          <p className="text-sm text-muted-foreground">Loading arguments...</p>
        ) : !argumentsList || argumentsList.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No arguments posted yet.
          </p>
        ) : (
          <div className="space-y-3">
            {argumentsList.map((arg) => (
              <Card key={arg.id}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge
                      variant="outline"
                      className={
                        arg.side === "for"
                          ? "border-emerald-500/40 text-emerald-500"
                          : "border-rose-500/40 text-rose-500"
                      }
                    >
                      {arg.side.toUpperCase()}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {arg.authorDisplayName || arg.authorUsername || "User"}
                    </span>
                  </div>
                  <CardTitle className="text-base pt-1">{arg.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-sm whitespace-pre-wrap">{arg.content}</p>
                  {arg.evidence && (
                    <p className="text-xs text-muted-foreground border-t pt-2">
                      Source: {arg.evidence}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
