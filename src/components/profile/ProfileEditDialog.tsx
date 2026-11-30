import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/providers/trpc";

export default function ProfileEditDialog({
  open,
  onOpenChange,
  profile,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile: {
    displayName: string | null;
    bio: string | null;
    avatarUrl: string | null;
  };
}) {
  const [editName, setEditName] = useState(profile.displayName ?? "");
  const [editBio, setEditBio] = useState(profile.bio ?? "");
  const [editAvatar, setEditAvatar] = useState(profile.avatarUrl ?? "");

  const utils = trpc.useUtils();
  const updateProfile = trpc.user.updateProfile.useMutation({
    onSuccess: async () => {
      await Promise.all([
        utils.user.getProfile.invalidate(),
        utils.auth.me.invalidate(),
      ]);
      toast.success("Profile updated");
      onOpenChange(false);
    },
    onError: (err) => {
      toast.error(err.message || "Failed to update profile");
    },
  });

  const saveProfile = (event: React.FormEvent) => {
    event.preventDefault();
    updateProfile.mutate({
      displayName: editName.trim(),
      bio: editBio.trim(),
      avatarUrl: editAvatar.trim() || "",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit profile</DialogTitle>
          <DialogDescription>
            Update how your profile appears on xDebates.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={saveProfile} className="space-y-4">
          <div className="flex items-center gap-4">
            <Avatar className="h-14 w-14">
              <AvatarImage src={editAvatar || undefined} />
              <AvatarFallback>
                {editName?.charAt(0).toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="avatarUrl">Avatar URL</Label>
              <Input
                id="avatarUrl"
                type="url"
                placeholder="https://example.com/avatar.png"
                value={editAvatar}
                onChange={(e) => setEditAvatar(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="displayName">Display Name</Label>
            <Input
              id="displayName"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              maxLength={100}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="bio">Bio</Label>
            <Textarea
              id="bio"
              value={editBio}
              onChange={(e) => setEditBio(e.target.value)}
              maxLength={500}
              rows={3}
              placeholder="Tell the community about your interests..."
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={updateProfile.isPending}>
              {updateProfile.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save changes"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
