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
import { Modal } from "@/components/ui/modal";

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
  const [detail, setDetail] = useState(null);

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
                <option value="completed">Completed</option>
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
                      <td className="font-medium text-[var(--ink)]">
                      <div>#{String(id).slice(-8).toUpperCase()}</div>
                      <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => setDetail(o)}>Details</Button>
                    </td>
                    <td className="text-[var(--muted)]">{buyer}</td>
                    <td className="text-[var(--muted)]">{formatDate(o.createdAt || o.date)}</td>
                    <td className="font-medium">{formatCents(o.total ?? o.amount ?? 0)}</td>
                    <td><StatusBadge status={o.payment?.status || o.paymentStatus || "pending"} /></td>
                      <td><StatusBadge status={o.orderStatus || o.status || "pending"} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </DashboardPanel>

      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title={`Order ${detail ? `#${String(detail._id || detail.id).slice(-8).toUpperCase()}` : ""}`}
        description="Order contents and payment information."
      >
        {detail ? (
          <div className="space-y-4 text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">Buyer</p>
                <p className="font-medium">{detail.buyer?.name || detail.user?.name || "—"}</p>
                <p className="text-[var(--muted)]">{detail.buyer?.email || detail.user?.email || detail.buyerEmail || "—"}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">Dates</p>
                <p>Placed: {formatDate(detail.createdAt || detail.date)}</p>
                <p>Paid: {formatDate(detail.paidAt || detail.payment?.paidAt)}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">Amounts</p>
                <p>Subtotal: {formatCents(detail.subtotal ?? detail.total ?? 0)}</p>
                <p>Discount: {formatCents(detail.discount || 0)}</p>
                <p>Total: {formatCents(detail.total ?? detail.amount ?? 0)}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">Payment</p>
                <p>Status: <StatusBadge status={detail.payment?.status || detail.paymentStatus || "pending"} /></p>
                <p>Provider: {detail.payment?.provider || "—"}</p>
                <p>Transaction: {detail.payment?.transactionId || detail.transactionId || "—"}</p>
                <p>Session: {detail.payment?.sessionId || detail.sessionId || "—"}</p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-[var(--radius-control)] border border-[var(--border)]">
              <table className="data-table w-full min-w-[720px]">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Seller</th>
                    <th className="text-right">Qty</th>
                    <th className="text-right">Unit</th>
                    <th className="text-right">Paid</th>
                    <th className="text-right">Commission</th>
                    <th className="text-right">Seller net</th>
                  </tr>
                </thead>
                <tbody>
                  {(detail.items || []).map((item, index) => (
                    <tr key={`${item.productId || item._id || index}`}>
                      <td>
                        <div className="font-medium">{item.name}</div>
                        {item.thumbnail ? <img src={item.thumbnail} alt="" className="mt-1 h-10 w-10 rounded-lg object-cover" /> : null}
                      </td>
                      <td>{item.sellerName || (typeof item.sellerId === "string" ? item.sellerId.slice(-6) : item.sellerId || "—")}</td>
                      <td className="text-right">{item.quantity ?? 1}</td>
                      <td className="text-right">{formatCents(item.unitPrice)}</td>
                      <td className="text-right font-medium">{formatCents(item.paidPrice)}</td>
                      <td className="text-right">{formatCents(item.commission || 0)}</td>
                      <td className="text-right">{formatCents(item.sellerNet ?? 0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-xs text-[var(--muted)]">
              {detail.payment?.lastError ? `Last error: ${detail.payment.lastError}` : "No manual payment status changes are allowed."}
            </p>
          </div>
        ) : null}
      </Modal>
    </DashboardShell>
  );
}
