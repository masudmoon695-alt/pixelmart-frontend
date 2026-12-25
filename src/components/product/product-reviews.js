"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { Star, Loader2, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar } from "@/components/shared/avatar";
import { Rating } from "@/components/shared/rating";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";

function normalizeReviews(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.reviews)) return data.reviews;
  if (Array.isArray(data.items)) return data.items;
  return [];
}

export function ProductReviews({ productId, sellerId, initialReviews = [] }) {
  const pathname = usePathname();
  const { user, role, isAuthenticated } = useAuth();
  const [reviews, setReviews] = useState(initialReviews);
  const [loading, setLoading] = useState(false);
  const [eligibility, setEligibility] = useState({ loading: false, canReview: false, reason: null, checked: false });
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");

  const myReview = useMemo(() => {
    if (!user?.id) return null;
    return reviews.find((r) => {
      const reviewer = r.user || r.buyer;
      return reviewer && (reviewer._id || reviewer.id) === user.id;
    }) || null;
  }, [reviews, user?.id]);

  const isOwner = user?.id && sellerId && user.id === sellerId;
  const blockedRole = role === "admin" || role === "seller";

  const loadReviews = async () => {
    if (!productId) return;
    setLoading(true);
    try {
      const res = await api.get(`/products/${productId}/reviews`);
      setReviews(normalizeReviews(res?.data ?? res));
    } catch {
      // keep existing
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    async function check() {
      if (!isAuthenticated || !productId || blockedRole || isOwner) {
        if (mounted) setEligibility({ loading: false, canReview: false, reason: null, checked: true });
        return;
      }
      setEligibility((s) => ({ ...s, loading: true }));
      try {
        const res = await api.get(`/products/${productId}/review-eligibility`, { auth: true });
        const data = res?.data ?? res;
        const can = !!(data?.canReview ?? data?.eligible ?? data?.allowed);
        if (mounted) setEligibility({ loading: false, canReview: can, reason: data?.reason || null, checked: true });
      } catch {
        // if endpoint missing, allow attempt but backend enforces; hide form by default
        if (mounted) setEligibility({ loading: false, canReview: false, reason: null, checked: true });
      }
    }
    check();
    return () => { mounted = false; };
  }, [isAuthenticated, productId, blockedRole, isOwner]);

  const submitReview = async (e) => {
    e.preventDefault();
    if (!comment.trim()) { toast.error("Please write a comment."); return; }
    setSubmitting(true);
    try {
      const res = await api.post("/reviews", { productId, rating, comment: comment.trim() }, { auth: true });
      const created = res?.data ?? res;
      if (created && created._id) {
        setReviews((prev) => [created, ...prev]);
      } else {
        await loadReviews();
      }
      setComment("");
      setRating(5);
      setEligibility((s) => ({ ...s, canReview: false }));
      toast.success("Review submitted.");
    } catch (err) {
      toast.error(err?.message || "Could not submit review.");
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (r) => {
    setEditingId(r._id || r.id);
    setEditRating(r.rating || 5);
    setEditComment(r.comment || r.text || "");
  };

  const saveEdit = async (reviewId) => {
    setSubmitting(true);
    try {
      const res = await api.patch(`/reviews/${reviewId}`, { rating: editRating, comment: editComment.trim() }, { auth: true });
      const updated = res?.data ?? res;
      setReviews((prev) => prev.map((r) => ((r._id || r.id) === reviewId ? { ...r, ...updated, rating: editRating, comment: editComment.trim() } : r)));
      setEditingId(null);
      toast.success("Review updated.");
    } catch (err) {
      toast.error(err?.message || "Could not update review.");
    } finally {
      setSubmitting(false);
    }
  };

  const removeReview = async (reviewId) => {
    if (!confirm("Delete this review?")) return;
    try {
      await api.del(`/reviews/${reviewId}`, { auth: true });
      setReviews((prev) => prev.filter((r) => (r._id || r.id) !== reviewId));
      toast.success("Review deleted.");
    } catch (err) {
      toast.error(err?.message || "Could not delete review.");
    }
  };

  return (
    <section className="rounded-[var(--radius)] border border-[var(--border)] bg-white p-6">
      <div className="flex items-center justify-between gap-4 mb-5">
        <div>
          <h2 className="font-[family-name:var(--font-heading)] text-xl font-semibold text-[var(--ink)]">Customer reviews</h2>
          <p className="text-sm text-[var(--muted)] mt-1">{reviews.length} {reviews.length === 1 ? "review" : "reviews"}</p>
        </div>
      </div>

      {/* Review form */}
      {isAuthenticated && !blockedRole && !isOwner && eligibility.checked && eligibility.canReview && !myReview && (
        <form onSubmit={submitReview} className="mb-8 rounded-[12px] bg-[var(--surface-alt)] border border-[var(--border)] p-4 sm:p-5">
          <p className="font-semibold text-[var(--ink)] mb-3">Write a review</p>
          <div className="mb-4">
            <p className="text-sm text-[var(--muted)] mb-2">Your rating</p>
            <div className="flex items-center gap-1">
              {[1,2,3,4,5].map((n) => (
                <button key={n} type="button" onClick={() => setRating(n)} className="p-1" aria-label={`Rate ${n} out of 5`}>
                  <Star size={22} className={n <= rating ? "fill-[var(--accent)] text-[var(--accent)]" : "text-[#D7D9E4]"} />
                </button>
              ))}
              <span className="ml-2 text-sm text-[var(--muted)]">{rating}/5</span>
            </div>
          </div>
          <div className="mb-4">
            <label className="field-label" htmlFor="review-comment">Your review</label>
            <Textarea id="review-comment" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Share what you liked (or didn't) about this product..." maxLength={1200} />
          </div>
          <Button type="submit" disabled={submitting}>
            {submitting ? <><Loader2 size={16} className="animate-spin" /> Submitting...</> : "Submit review"}
          </Button>
        </form>
      )}

      {!isAuthenticated && (
        <div className="mb-6 rounded-[10px] border border-[var(--border)] bg-[var(--surface-alt)] px-4 py-3 text-sm text-[var(--muted)]">
          <a href={`/login?callbackUrl=${encodeURIComponent(pathname || "/")}`} className="text-[var(--primary)] font-semibold hover:underline">Log in</a> to review products you&apos;ve purchased.
        </div>
      )}

      {loading ? (
        <p className="text-sm text-[var(--muted)]">Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <EmptyState title="No reviews yet" description="Be the first to share your experience after purchasing this product." className="py-10" />
      ) : (
        <div className="space-y-5">
        {reviews.map((r) => {
            const rid = r._id || r.id;
            const reviewer = r.user || r.buyer;
            const name = reviewer?.name || r.reviewerName || "Customer";
            const avatar = reviewer?.image || r.avatar;
            const isMine = user?.id && ((reviewer?._id || reviewer?.id || r.userId) === user.id);
            const isEditing = editingId === rid;
            return (
              <div key={rid} className="border-b border-[var(--border)] pb-5 last:border-b-0 last:pb-0">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Avatar src={avatar} name={name} size="sm" />
                    <div>
                      <p className="text-sm font-semibold text-[var(--ink)]">{name}</p>
                      <p className="text-xs text-[var(--muted)]">{formatDate(r.createdAt || r.date)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {!isEditing && <Rating value={r.rating || 0} showValue={false} size={13} />}
                    {isMine && !isEditing && (
                      <div className="flex items-center gap-1 ml-2">
                        <button onClick={() => startEdit(r)} className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-[var(--muted)] hover:bg-[var(--surface-alt)] hover:text-[var(--ink)]" aria-label="Edit review"><Pencil size={14} /></button>
                        <button onClick={() => removeReview(rid)} className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-[var(--muted)] hover:bg-[#FDECEC] hover:text-[var(--danger)]" aria-label="Delete review"><Trash2 size={14} /></button>
                      </div>
                    )}
                  </div>
                </div>
                {isEditing ? (
                  <div className="mt-4 space-y-3 pl-12">
                    <div className="flex items-center gap-1">
                      {[1,2,3,4,5].map((n) => (
                        <button key={n} type="button" onClick={() => setEditRating(n)} className="p-0.5" aria-label={`Rate ${n} out of 5`}>
                          <Star size={18} className={n <= editRating ? "fill-[var(--accent)] text-[var(--accent)]" : "text-[#D7D9E4]"} />
                        </button>
                      ))}
                    </div>
                    <Textarea value={editComment} onChange={(e) => setEditComment(e.target.value)} className="min-h-[90px]" />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => saveEdit(rid)} disabled={submitting}>Save</Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-[var(--muted)] leading-7 pl-12">{r.comment || r.text || r.review}</p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
