import { useState } from "react";
import { Navigate, useNavigate } from "react-router";
import { toast } from "sonner";
import {
  DEBATE_CATEGORIES,
  type DebateCategory,
} from "@contracts/debate-inputs";
import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/providers/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SEO } from "@/components/SEO";

export default function CreateDebate() {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const utils = trpc.useUtils();

  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState("");
  const [category, setCategory] = useState<DebateCategory>("other");
  const [description, setDescription] = useState("");

  const createDebate = trpc.debate.create.useMutation({
    onSuccess: async (created) => {
      await utils.debate.list.invalidate();
      toast.success("Debate created");
      navigate(`/debate/${created.debateKey}`);
    },
    onError: (err) => {
      toast.error(err.message || "Could not create debate");
    },
  });

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-2xl py-10 text-sm text-muted-foreground">
        Loading...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login?redirect=/create-debate" replace />;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createDebate.mutate({
      title: title.trim(),
      topic: topic.trim(),
      category,
      description: description.trim(),
    });
  };

  return (
    <div className="container mx-auto max-w-2xl py-8">
      <SEO title="Create Debate | xDebates" />
      <Card>
        <CardHeader>
          <CardTitle>Create a Debate</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="title">Debate Title</Label>
              <Input
                id="title"
                placeholder="e.g. Should remote work become the default?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                minLength={5}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="topic">Topic</Label>
                <Input
                  id="topic"
                  placeholder="e.g. Future of Work"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  minLength={2}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="category">Category</Label>
                <select
                  id="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as DebateCategory)}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  {DEBATE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                rows={4}
                placeholder="Provide context and framing for this debate..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                minLength={10}
                required
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/debates")}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createDebate.isPending}>
                {createDebate.isPending ? "Saving..." : "Create Debate"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
