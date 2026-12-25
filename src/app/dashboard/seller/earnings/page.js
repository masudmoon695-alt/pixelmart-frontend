"use client";

import { useEffect, useMemo, useState } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { DashboardPanel } from "@/components/dashboard/panel";
import { RoleGuard } from "@/components/shared/role-guard";
import { api } from "@/lib/api";
import { formatCents, formatDate } from "@/lib/format";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { TableSkeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/dashboard/stat-card";
import { DollarSign, TrendingUp, Wallet, Percent } from "lucide-react";
import { StatusBadge } from "@/components/ui/badge";

function getList(data, keys = []) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  for (const k of keys) if (Array.isArray(data[k])) return data[k];
  if (Array.isArray(data.items)) return data.items;
  return [];
}

export default function SellerEarningsPage() {
  return (
    <RoleGuard allow={["seller"]}>
      <SellerEarnings />
    </RoleGuard>
  );
}

function SellerEarnings() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/seller/earnings", { auth: true });
      setData(res?.data ?? res ?? {});
    } catch (e) {
      setError(e.message || "Could not load earnings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const stats = data?.stats || data?.summary || data || {};
  const rows = getList(data?.earnings || data?.sales || data?.transactions, ["earnings", "sales", "transactions"]);

  const totals = useMemo(() => ({
    gross: stats.gross ?? stats.totalGross ?? rows.reduce((s, r) => s + Number(r.gross ?? r.amount ?? r.total ?? 0), 0),
    commission: stats.commission ?? stats.totalCommission ?? rows.reduce((s, r) => s + Number(r.commission ?? r.platformFee ?? 0), 0),
    net: stats.net ?? stats.totalNet ?? stats.earnings ?? rows.reduce((s, r) => s + Number(r.net ?? r.netAmount ?? 0), 0),
    count: stats.salesCount ?? stats.totalSales ?? rows.length,
  }), [stats, rows]);

  return (
    <DashboardShell title="Earnings" description="Track your gross sales, platform commission, and net earnings.">
      {loading ? (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 w-full" />)}</div>
          <TableSkeleton rows={5} cols={6} />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard label="Gross sales" value={formatCents(totals.gross)} icon={DollarSign} />
            <StatCard label="Commission" value={formatCents(totals.commission)} icon={Percent} />
            <StatCard label="Net earnings" value={formatCents(totals.net)} icon={Wallet} />
            <StatCard label="Sales" value={totals.count} icon={TrendingUp} />
          </div>

          <DashboardPanel
            title="Earnings breakdown"
            description="Per-sale amounts based on backend records."
          >
            {rows.length === 0 ? (
              <EmptyState title="No earnings yet" description="When customers purchase your products, earnings will appear here." className="border-0 rounded-none" />
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Order</th>
                      <th>Product</th>
                      <th>Gross</th>
                      <th>Commission</th>
                      <th>Net</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r, i) => {
                      const id = r._id || r.id || i;
                      const orderId = r.order?._id || r.orderId || r.order;
                      return (
                        <tr key={id}>
                          <td className="text-[var(--muted)]">{formatDate(r.paidAt || r.createdAt || r.date)}</td>
                          <td className="font-medium text-[var(--ink)]">{orderId ? `#${String(orderId).slice(-8).toUpperCase()}` : "—"}</td>
                          <td className="text-[var(--muted)]">{r.product?.name || r.productName || "—"}</td>
                          <td>{formatCents(r.gross ?? r.amount ?? r.total ?? 0)}</td>
                          <td>{formatCents(r.commission ?? r.platformFee ?? 0)}</td>
                          <td className="font-medium text-[var(--ink)]">{formatCents(r.net ?? r.netAmount ?? 0)}</td>
                          <td><StatusBadge status={r.status || r.orderStatus || r.paymentStatus || "paid"} /></td>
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
