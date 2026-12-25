"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { DashboardPanel } from "@/components/dashboard/panel";
import { RoleGuard } from "@/components/shared/role-guard";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { Rating } from "@/components/shared/rating";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { TableSkeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

function getList(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.items)) return data.items;
  if (Array.isArray(data.reviews)) return data.reviews;
  return [];
}

export default function SellerReviewsPage() {
  return (
    <RoleGuard allow={["seller"]}>
      <SellerReviews />
    </RoleGuard>
  );
}

function SellerReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [productFilter, setProductFilter] = useState("");
  const [ratingFilter, setRatingFilter] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/seller/reviews", { auth: true });
      setReviews(getList(res?.data ?? res));
    } catch (e) {
      setError(e.message || "Could not load reviews.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = reviews.filter((r) => {
    const name = (r.product?.name || r.productName || "").toLowerCase();
    if (productFilter && !name.includes(productFilter.toLowerCase())) return false;
    if (ratingFilter && Number(r.rating) !== Number(ratingFilter)) return false;
    return true;
  });

  return (
    <DashboardShell title="Product reviews" description="See what buyers are saying about your products.">
      <DashboardPanel
        title="Reviews"
        description="Read-only. Filter by product or rating."
        actions={<>
                <Input value={productFilter} onChange={(e) => setProductFilter(e.target.value)} placeholder="Filter by product..." className="w-full sm:w-[220px]" />
              <Select value={ratingFilter} onChange={(e) => setRatingFilter(e.target.value)} className="w-full sm:w-[140px]">
                <option value="">All ratings</option>
                {[5,4,3,2,1].map((n) => <option key={n} value={n}>{n} stars</option>)}
              </Select>
              </>}
      >
        {loading ? <TableSkeleton rows={5} cols={4} /> : error ? <div className="p-5"><ErrorState message={error} onRetry={load} /></div> : filtered.length === 0 ? (
          <EmptyState title="No reviews found" description={reviews.length ? "Try changing the filters." : "Reviews on your products will appear here."} className="border-0 rounded-none" />
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {filtered.map((r) => {
              const id = r._id || r.id;
              return (
                <div key={id} className="p-5">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                    <div>
const reviewer = r.user || r.buyer;
                      <p className="text-sm font-semibold text-[var(--ink)]">{r.product?.name || r.productName || "Product"}</p>
                      <p className="text-sm text-[var(--muted)] mt-0.5">by {reviewer?.name || r.reviewerName || "Customer"} · {formatDate(r.createdAt)}</p>
                    </div>
                    <Rating value={r.rating || 0} showValue={false} />
                  </div>
                  <p className="mt-3 text-sm text-[var(--muted)] leading-7">{r.comment || r.text || r.review}</p>
                </div>
              );
            })}
          </div>
        )}
      </DashboardPanel>
    </DashboardShell>
  );
}
