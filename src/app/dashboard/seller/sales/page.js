"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { DashboardPanel } from "@/components/dashboard/panel";
import { RoleGuard } from "@/components/shared/role-guard";
import { api } from "@/lib/api";
import { formatCents, formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { TableSkeleton } from "@/components/ui/skeleton";

function getList(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.items)) return data.items;
  if (Array.isArray(data.sales)) return data.sales;
  if (Array.isArray(data.orders)) return data.orders;
  return [];
}

export default function SellerSalesPage() {
  return (
    <RoleGuard allow={["seller"]}>
      <SellerSales />
    </RoleGuard>
  );
}

function SellerSales() {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/seller/sales", { auth: true });
      setSales(getList(res?.data ?? res));
    } catch (e) {
      setError(e.message || "Could not load sales.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <DashboardShell title="Sales" description="Orders and revenue from your products.">
      <DashboardPanel
        title="Sales history"
      >
        {loading ? <TableSkeleton rows={6} cols={7} /> : error ? <div className="p-5"><ErrorState message={error} onRetry={load} /></div> : sales.length === 0 ? (
          <EmptyState title="No sales yet" description="When buyers purchase your products, sales will appear here." className="border-0 rounded-none" />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Product</th>
                  <th>Date</th>
                  <th>Qty</th>
                  <th>Gross</th>
                  <th>Commission</th>
                  <th>Net</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
{sales.map((s, i) => {
                  const id = s.orderId || s._id || s.id || i;
                  const product = s.product?.name || s.productName || (s.items?.[0]?.name) || "Product";
                  const qty = s.quantity ?? s.qty ?? 1;
                  const gross = s.gross ?? s.paidPrice ?? s.total ?? s.amount ?? 0;
                  const commission = s.commission ?? s.platformFee ?? 0;
                  const net = s.sellerNet ?? s.net ?? s.sellerEarning ?? (Number(gross) - Number(commission));
                  return (
                    <tr key={id}>
                      <td className="font-medium text-[var(--ink)]">#{String(id).slice(-8).toUpperCase()}</td>
                      <td className="max-w-[220px]"><span className="line-clamp-1">{product}</span></td>
                      <td className="text-[var(--muted)]">{formatDate(s.paidAt || s.createdAt || s.date)}</td>
                      <td>{qty}</td>
                      <td>{formatCents(gross)}</td>
                      <td className="text-[var(--muted)]">{formatCents(commission)}</td>
                      <td className="font-medium">{formatCents(net)}</td>
                      <td><StatusBadge status={s.status || s.paymentStatus || s.orderStatus || "paid"} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </DashboardPanel>
    </DashboardShell>
  );
}
