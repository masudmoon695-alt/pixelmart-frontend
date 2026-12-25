"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { Container } from "@/components/shared/container";
import { AuthShell } from "@/components/shared/auth-shell";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn, signUp } from "@/lib/auth-client";
import { api } from "@/lib/api";
import { validateRegister, sanitizeCallbackUrl } from "@/lib/validators";
import { uploadImageToCloudinary } from "@/lib/cloudinary";
import { useAuth } from "@/hooks/useAuth";

export default function RegisterPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshProfile } = useAuth();
  const callbackUrl = sanitizeCallbackUrl(searchParams.get("callbackUrl"), "");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [photoFile, setPhotoFile] = useState(null);
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoPreview, setPhotoPreview] = useState("");

  const handlePhotoFile = async (file) => {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Choose a JPG, PNG, or WEBP image.");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      toast.error("Image must be 4MB or smaller.");
      return;
    }
    setPhotoFile(file);
    setPhotoUrl("");
  };

  useEffect(() => {
    if (!photoFile) {
      setPhotoPreview("");
      return undefined;
    }
    const previewUrl = URL.createObjectURL(photoFile);
    setPhotoPreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [photoFile]);

  const onSubmit = async (e) => {
    e.preventDefault();
    const payload = { name: name.trim(), email: email.trim(), password };
    const nextErrors = validateRegister(payload);
    // Photo: URL or uploaded file (we store URL)
    if (!photoUrl && !photoFile) nextErrors.photo = "Please add a profile photo (upload or URL).";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setLoading(true);
    try {
      const res = await signUp.email({
        name: payload.name,
        email: payload.email,
        password: payload.password,
        image: photoUrl || undefined,
      });
      if (res?.error) {
        toast.error(res.error.message || "Could not create account.");
        return;
      }
      let photoUploadFailed = false;
      if (photoFile && !photoUrl) {
        setUploadingPhoto(true);
        try {
          const uploadedPhoto = await uploadImageToCloudinary(photoFile);
          await api.patch("/me", { image: uploadedPhoto.url }, { auth: true });
        } catch {
          photoUploadFailed = true;
        } finally {
          setUploadingPhoto(false);
        }
      }
      if (photoUploadFailed) {
        toast.warning("Account created, but the photo upload failed. You can add it from your profile.");
      } else {
        toast.success("Account created successfully!");
      }
      const me = await refreshProfile();
      const role = me?.role || res?.data?.user?.role || "buyer";
      const dest = photoUploadFailed ? "/profile" : callbackUrl || `/dashboard/${role}`;
      router.push(dest);
      router.refresh();
    } catch (err) {
      toast.error(err?.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  const onGoogle = async () => {
    setGoogleLoading(true);
    try {
      const dest = callbackUrl || "/dashboard";
      await signIn.social({ provider: "google", callbackURL: dest });
    } catch (err) {
      toast.error(err?.message || "Google sign-in failed.");
      setGoogleLoading(false);
    }
  };

  return (
    <AuthShell
      header={
        <div className="py-5 border-b border-[var(--border)] bg-white">
          <Container className="flex items-center justify-between gap-4">
            <Logo />
            <p className="text-sm text-[var(--muted)]">
              Already have an account? <Link href={`/login${callbackUrl ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : ""}`} className="text-[var(--primary)] font-semibold hover:underline">Log in</Link>
            </p>
          </Container>
        </div>
      }
    >
      <div className="surface-card p-6 sm:p-8">
        <span className="eyebrow mb-3">Get started</span>
        <h1 className="heading-display text-3xl">Create your account</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">Join PixelMart to buy digital products and apply as a seller.</p>

        <button
          type="button"
          onClick={onGoogle}
          disabled={googleLoading || loading}
          className="mt-6 w-full inline-flex items-center justify-center gap-3 h-11 rounded-[var(--radius-control)] border border-[var(--border)] bg-white px-4 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface-tint)] hover:border-[#C9D1EE] transition-colors disabled:opacity-60"
        >
          {googleLoading ? <Loader2 size={16} className="animate-spin" /> : (
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC5E" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
          )}
          Continue with Google
        </button>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-[var(--border)]" />
          <span className="text-xs text-[var(--muted)] uppercase tracking-[0.08em]">or</span>
          <div className="h-px flex-1 bg-[var(--border)]" />
        </div>

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <div>
            <Label htmlFor="name">Full name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" autoComplete="name" aria-invalid={!!errors.name} />
            {errors.name && <p className="field-error">{errors.name}</p>}
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" aria-invalid={!!errors.email} />
            {errors.email && <p className="field-error">{errors.email}</p>}
          </div>

          <div>
            <Label>Profile photo</Label>
            <div className="mt-1 flex items-start gap-4">
              <div className="h-16 w-16 rounded-full border border-[var(--border)] bg-[var(--surface-alt)] overflow-hidden flex items-center justify-center shrink-0">
                {photoUrl || photoPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photoUrl || photoPreview} alt="Profile preview" className="h-full w-full object-cover" />
                ) : (
                  <span className="text-xs text-[var(--muted)]">Photo</span>
                )}
              </div>
              <div className="flex-1 space-y-2">
                <label className="inline-flex items-center gap-2 h-10 px-4 rounded-[var(--radius-control)] border border-[var(--border)] bg-white text-sm font-medium text-[var(--ink)] hover:bg-[var(--surface-tint)] cursor-pointer w-fit">
                  {uploadingPhoto ? <Loader2 size={16} className="animate-spin" /> : <UploadCloud size={16} />}
                  {uploadingPhoto ? "Uploading..." : photoFile ? "Photo selected" : "Upload photo"}
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => handlePhotoFile(e.target.files?.[0])} disabled={uploadingPhoto} />
                </label>
                <div>
                  <Input value={photoUrl} onChange={(e) => { setPhotoUrl(e.target.value); setPhotoFile(null); }} placeholder="Or paste an image URL" aria-label="Photo URL" />
                </div>
              </div>
            </div>
            {errors.photo && <p className="field-error">{errors.photo}</p>}
            <p className="field-hint">Upload a JPG, PNG, or WEBP image (up to 4MB), or provide a direct image URL.</p>
          </div>

          <div>
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input id="password" type={showPw ? "text" : "password"} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create a password" aria-invalid={!!errors.password} className="pr-10" />
              <button type="button" onClick={() => setShowPw((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--ink)]" aria-label={showPw ? "Hide password" : "Show password"}>
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && <p className="field-error">{errors.password}</p>}
            <p className="field-hint">At least 6 characters, with one uppercase and one lowercase letter.</p>
          </div>

          <Button type="submit" className="w-full" size="lg" disabled={loading || googleLoading || uploadingPhoto}>
            {loading ? <><Loader2 size={16} className="animate-spin" /> Creating account...</> : "Create account"}
          </Button>
        </form>
      </div>

      <p className="mt-6 text-center text-sm text-[var(--muted)]">
        By creating an account, you agree to our <Link href="/terms" className="text-[var(--primary)] hover:underline">Terms</Link> and <Link href="/privacy-policy" className="text-[var(--primary)] hover:underline">Privacy Policy</Link>.
      </p>
    </AuthShell>
  );
}
