"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Package, DollarSign, ShoppingBag, Star, ArrowRight, Clock, CheckCircle, XCircle } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { RoleGuard } from "@/components/shared/role-guard";
import { StatCard } from "@/components/dashboard/stat-card";
import { ChartCard } from "@/components/dashboard/chart-card";
import { DashboardPanel } from "@/components/dashboard/panel";
import { api } from "@/lib/api";
import { formatCents, formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { Skeleton, TableSkeleton } from "@/components/ui/skeleton";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from "recharts";

function getList(data, keys = []) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  for (const k of keys) if (Array.isArray(data[k])) return data[k];
  if (Array.isArray(data.items)) return data.items;
  return [];
}

export default function SellerOverviewPage() {
  return (
    <RoleGuard allow={["seller"]}>
      <SellerOverview />
    </RoleGuard>
  );
}

function SellerOverview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/seller/overview", { auth: true });
      setData(res?.data ?? res ?? {});
    } catch (e) {
      setError(e.message || "Could not load seller overview.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const stats = data?.stats || data || {};
  const productStats = (stats.products && typeof stats.products === "object" && !Array.isArray(stats.products))
    ? stats.products
    : (data?.productCounts || {});
  const counts = {
    pending: productStats.pending ?? stats.pendingProducts ?? 0,
    approved: productStats.approved ?? stats.approvedProducts ?? 0,
    rejected: productStats.rejected ?? stats.rejectedProducts ?? 0,
    total: productStats.total ?? stats.totalProducts ?? 0,
  };
  const monthLabel = (m) => {
    if (m?.label) return m.label;
    if (m?.month && m?.year) return new Date(m.year, m.month - 1, 1).toLocaleString("en-US", { month: "short" });
    return m?.name || "";
  };
  const monthly = getList(data?.monthly || data?.monthlySales || data?.salesByMonth || data?.monthlyRevenue, ["monthly", "monthlySales", "salesByMonth", "monthlyRevenue"])
    .map((m) => ({ ...m, label: monthLabel(m), value: m.net ?? m.revenue ?? m.total ?? m.value ?? 0 }));
  const bestSellers = getList(data?.bestSellers || data?.topProducts, ["bestSellers", "topProducts"]).slice(0, 5);
  const recentSales = getList(data?.recentSales, ["recentSales"]).slice(0, 5);

  return (
    <DashboardShell
      title="Seller overview"
      description="Track your products, sales, and earnings."
      actions={<Link href="/dashboard/seller/products/add"><Button size="sm">Add product</Button></Link>}
    >
      {loading ? (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 w-full surface-card" />)}
          </div>
          <Skeleton className="h-24 surface-card" />
          <div className="grid lg:grid-cols-2 gap-4">
            <Skeleton className="h-[340px] surface-card" />
            <Skeleton className="h-[340px] surface-card" />
          </div>
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard label="Products" value={counts.total ?? 0} icon={Package} />
            <StatCard label="Total sales" value={stats.sales ?? stats.totalSales ?? 0} icon={ShoppingBag} />
            <StatCard label="Earnings" value={formatCents(stats.net ?? stats.totalEarnings ?? stats.earnings ?? 0)} icon={DollarSign} />
            <StatCard label="Average rating" value={stats.averageRating ? Number(stats.averageRating).toFixed(1) : "—"} icon={Star} />
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div className="surface-card border border-[var(--border)] bg-white p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-[var(--radius-control)] bg-[var(--accent-soft)] text-[var(--ink)] flex items-center justify-center"><Clock size={18} /></div>
              <div><p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">Pending</p><p className="text-xl font-semibold text-[var(--ink)]">{counts.pending ?? 0}</p></div>
            </div>
            <div className="surface-card border border-[var(--border)] bg-white p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-[var(--radius-control)] bg-[var(--success-soft)] text-[var(--success)] flex items-center justify-center"><CheckCircle size={18} /></div>
              <div><p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">Approved</p><p className="text-xl font-semibold text-[var(--ink)]">{counts.approved ?? 0}</p></div>
            </div>
            <div className="surface-card border border-[var(--border)] bg-white p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-[var(--radius-control)] bg-[var(--danger-soft)] text-[var(--danger)] flex items-center justify-center"><XCircle size={18} /></div>
              <div><p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">Rejected</p><p className="text-xl font-semibold text-[var(--ink)]">{counts.rejected ?? 0}</p></div>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-4">
            <ChartCard title="Monthly sales" description="Your sales performance over time.">
              {monthly.length === 0 ? <EmptyState title="No sales data yet" description="Sales trends will appear after your first sale." className="border-0 py-8" /> : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthly} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid stroke="var(--border-soft)" strokeDasharray="4 4" />
                    <XAxis dataKey="label" tick={{ fontSize: 12, fill: "var(--muted)" }} />
                    <YAxis tick={{ fontSize: 12, fill: "var(--muted)" }} tickFormatter={(v) => `$${Math.round(Number(v) / 100)}`} />
                    <Tooltip formatter={(v) => formatCents(v)} />
                    <Line type="monotone" dataKey="value" stroke="var(--primary)" strokeWidth={2.5} dot={{ fill: "#3447D4", r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </ChartCard>

            <ChartCard title="Best sellers" description="Top products by sales.">
              {bestSellers.length === 0 ? <EmptyState title="No best sellers yet" description="Your top products will appear here." className="border-0 py-8" /> : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={bestSellers.map((p) => ({ ...p, label: p.name || p.title || "Untitled", sales: p.totalSales ?? p.sales ?? p.count ?? 0 }))} layout="vertical" margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
                    <CartesianGrid stroke="var(--border-soft)" strokeDasharray="4 4" />
                    <XAxis type="number" tick={{ fontSize: 12, fill: "var(--muted)" }} allowDecimals={false} />
                    <YAxis type="category" dataKey="label" tick={{ fontSize: 11, fill: "var(--muted)" }} width={100} />
                    <Tooltip />
                    <Bar dataKey="sales" fill="var(--primary)" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </ChartCard>
          </div>

          <DashboardPanel
            title="Recent sales"
            description="Latest purchases of your products."
            actions={<Link href="/dashboard/seller/sales" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)] hover:text-[var(--primary-dark)]">View all <ArrowRight size={14} /></Link>}
          >
            {recentSales.length === 0 ? (
              <EmptyState title="No sales yet" description="When buyers purchase your products, sales will show here." className="border-0 rounded-none" />
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Product</th>
                      <th>Gross</th>
                      <th>Net</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentSales.map((s, i) => {
                      const id = s._id || s.id || i;
                      return (
                        <tr key={id}>
                          <td className="text-[var(--muted)]">{formatDate(s.createdAt || s.date)}</td>
                          <td className="font-medium text-[var(--ink)]">{s.product?.name || s.productName || "—"}</td>
                          <td>{formatCents(s.gross ?? s.amount ?? s.total ?? 0)}</td>
                          <td className="font-medium">{formatCents(s.net ?? s.netAmount ?? 0)}</td>
                          <td><StatusBadge status={s.status || s.paymentStatus || "paid"} /></td>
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
