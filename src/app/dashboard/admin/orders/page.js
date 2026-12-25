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
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

function getList(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.items)) return data.items;
  if (Array.isArray(data.orders)) return data.orders;
  return [];
}

export default function AdminOrdersPage() {
  return (
    <RoleGuard allow={["admin"]}>
      <AdminOrders />
    </RoleGuard>
  );
}

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("search", q.trim());
      if (status) params.set("status", status);
      const res = await api.get(`/admin/orders${params.toString() ? `?${params.toString()}` : ""}`, { auth: true });
      setOrders(getList(res?.data ?? res));
    } catch (e) {
      setError(e.message || "Could not load orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  return (
    <DashboardShell title="Orders" description="View and filter marketplace orders.">
      <DashboardPanel
        title="Orders"
        description="Search by order ID or buyer email."
        actions={<>
                <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Order ID or email..." className="w-full sm:w-[240px]" />
              <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full sm:w-[160px]">
                <option value="">All statuses</option>
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="completed">Completed</option>
                <option value="failed">Failed</option>
                <option value="cancelled">Cancelled</option>
              </Select>
              <Button variant="outline" onClick={load}>Filter</Button>
              </>}
      >
        {loading ? <TableSkeleton rows={6} cols={6} /> : error ? <div className="p-5"><ErrorState message={error} onRetry={load} /></div> : orders.length === 0 ? (
          <EmptyState title="No orders found" description="Orders will appear here." className="border-0 rounded-none" />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Buyer</th>
                  <th>Date</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => {
                  const id = o._id || o.id;
                  const buyer = o.buyer?.email || o.user?.email || o.buyerEmail || "—";
                  return (
                    <tr key={id}>
                      <td className="font-medium text-[var(--ink)]">#{String(id).slice(-8).toUpperCase()}</td>
                      <td className="text-[var(--muted)]">{buyer}</td>
                      <td className="text-[var(--muted)]">{formatDate(o.createdAt || o.date)}</td>
                      <td className="font-medium">{formatCents(o.total ?? o.amount ?? 0)}</td>
                      <td><StatusBadge status={o.paymentStatus || "pending"} /></td>
                      <td><StatusBadge status={o.orderStatus || o.status || "pending"} /></td>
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
