"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingBag, DollarSign, Download, Star, ArrowRight } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { RoleGuard } from "@/components/shared/role-guard";
import { StatCard } from "@/components/dashboard/stat-card";
import { DashboardPanel } from "@/components/dashboard/panel";
import { api } from "@/lib/api";
import { formatCents, formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { Skeleton, TableSkeleton } from "@/components/ui/skeleton";
import { buttonVariants } from "@/components/ui/button";

function getList(data, key) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (key && Array.isArray(data[key])) return data[key];
  if (Array.isArray(data.items)) return data.items;
  if (Array.isArray(data.orders)) return data.orders;
  return [];
}

export default function BuyerOverviewPage() {
  return (
    <RoleGuard allow={["buyer"]}>
      <BuyerOverview />
    </RoleGuard>
  );
}

function BuyerOverview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/buyer/overview", { auth: true });
      setData(res?.data ?? res ?? {});
    } catch (e) {
      // fallback: try purchases endpoint to at least show something
      try {
        const res = await api.get("/buyer/orders", { auth: true });
        const orders = getList(res?.data ?? res, "orders");
        const spent = orders.reduce((s, o) => s + Number(o.total ?? o.amount ?? 0), 0);
        const downloadables = orders.filter((o) => (o.paymentStatus || o.status) === "paid").length;
        setData({ stats: { purchases: orders.length, totalSpent: spent, downloadables, reviews: 0 }, recentOrders: orders.slice(0, 5) });
      } catch (e2) {
        setError(e2.message || e.message || "Could not load dashboard.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const stats = data?.stats || data || {};
  const recent = getList(data?.recentOrders || data?.orders || data?.recentPurchases, "orders");
  const downloads = getList(data?.recentDownloads || data?.downloads, "recentDownloads");

  return (
    <DashboardShell title="Overview" description="Track your purchases, downloads, and reviews.">
      {loading ? (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 w-full" />)}</div>
          <div className="surface-card"><TableSkeleton rows={4} cols={5} /></div>
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard label="Purchases" value={stats.purchases ?? stats.totalOrders ?? 0} icon={ShoppingBag} />
            <StatCard label="Total spent" value={formatCents(stats.amountSpent ?? stats.totalSpent ?? stats.spent ?? 0)} icon={DollarSign} />
            <StatCard label="Downloadables" value={stats.downloadables ?? stats.downloadableCount ?? 0} icon={Download} />
            <StatCard label="Reviews" value={stats.reviews ?? stats.reviewCount ?? 0} icon={Star} />
          </div>

          <DashboardPanel
            title="Recent purchases"
            description="Your latest orders and payment status."
            actions={<Link href="/dashboard/buyer/purchases" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)] hover:text-[var(--primary-dark)]">View all <ArrowRight size={14} /></Link>}
          >
            {recent.length === 0 ? (
              <EmptyState title="No purchases yet" description="When you buy a product, your orders will appear here." action={<Link href="/products" className={buttonVariants()}>Explore products</Link>} className="border-0 rounded-none" />
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Order</th>
                      <th>Date</th>
                      <th>Total</th>
                      <th>Payment</th>
                      <th>Status</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {recent.map((o) => {
                      const id = o._id || o.id;
                      return (
                        <tr key={id}>
                          <td className="font-medium text-[var(--ink)]">#{String(id).slice(-8).toUpperCase()}</td>
                          <td className="text-[var(--muted)]">{formatDate(o.createdAt || o.date)}</td>
                          <td className="font-medium">{formatCents(o.total ?? o.amount ?? 0)}</td>
                          <td><StatusBadge status={o.paymentStatus || "pending"} /></td>
                          <td><StatusBadge status={o.orderStatus || o.status || "pending"} /></td>
                          <td><Link href={`/dashboard/buyer/purchases/${id}`} className="text-sm font-medium text-[var(--primary)] hover:underline">Details</Link></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </DashboardPanel>

          <DashboardPanel
            title="Recent downloads"
            description="Products you have downloaded."
            actions={<Link href="/dashboard/buyer/purchases" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)] hover:text-[var(--primary-dark)]">View all <ArrowRight size={14} /></Link>}
          >
            {downloads.length === 0 ? (
              <EmptyState title="No downloads yet" description="Downloaded products will appear here." className="border-0 rounded-none" />
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Last downloaded</th>
                      <th>Order</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {downloads.map((d) => {
                      const orderId = d.orderId || d._id;
                      return (
                        <tr key={`${d.productId || d._id}-${d.lastDownloadedAt}`}>
                          <td className="font-medium text-[var(--ink)]">
                            <div className="flex items-center gap-3">
                              {d.thumbnail ? <img src={d.thumbnail} alt="" className="h-10 w-10 rounded-lg object-cover" /> : null}
                              <span className="line-clamp-1">{d.name || "Product"}</span>
                            </div>
                          </td>
                          <td className="text-[var(--muted)]">{formatDate(d.lastDownloadedAt)}</td>
                          <td className="text-[var(--muted)]">{orderId ? `#${String(orderId).slice(-8).toUpperCase()}` : "—"}</td>
                          <td className="text-right">
                            <Link href={`/dashboard/buyer/purchases/${orderId}`} className="text-sm font-medium text-[var(--primary)] hover:underline">Open</Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </DashboardPanel>
        </div>
      )}
    </DashboardShell>
  );
}
