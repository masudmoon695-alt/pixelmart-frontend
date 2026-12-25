"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Pencil, Archive, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { RoleGuard } from "@/components/shared/role-guard";
import { api } from "@/lib/api";
import { formatCents, formatDate, formatBytes } from "@/lib/format";
import { StatusBadge } from "@/components/ui/badge";
import { ErrorState, LoadingState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";

export default function SellerProductDetailPage() {
  return (
    <RoleGuard allow={["seller"]}>
      <ProductDetail />
    </RoleGuard>
  );
}

function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get(`/seller/products/${id}`, { auth: true });
      setProduct(res?.data ?? res);
    } catch (e) {
      setError(e.message || "Could not load product.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (id) load(); /* eslint-disable-next-line */ }, [id]);

  const archive = async () => {
    if (!confirm("Archive this product?")) return;
    setBusy(true);
    try {
      await api.del(`/seller/products/${id}`, { auth: true });
      toast.success("Product archived.");
      load();
    } catch (e) {
      toast.error(e.message || "Could not archive product.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardShell title="Product details" description="View your product listing.">
      <Link href="/dashboard/seller/products" className="inline-flex items-center gap-2 text-sm text-[var(--muted)] hover:text-[var(--ink)] mb-5">
        <ArrowLeft size={16} /> Back to products
      </Link>

      {loading ? (
        <LoadingState label="Loading product..." className="surface-card" />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : !product ? (
        <ErrorState message="Product not found." />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 surface-card overflow-hidden">
            {product.thumbnail && (
              <div className="aspect-[16/9] bg-[var(--surface-alt)] border-b border-[var(--border)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={product.thumbnail} alt={product.name} className="w-full h-full object-cover" />
              </div>
            )}
            <div className="p-6">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <p className="text-xs font-bold tracking-[0.1em] uppercase text-[var(--primary)] mb-2">{product.category?.name || product.categoryName || "Product"}</p>
                  <h2 className="heading-display text-2xl">{product.name}</h2>
                </div>
                <StatusBadge status={product.status || "pending"} />
              </div>
              {product.rejectionReason && (
                <div className="mt-4 rounded-[var(--radius-control)] border border-[var(--danger-soft)] bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--danger)]">
                  <span className="font-semibold">Rejection reason:</span> {product.rejectionReason}
                </div>
              )}
              <p className="mt-4 text-[var(--muted)] leading-7 whitespace-pre-line">{product.description || product.shortDescription || "No description."}</p>
            </div>
          </div>
          <div className="lg:col-span-4 space-y-5">
            <div className="surface-card p-6">
              <h3 className="heading-card text-lg mb-4">Info</h3>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between gap-4"><dt className="text-[var(--muted)]">Price</dt><dd className="font-medium text-[var(--ink)]">{formatCents(product.discountPrice ?? product.price ?? 0)}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-[var(--muted)]">Sales</dt><dd className="font-medium text-[var(--ink)]">{product.salesCount ?? product.totalSales ?? 0}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-[var(--muted)]">Rating</dt><dd className="font-medium text-[var(--ink)]">{Number(product.ratingAvg ?? product.averageRating ?? product.rating ?? 0).toFixed(1)}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-[var(--muted)]">File type</dt><dd className="font-medium text-[var(--ink)] uppercase">{product.fileType || "—"}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-[var(--muted)]">File size</dt><dd className="font-medium text-[var(--ink)]">{typeof product.fileSize === "number" ? formatBytes(product.fileSize) : (product.fileSize || "—")}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-[var(--muted)]">Created</dt><dd className="font-medium text-[var(--ink)]">{formatDate(product.createdAt)}</dd></div>
              </dl>
              <div className="mt-6 flex flex-col gap-2">
                <Link href={`/dashboard/seller/products/${id}/edit`} className="inline-flex"><Button className="w-full gap-2"><Pencil size={15} /> Edit product</Button></Link>
                <Button variant="outline" className="gap-2" onClick={archive} disabled={busy}>
                  {busy ? <Loader2 size={15} className="animate-spin" /> : <Archive size={15} />} Archive
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
