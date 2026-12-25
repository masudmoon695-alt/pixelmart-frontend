"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar } from "@/components/shared/avatar";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/lib/api";
import { uploadImageToCloudinary } from "@/lib/cloudinary";

export default function ProfilePage() {
  const { user, isPending, refreshProfile } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setImage(user.image || "");
      setBio(user.bio || "");
    }
  }, [user]);

  const handlePhoto = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast.error("Please select an image file.");
    if (file.size > 4 * 1024 * 1024) return toast.error("Image must be 4MB or smaller.");
    setUploading(true);
    try {
      const res = await uploadImageToCloudinary(file);
      setImage(res.url);
      toast.success("Photo uploaded.");
    } catch (e) {
      toast.error(e.message || "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const onSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) return toast.error("Name is required.");
    setSaving(true);
    try {
      await api.patch("/me", { name: name.trim(), image: image || undefined, bio: bio.trim() }, { auth: true });
      await refreshProfile();
      toast.success("Profile updated.");
      router.refresh();
    } catch (err) {
      toast.error(err?.message || "Could not update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (isPending) {
    return (
      <Container className="py-16 flex justify-center">
        <div className="h-10 w-10 rounded-full border-4 border-[var(--border)] border-t-[var(--primary)] animate-spin" />
      </Container>
    );
  }

  return (
    <div className="pb-16">
      <div className="border-b border-[var(--border)] bg-white">
        <Container className="py-8 sm:py-10">
          <span className="eyebrow mb-3">Account</span>
          <h1 className="heading-display text-3xl sm:text-4xl">Your profile</h1>
          <p className="mt-2 text-[var(--muted)]">Manage your public profile information.</p>
        </Container>
      </div>

      <Container className="py-8 sm:py-10">
        <div className="max-w-2xl rounded-[var(--radius-card)] border border-[var(--border)] bg-white p-6 sm:p-8">
          <form onSubmit={onSave} className="space-y-6">
            <div className="flex items-center gap-4">
              <Avatar src={image} name={name || user?.name} size="xl" />
              <div>
                <label className="inline-flex items-center gap-2 h-10 px-4 rounded-[var(--radius-control)] border border-[var(--border)] bg-white text-sm font-medium text-[var(--ink)] hover:bg-[var(--surface-alt)] cursor-pointer">
                  {uploading ? <Loader2 size={16} className="animate-spin" /> : null}
                  {uploading ? "Uploading..." : "Change photo"}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handlePhoto(e.target.files?.[0])} disabled={uploading} />
                </label>
                <p className="mt-2 text-xs text-[var(--muted)]">JPG, PNG or WEBP. Max 4MB.</p>
              </div>
            </div>

            <div>
              <Label htmlFor="name">Name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
            </div>

            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" value={user?.email || ""} disabled readOnly className="bg-[var(--surface-alt)]" />
              <p className="field-hint">Email is managed by your sign-in method.</p>
            </div>

            <div>
              <Label htmlFor="photoUrl">Photo URL</Label>
              <Input id="photoUrl" value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://..." />
            </div>

            <div>
              <Label htmlFor="bio">Bio (optional)</Label>
              <Textarea id="bio" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="A short bio about you..." />
            </div>

            <Button type="submit" disabled={saving || uploading} className="gap-2">
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              {saving ? "Saving..." : "Save changes"}
            </Button>
          </form>
        </div>
      </Container>
    </div>
  );
}
