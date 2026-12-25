"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Star, Pencil, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { DashboardPanel } from "@/components/dashboard/panel";
import { RoleGuard } from "@/components/shared/role-guard";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { Rating } from "@/components/shared/rating";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { TableSkeleton } from "@/components/ui/skeleton";
import { Button, buttonVariants } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";

function getList(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.items)) return data.items;
  if (Array.isArray(data.reviews)) return data.reviews;
  return [];
}

export default function BuyerReviewsPage() {
  return (
    <RoleGuard allow={["buyer"]}>
      <BuyerReviews />
    </RoleGuard>
  );
}

function BuyerReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/buyer/reviews", { auth: true });
      setReviews(getList(res?.data ?? res));
    } catch (e) {
      setError(e.message || "Could not load reviews.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openEdit = (r) => {
    setEditing(r);
    setEditRating(r.rating || 5);
    setEditComment(r.comment || r.text || "");
  };

  const saveEdit = async () => {
    if (!editing) return;
    if (!editComment.trim()) return toast.error("Comment is required.");
    setSaving(true);
    try {
      const id = editing._id || editing.id;
      const res = await api.patch(`/reviews/${id}`, { rating: editRating, comment: editComment.trim() }, { auth: true });
      const updated = res?.data ?? res;
      setReviews((prev) => prev.map((r) => ((r._id || r.id) === id ? { ...r, ...updated, rating: editRating, comment: editComment.trim() } : r)));
      setEditing(null);
      toast.success("Review updated.");
    } catch (e) {
      toast.error(e.message || "Could not update review.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (r) => {
    if (!confirm("Delete this review?")) return;
    try {
      const id = r._id || r.id;
      await api.del(`/reviews/${id}`, { auth: true });
      setReviews((prev) => prev.filter((x) => (x._id || x.id) !== id));
      toast.success("Review deleted.");
    } catch (e) {
      toast.error(e.message || "Could not delete review.");
    }
  };

  return (
    <DashboardShell title="My reviews" description="Reviews you've written for purchased products.">
      <DashboardPanel title="Your reviews">
        {loading ? <TableSkeleton rows={4} cols={4} /> : error ? <div className="p-5"><ErrorState message={error} onRetry={load} /></div> : reviews.length === 0 ? (
          <EmptyState title="No reviews yet" description="After purchasing a product, you can leave a review from the product page." action={<Link href="/products" className={buttonVariants()}>Browse products</Link>} className="border-0 rounded-none" />
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {reviews.map((r) => {
              const id = r._id || r.id;
              const product = r.product || {};
              const productName = product.name || r.productName || "Product";
              const slug = product.slug || product._id || r.productId;
              return (
                <div key={id} className="p-5 flex flex-col sm:flex-row sm:items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 flex-wrap">
                      <Link href={slug ? `/products/${slug}` : "#"} className="font-semibold text-[var(--ink)] hover:text-[var(--primary)]">{productName}</Link>
                      <Rating value={r.rating || 0} showValue={false} size={13} />
                      <span className="text-xs text-[var(--muted)]">{formatDate(r.createdAt)}</span>
                    </div>
                    <p className="mt-2 text-sm text-[var(--muted)] leading-7">{r.comment || r.text || r.review}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button onClick={() => openEdit(r)} className="h-9 w-9 inline-flex items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-alt)]" aria-label="Edit review"><Pencil size={15} /></button>
                    <button onClick={() => remove(r)} className="h-9 w-9 inline-flex items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--danger)] hover:bg-[var(--danger-soft)]" aria-label="Delete review"><Trash2 size={15} /></button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </DashboardPanel>

      <Modal open={!!editing} onClose={() => setEditing(null)} title="Edit review" description="Update your rating and comment.">
        <div className="space-y-4">
          <div>
            <p className="text-sm text-[var(--muted)] mb-2">Rating</p>
            <div className="flex items-center gap-1">
              {[1,2,3,4,5].map((n) => (
                <button key={n} type="button" onClick={() => setEditRating(n)} className="p-1" aria-label={`Rate ${n}`}>
                  <Star size={22} className={n <= editRating ? "fill-[var(--accent)] text-[var(--accent)]" : "text-[var(--border)]"} />
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="field-label" htmlFor="edit-comment">Comment</label>
            <Textarea id="edit-comment" value={editComment} onChange={(e) => setEditComment(e.target.value)} />
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
            <Button onClick={saveEdit} disabled={saving}>{saving ? <><Loader2 size={16} className="animate-spin" /> Saving...</> : "Save changes"}</Button>
          </div>
        </div>
      </Modal>
    </DashboardShell>
  );
}
