"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { DashboardPanel } from "@/components/dashboard/panel";
import { RoleGuard } from "@/components/shared/role-guard";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { Rating } from "@/components/shared/rating";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { TableSkeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Textarea } from "@/components/ui/textarea";

function getList(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.items)) return data.items;
  if (Array.isArray(data.reviews)) return data.reviews;
  return [];
}

export default function AdminReviewsPage() {
  return (
    <RoleGuard allow={["admin"]}>
      <AdminReviews />
    </RoleGuard>
  );
}

function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/admin/reviews", { auth: true });
      setReviews(getList(res?.data ?? res));
    } catch (e) {
      setError(e.message || "Could not load reviews.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const remove = async () => {
    if (!confirm) return;
    if (!reason.trim()) return toast.error("Please provide a reason for removal.");
    setBusy(true);
    try {
      const id = confirm._id || confirm.id;
      try {
        await api.del(`/admin/reviews/${id}`, { reason: reason.trim() }, { auth: true });
      } catch (e) {
        await api.patch(`/admin/reviews/${id}/remove`, { reason: reason.trim() }, { auth: true });
      }
      toast.success("Review removed.");
      setConfirm(null);
      setReason("");
      await load();
    } catch (e) {
      toast.error(e.message || "Could not remove review.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardShell title="Reviews" description="Moderate product reviews.">
      <DashboardPanel
        title="All reviews"
      >
        {loading ? <TableSkeleton rows={5} cols={5} /> : error ? <div className="p-5"><ErrorState message={error} onRetry={load} /></div> : reviews.length === 0 ? (
          <EmptyState title="No reviews found" description="Product reviews will appear here." className="border-0 rounded-none" />
        ) : (
          <div className="divide-y divide-[var(--border)]">
{reviews.map((r) => {
              const id = r._id || r.id;
              const reviewer = r.user || r.buyer;
              return (
                <div key={id} className="p-5 flex flex-col sm:flex-row sm:items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 flex-wrap">
                      <p className="font-semibold text-[var(--ink)]">{r.product?.name || r.productName || "Product"}</p>
                      <Rating value={r.rating || 0} showValue={false} size={13} />
                      <span className="text-xs text-[var(--muted)]">{formatDate(r.createdAt)}</span>
                    </div>
                    <p className="text-sm text-[var(--muted)] mt-1">by {reviewer?.name || r.reviewerName || "User"} {reviewer?.email ? `(${reviewer.email})` : ""}</p>
                    <p className="mt-2 text-sm text-[var(--muted)] leading-7">{r.comment || r.text || r.review}</p>
                  </div>
                  <div className="shrink-0">
                    <Button size="sm" variant="outline" className="text-[var(--danger)] border-[var(--danger-soft)] hover:bg-[var(--danger-soft)]" onClick={() => { setReason(""); setConfirm(r); }}>
                      Remove
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </DashboardPanel>

      <ConfirmDialog
        open={!!confirm}
        onClose={() => { setConfirm(null); setReason(""); }}
        onConfirm={remove}
        loading={busy}
        title="Remove this review?"
        description="The review will be removed from the product page. Provide a reason for moderation records."
        confirmLabel="Remove review"
        confirmVariant="danger"
      >
        <div>
          <label className="field-label" htmlFor="remove-reason">Reason *</label>
          <Textarea id="remove-reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Why is this review being removed?" />
        </div>
      </ConfirmDialog>
    </DashboardShell>
  );
}
