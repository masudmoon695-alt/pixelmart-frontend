"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, XCircle, Store, ArrowRight, Loader2, BadgeCheck } from "lucide-react";
import { toast } from "sonner";
import { Container, PageHeader } from "@/components/shared/container";
import { ErrorState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";

export default function BecomeASellerPage() {
  const { role, isAuthenticated, isPending, refreshProfile } = useAuth();
  const [application, setApplication] = useState(null);
  const [loadingApp, setLoadingApp] = useState(false);
  const [appError, setAppError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [form, setForm] = useState({
    storeName: "",
    storeDescription: "",
    contact: "",
    portfolioUrl: "",
  });

  const isSeller = role === "seller";
  const isAdmin = role === "admin";

  const loadApplication = async () => {
    if (!isAuthenticated || (role !== "buyer" && role !== "seller")) return;
    setLoadingApp(true);
    setAppError("");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const res = await api.get("/seller-applications/me", { auth: true, signal: controller.signal });
      const data = res?.data ?? res;
      setApplication(data || null);
    } catch (e) {
      if (e?.name === "AbortError") {
        setAppError("This is taking longer than expected. Please try again.");
      } else if (e?.status !== 404) {
        setAppError(e?.message || "Could not load your seller application.");
      }
      setApplication(null);
    } finally {
      clearTimeout(timer);
      setLoadingApp(false);
    }
  };

  useEffect(() => {
    if (!isPending && isAuthenticated) loadApplication();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPending, isAuthenticated, role]);

  useEffect(() => {
    if (application?.status === "approved" && role === "buyer") {
      refreshProfile();
    }
  }, [application?.status, role, refreshProfile]);

  const onChange = (key) => (e) => setForm((p) => ({ ...p, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const errors = {};
    const storeName = form.storeName.trim();
    const storeDescription = form.storeDescription.trim();
    const contact = form.contact.trim();
    const portfolioUrl = form.portfolioUrl.trim();
    if (storeName.length < 2 || storeName.length > 80) errors.storeName = "Store name must be 2–80 characters.";
    if (storeDescription.length < 10 || storeDescription.length > 1000) errors.storeDescription = "Tell us about your products in 10–1000 characters.";
    if (contact.length < 5 || contact.length > 100) errors.contact = "Provide a contact email or phone (5–100 characters).";
    try {
      const parsed = new URL(portfolioUrl);
      if (!["http:", "https:"].includes(parsed.protocol) || portfolioUrl.length > 500) errors.portfolioUrl = "Enter a valid http(s) portfolio URL.";
    } catch {
      errors.portfolioUrl = "Portfolio URL is required and must be a valid link.";
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;

    setSubmitting(true);
    try {
      const payload = { storeName, storeDescription, contact, portfolioUrl };
      const res = await api.post("/seller-applications", payload, { auth: true });
      const data = res?.data ?? res;
      setApplication(data || { ...payload, status: "pending", createdAt: new Date().toISOString() });
      toast.success("Application submitted! We'll review it soon.");
    } catch (err) {
      const serverErrors = {};
      for (const item of (Array.isArray(err?.errors) ? err.errors : [])) {
        if (item?.path && typeof item?.message === "string") serverErrors[item.path] = item.message;
      }
      if (Object.keys(serverErrors).length) setFieldErrors(serverErrors);
      toast.error(err?.message || "Could not submit application.");
    } finally {
      setSubmitting(false);
    }
  };

  const status = application?.status || null;

  return (
    <div>
      <PageHeader
        eyebrow="Sell on PixelMart"
        title="Turn your digital work into a business."
        description="Publish products, reach buyers who value quality, and manage everything from a simple seller dashboard."
      />

      <Container className="py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-8">
            <div>
              <h2 className="heading-card text-2xl font-semibold text-[var(--ink)]">Why sell with PixelMart?</h2>
              <div className="mt-6 space-y-4">
                {[
                  ["A focused marketplace", "Your products sit alongside other quality digital assets — no noisy feed."],
                  ["Simple seller tools", "Upload products, track sales, and see earnings in one dashboard."],
                  ["Fair review process", "We review submissions to keep the marketplace trustworthy for buyers."],
                  ["You keep ownership", "You remain the creator. Buyers get a license to use your work."],
                ].map(([title, desc]) => (
                  <div key={title} className="flex gap-4">
                    <div className="mt-1 h-9 w-9 rounded-[var(--radius-control)] bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0">
                      <BadgeCheck size={18} />
                    </div>
                    <div>
                      <p className="font-semibold text-[var(--ink)]">{title}</p>
                      <p className="text-sm text-[var(--muted)] leading-7 mt-1">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-white p-6">
              <h3 className="heading-card text-lg font-semibold text-[var(--ink)]">How it works</h3>
              <ol className="mt-4 space-y-3 text-sm text-[var(--muted)]">
                <li className="flex gap-3"><span className="font-bold text-[var(--primary)]">1.</span> Create a buyer account and apply to become a seller.</li>
                <li className="flex gap-3"><span className="font-bold text-[var(--primary)]">2.</span> Our team reviews your application.</li>
                <li className="flex gap-3"><span className="font-bold text-[var(--primary)]">3.</span> Once approved, publish products from your seller dashboard.</li>
              </ol>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-white p-6 sm:p-8 shadow-[0_8px_24px_rgba(22,26,46,0.04)]">
              <h2 className="heading-card text-2xl font-semibold text-[var(--ink)]">Seller application</h2>
              <p className="mt-2 text-sm text-[var(--muted)]">Tell us a bit about what you want to sell.</p>

              {isPending ? (
                <div className="py-12 flex justify-center"><div className="h-10 w-10 rounded-full border-4 border-[var(--border)] border-t-[var(--primary)] animate-spin" /></div>
              ) : !isAuthenticated ? (
                <div className="mt-6 rounded-[var(--radius-card)] bg-[var(--surface-alt)] border border-[var(--border)] p-6 text-center">
                  <Store size={28} className="mx-auto text-[var(--primary)] mb-3" />
                  <p className="font-semibold text-[var(--ink)]">Log in to apply</p>
                  <p className="mt-2 text-sm text-[var(--muted)]">You need a buyer account before applying to become a seller.</p>
                  <div className="mt-5 flex items-center justify-center gap-3">
                    <Link href="/login?callbackUrl=%2Fbecome-a-seller"><Button>Log in</Button></Link>
                    <Link href="/register?callbackUrl=%2Fbecome-a-seller"><Button variant="outline">Create account</Button></Link>
                  </div>
                </div>
              ) : isAdmin ? (
                <div className="mt-6 rounded-[var(--radius-card)] bg-[var(--surface-alt)] border border-[var(--border)] p-6">
                  <p className="font-semibold text-[var(--ink)]">Admin accounts can&apos;t apply as sellers.</p>
                  <p className="mt-2 text-sm text-[var(--muted)]">Use the admin dashboard to manage seller applications.</p>
                  <Link href="/dashboard/admin/sellers" className="inline-block mt-4"><Button variant="outline">Go to seller management</Button></Link>
                </div>
              ) : isSeller ? (
                <div className="mt-6 rounded-[var(--radius-card)] bg-[var(--success-soft)] border border-[#CFEBDD] p-6">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="text-[var(--success)]" />
                    <p className="font-semibold text-[var(--ink)]">You&apos;re a seller!</p>
                  </div>
                  <p className="mt-2 text-sm text-[var(--muted)]">Your seller account is active. Head to your dashboard to manage products and sales.</p>
                  <Link href="/dashboard/seller" className="inline-block mt-4"><Button>Go to seller dashboard <ArrowRight size={16} className="ml-1" /></Button></Link>
                </div>
              ) : loadingApp ? (
                <div className="py-10 flex justify-center" role="status" aria-live="polite"><div className="h-8 w-8 rounded-full border-4 border-[var(--border)] border-t-[var(--primary)] animate-spin" /></div>
              ) : appError ? (
                <div className="mt-6"><ErrorState title="Could not load your application" message={appError} onRetry={loadApplication} /></div>
              ) : status === "pending" ? (
                <div className="mt-6 rounded-[var(--radius-card)] bg-[var(--accent-soft)] border border-[#F2E3A8] p-6">
                  <div className="flex items-center gap-3">
                    <Clock className="text-[var(--ink)]" />
                    <p className="font-semibold text-[var(--ink)]">Application pending</p>
                  </div>
                  <p className="mt-2 text-sm text-[var(--muted)]">We&apos;ve received your application and it&apos;s under review. You&apos;ll be able to sell once an admin approves it.</p>
                  {application?.createdAt && <p className="mt-3 text-xs text-[var(--muted)]">Submitted on {formatDate(application.createdAt)}</p>}
                </div>
              ) : status === "approved" ? (
                <div className="mt-6 rounded-[var(--radius-card)] bg-[var(--success-soft)] border border-[#CFEBDD] p-6">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="text-[var(--success)]" />
                    <p className="font-semibold text-[var(--ink)]">Application approved</p>
                  </div>
                  <p className="mt-2 text-sm text-[var(--muted)]">Your application was approved. If your role hasn&apos;t updated yet, refresh the page.</p>
                  <button onClick={() => refreshProfile().then(() => window.location.reload())} className="mt-4 inline-flex items-center justify-center rounded-[var(--radius-control)] bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-white hover:bg-[var(--primary-dark)]">Refresh &amp; go to dashboard</button>
                </div>
              ) : status === "rejected" ? (
                <div className="mt-6 space-y-5">
                  <div className="rounded-[var(--radius-card)] bg-[var(--danger-soft)] border border-[#F0D0D0] p-6">
                    <div className="flex items-center gap-3">
                      <XCircle className="text-[var(--danger)]" />
                      <p className="font-semibold text-[var(--ink)]">Application not approved</p>
                    </div>
                    <p className="mt-2 text-sm text-[var(--muted)]">Your previous application was rejected. You can review your details and apply again.</p>
                    {application?.rejectionReason && <p className="mt-3 text-sm text-[var(--ink)]"><span className="font-medium">Reason:</span> {application.rejectionReason}</p>}
                  </div>
                  <ApplicationForm form={form} onChange={onChange} onSubmit={submit} submitting={submitting} errors={fieldErrors} />
                </div>
              ) : (
                <div className="mt-6">
                  <ApplicationForm form={form} onChange={onChange} onSubmit={submit} submitting={submitting} errors={fieldErrors} />
                </div>
              )}
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}

function ApplicationForm({ form, onChange, onSubmit, submitting, errors = {} }) {
  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div>
        <Label htmlFor="storeName">Store / creator name *</Label>
        <Input id="storeName" value={form.storeName} onChange={onChange("storeName")} placeholder="Your brand or creator name" aria-invalid={!!errors.storeName} />
        {errors.storeName && <p className="field-error">{errors.storeName}</p>}
      </div>
      <div>
        <Label htmlFor="storeDescription">What do you plan to sell? *</Label>
        <Textarea id="storeDescription" value={form.storeDescription} onChange={onChange("storeDescription")} placeholder="Describe the digital products you plan to publish (at least 10 characters)..." aria-invalid={!!errors.storeDescription} />
        {errors.storeDescription && <p className="field-error">{errors.storeDescription}</p>}
      </div>
      <div>
        <Label htmlFor="contact">Contact email or phone *</Label>
        <Input id="contact" value={form.contact} onChange={onChange("contact")} placeholder="you@example.com or +880..." aria-invalid={!!errors.contact} />
        {errors.contact && <p className="field-error">{errors.contact}</p>}
      </div>
      <div>
        <Label htmlFor="portfolioUrl">Portfolio or website URL *</Label>
        <Input id="portfolioUrl" type="url" value={form.portfolioUrl} onChange={onChange("portfolioUrl")} placeholder="https://yourportfolio.com" aria-invalid={!!errors.portfolioUrl} />
        {errors.portfolioUrl && <p className="field-error">{errors.portfolioUrl}</p>}
      </div>
      <Button type="submit" className="w-full" size="lg" disabled={submitting}>
        {submitting ? <><Loader2 size={16} className="animate-spin" /> Submitting...</> : "Submit application"}
      </Button>
    </form>
  );
}
