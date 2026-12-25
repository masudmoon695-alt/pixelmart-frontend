"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Download, Loader2, Package } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { DashboardPanel } from "@/components/dashboard/panel";
import { RoleGuard } from "@/components/shared/role-guard";
import { api } from "@/lib/api";
import { formatCents, formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";

export default function BuyerPurchaseDetailPage() {
  return (
    <RoleGuard allow={["buyer"]}>
      <PurchaseDetail />
    </RoleGuard>
  );
}

function PurchaseDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get(`/buyer/orders/${id}`, { auth: true });
      setOrder(res?.data ?? res);
    } catch (e) {
      setError(e.message || "Could not load order.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (id) load(); /* eslint-disable-next-line */ }, [id]);

  const handleDownload = async (productId) => {
    setDownloading(productId);
    try {
      const res = await api.get(`/downloads/${productId}`, { auth: true });
      const data = res?.data ?? res;
      const url = data?.url || data?.downloadUrl || data?.signedUrl;
      if (!url) throw new Error("Download link was not provided.");
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (e) {
      toast.error(e.message || "Could not get download link.");
    } finally {
      setDownloading("");
    }
  };

  const items = order?.items || order?.products || [];
  const paymentStatus = order?.payment?.status || order?.paymentStatus || order?.status;
  const orderStatus = order?.orderStatus || order?.status;
  const isPaid = paymentStatus === "paid" || orderStatus === "completed";

  return (
    <DashboardShell title="Order details" description="View your order and download purchased products.">
      <Link href="/dashboard/buyer/purchases" className="inline-flex items-center gap-2 text-sm text-[var(--muted)] hover:text-[var(--ink)] mb-5">
        <ArrowLeft size={16} /> Back to purchases
      </Link>

      {loading ? (
        <LoadingState label="Loading order..." className="surface-card" />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : !order ? (
        <EmptyState title="Order not found" description="This order could not be found." />
      ) : (
        <div className="space-y-6">
          <div className="surface-card p-6">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div>
                <p className="eyebrow text-[11px] mb-2">Order</p>
                <h2 className="heading-display text-2xl sm:text-3xl">#{String(order._id || order.id).slice(-8).toUpperCase()}</h2>
                <p className="mt-2 text-sm text-[var(--muted)]">Placed on {formatDate(order.createdAt || order.date)}</p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <StatusBadge status={paymentStatus || "pending"} />
                <StatusBadge status={orderStatus || "pending"} />
              </div>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-3 text-sm border-t border-[var(--border)] pt-5">
              <div>
                <p className="text-[var(--muted)]">Total</p>
                <p className="font-semibold text-[var(--ink)] mt-1">{formatCents(order.total ?? order.amount ?? 0)}</p>
              </div>
              <div>
                <p className="text-[var(--muted)]">Items</p>
                <p className="font-semibold text-[var(--ink)] mt-1">{items.length}</p>
              </div>
              <div>
                <p className="text-[var(--muted)]">Payment</p>
                <p className="font-semibold text-[var(--ink)] mt-1 capitalize">{paymentStatus || "pending"}</p>
              </div>
            </div>
          </div>

          <DashboardPanel title="Products">
            {items.length === 0 ? (
              <EmptyState icon={Package} title="No items found" description="This order has no product details." className="border-0 rounded-none" />
            ) : (
              <div className="divide-y divide-[var(--border)]">
                {items.map((item, idx) => {
                  const pid = item.product?._id || item.productId || item._id || item.id || idx;
                  const name = item.name || item.product?.name || item.title || "Product";
                  const thumb = item.thumbnail || item.product?.thumbnail || item.image;
                  const price = item.price ?? item.amount ?? item.product?.price ?? 0;
                  const downloadId = item.productId || item.product?._id || item._id;
                  return (
                    <div key={pid} className="p-4 sm:p-5 flex items-center gap-4">
                      <div className="h-16 w-20 rounded-[var(--radius-control)] bg-[var(--surface-alt)] border border-[var(--border)] overflow-hidden shrink-0">
                        {thumb ? <img src={thumb} alt={name} className="h-full w-full object-cover" /> : <div className="h-full w-full" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-[var(--ink)] truncate">{name}</p>
                        <p className="text-sm text-[var(--muted)]">
                          {item.sellerName ? `Sold by ${item.sellerName}` : "Seller"} · Qty {item.quantity ?? 1}
                        </p>
                        <p className="text-sm text-[var(--muted)]">
                          {formatCents(item.paidPrice ?? price)} paid
                          {item.unitPrice && item.unitPrice !== item.paidPrice ? ` · ${formatCents(item.unitPrice)} list` : ""}
                        </p>
                      </div>
                      {isPaid && downloadId && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDownload(downloadId)}
                          disabled={downloading === downloadId}
                          className="gap-2"
                        >
                          {downloading === downloadId ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                          Download
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </DashboardPanel>
        </div>
      )}
    </DashboardShell>
  );
}
