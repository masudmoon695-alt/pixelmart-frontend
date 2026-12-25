"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Users, Store, Package, ShoppingBag, DollarSign, ArrowRight } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { RoleGuard } from "@/components/shared/role-guard";
import { StatCard } from "@/components/dashboard/stat-card";
import { ChartCard } from "@/components/dashboard/chart-card";
import { DashboardPanel } from "@/components/dashboard/panel";
import { api } from "@/lib/api";
import { formatCents, formatDate } from "@/lib/format";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/ui/badge";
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

function monthLabel(m) {
  if (m?.label) return m.label;
  if (m?.month && m?.year) return new Date(m.year, m.month - 1, 1).toLocaleString("en-US", { month: "short" });
  return m?.name || "";
}

export default function AdminOverviewPage() {
  return (
    <RoleGuard allow={["admin"]}>
      <AdminOverview />
    </RoleGuard>
  );
}

function AdminOverview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/admin/overview", { auth: true });
      setData(res?.data ?? res ?? {});
    } catch (e) {
      setError(e.message || "Could not load admin overview.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const stats = data?.stats || data || {};
  const revenueSeries = getList(data?.revenueByMonth || data?.monthlyRevenue || data?.revenueSeries, ["revenueByMonth", "monthlyRevenue", "revenueSeries"])
    .map((m) => ({ label: monthLabel(m), revenue: m.revenue ?? m.total ?? m.value ?? 0, orders: m.orders ?? 0 }));
  const registrationSeries = getList(data?.registrationsByMonth || data?.monthlyRegistrations || data?.registrationSeries, ["registrationsByMonth", "monthlyRegistrations", "registrationSeries"])
    .map((m) => ({ label: monthLabel(m), users: m.users ?? m.count ?? m.value ?? 0 }));
  const categorySeries = getList(data?.categoryDistribution || data?.categories || data?.categorySeries, ["categoryDistribution", "categories", "categorySeries"])
    .map((c) => ({ label: c.categoryName || c.category || c.name || c.label || "Unknown", count: c.count ?? c.products ?? c.value ?? 0, sales: c.sales ?? 0 }));
  const recentOrders = getList(data?.recentOrders || data?.orders, ["recentOrders", "orders"]).slice(0, 5);

  return (
    <DashboardShell title="Admin overview" description="Monitor marketplace health, users, and sales.">
      {loading ? (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-28 w-full " />)}</div>
          <div className="grid lg:grid-cols-2 gap-4"><Skeleton className="h-[340px] " /><Skeleton className="h-[340px] " /></div>
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard label="Users" value={stats.users?.total ?? stats.totalUsers ?? 0} icon={Users} />
            <StatCard label="Buyers" value={stats.users?.buyer ?? stats.totalBuyers ?? 0} icon={Users} />
            <StatCard label="Sellers" value={stats.users?.seller ?? stats.totalSellers ?? 0} icon={Store} />
            <StatCard label="Pending applications" value={stats.pendingApplications ?? stats.pendingSellers ?? 0} icon={Store} />
            <StatCard label="Products" value={stats.products?.total ?? stats.totalProducts ?? 0} icon={Package} />
            <StatCard label="Orders" value={stats.orders?.total ?? stats.totalOrders ?? 0} icon={ShoppingBag} />
            <StatCard label="Paid orders" value={stats.orders?.paid ?? stats.totalPaidOrders ?? 0} icon={ShoppingBag} />
            <StatCard label="Revenue" value={formatCents(stats.grossRevenue ?? stats.revenue ?? stats.totalRevenue ?? 0)} icon={DollarSign} />
          </div>

          <div className="grid lg:grid-cols-2 gap-4">
            <ChartCard title="Monthly revenue" description="Revenue trend from completed payments.">
              {revenueSeries.length === 0 ? <EmptyState title="No revenue data" description="Revenue chart data will appear when orders are paid." className="border-0 py-8" /> : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={revenueSeries} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid stroke="var(--border-soft)" strokeDasharray="4 4" />
                    <XAxis dataKey={revenueSeries[0]?.month ? "month" : revenueSeries[0]?.label ? "label" : "name"} tick={{ fontSize: 12, fill: "var(--muted)" }} />
                    <YAxis tick={{ fontSize: 12, fill: "var(--muted)" }} tickFormatter={(v) => `$${Math.round(Number(v) / 100)}`} />
                    <Tooltip formatter={(v) => formatCents(v)} />
                    <Line type="monotone" dataKey={revenueSeries[0]?.revenue !== undefined ? "revenue" : revenueSeries[0]?.total !== undefined ? "total" : "value"} stroke="var(--primary)" strokeWidth={2.5} dot={{ fill: "#3447D4", r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </ChartCard>

            <ChartCard title="User registrations" description="New users over time.">
              {registrationSeries.length === 0 ? <EmptyState title="No registration data" description="Registration trends will appear here." className="border-0 py-8" /> : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={registrationSeries} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid stroke="var(--border-soft)" strokeDasharray="4 4" />
                    <XAxis dataKey={registrationSeries[0]?.month ? "month" : registrationSeries[0]?.label ? "label" : "name"} tick={{ fontSize: 12, fill: "var(--muted)" }} />
                    <YAxis tick={{ fontSize: 12, fill: "var(--muted)" }} allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey={registrationSeries[0]?.count !== undefined ? "count" : registrationSeries[0]?.users !== undefined ? "users" : "value"} fill="var(--primary)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </ChartCard>
          </div>

          <div className="grid lg:grid-cols-2 gap-4">
            <ChartCard title="Category distribution" description="Products by category.">
              {categorySeries.length === 0 ? <EmptyState title="No category data" description="Category distribution will appear when products exist." className="border-0 py-8" /> : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categorySeries} layout="vertical" margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
                    <CartesianGrid stroke="var(--border-soft)" strokeDasharray="4 4" />
                    <XAxis type="number" tick={{ fontSize: 12, fill: "var(--muted)" }} allowDecimals={false} />
                    <YAxis type="category" dataKey={categorySeries[0]?.category ? "category" : categorySeries[0]?.name ? "name" : "label"} tick={{ fontSize: 12, fill: "var(--muted)" }} width={90} />
                    <Tooltip />
                    <Bar dataKey={categorySeries[0]?.count !== undefined ? "count" : categorySeries[0]?.products !== undefined ? "products" : "value"} fill="var(--accent)" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </ChartCard>

            <DashboardPanel
              title="Recent orders"
              description="Latest marketplace orders."
              actions={<Link href="/dashboard/admin/orders" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)] hover:text-[var(--primary-dark)]">View all <ArrowRight size={14} /></Link>}
            >
              {recentOrders.length === 0 ? (
                <EmptyState title="No orders yet" description="Orders will appear here after purchases." className="border-0 rounded-none py-10" />
              ) : (
                <div className="divide-y divide-[var(--border)]">
                  {recentOrders.map((o) => {
                    const id = o._id || o.id;
                    return (
                      <div key={id} className="px-5 py-3 flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[var(--ink)]">#{String(id).slice(-8).toUpperCase()}</p>
                          <p className="text-xs text-[var(--muted)]">{o.buyerEmail || o.buyerName || formatDate(o.createdAt || o.date)}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-medium text-[var(--ink)]">{formatCents(o.total ?? o.amount ?? 0)}</span>
                          <StatusBadge status={o.payment?.status || o.orderStatus || o.paymentStatus || "pending"} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </DashboardPanel>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
