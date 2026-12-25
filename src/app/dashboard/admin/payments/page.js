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
  if (Array.isArray(data.payments)) return data.payments;
  return [];
}

export default function AdminPaymentsPage() {
  return (
    <RoleGuard allow={["admin"]}>
      <AdminPayments />
    </RoleGuard>
  );
}

function AdminPayments() {
  const [payments, setPayments] = useState([]);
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
      const res = await api.get(`/admin/payments${params.toString() ? `?${params.toString()}` : ""}`, { auth: true });
      setPayments(getList(res?.data ?? res));
    } catch (e) {
      setError(e.message || "Could not load payments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  return (
    <DashboardShell title="Payments" description="Review payment records and transaction status.">
      <DashboardPanel
        title="Payments"
        description="Search by transaction ID. Payment status is validated by the backend."
        actions={<>
                <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Transaction ID..." className="w-full sm:w-[240px]" />
              <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full sm:w-[160px]">
                <option value="">All statuses</option>
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="failed">Failed</option>
                <option value="cancelled">Cancelled</option>
                <option value="expired">Expired</option>
              </Select>
              <Button variant="outline" onClick={load}>Filter</Button>
              </>}
      >

        {loading ? <TableSkeleton rows={6} cols={6} /> : error ? <div className="p-5"><ErrorState message={error} onRetry={load} /></div> : payments.length === 0 ? (
          <EmptyState title="No payments found" description="Payment records will appear here." className="border-0 rounded-none" />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Transaction</th>
                  <th>Order</th>
                  <th>Buyer</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => {
                  const id = p._id || p.id;
                  const tx = p.payment?.transactionId || p.payment?.sessionId || p.transactionId || p.id || id;
                  const orderId = p.orderId || p.order?._id || p.order;
                  const buyer = p.buyerEmail || p.buyer?.email || p.user?.email || p.email || "—";
                  return (
                    <tr key={id}>
                      <td className="font-medium text-[var(--ink)]">
                        <div className="min-w-[180px]">
                          <p className="line-clamp-1" title={String(tx)}>{String(tx)}</p>
                          {p.payment?.provider && <p className="text-xs text-[var(--muted)] mt-0.5 capitalize">{p.payment.provider}</p>}
                        </div>
                        <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => setDetail(p)}>Details</Button>
                      </td>
                      <td className="text-[var(--muted)]">{orderId ? `#${String(orderId).slice(-8).toUpperCase()}` : "—"}</td>
                      <td className="text-[var(--muted)]">{buyer}</td>
                      <td className="font-medium">{formatCents(p.total ?? p.amount ?? 0)}</td>
                      <td><StatusBadge status={p.payment?.status || p.orderStatus || "pending"} /></td>
                      <td className="text-[var(--muted)]">{formatDate(p.createdAt || p.paidAt || p.date)}</td>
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
        title={`Payment ${detail ? (detail.payment?.transactionId || detail.payment?.sessionId || "record") : ""}`}
        description="Validation details for this payment."
      >
        {detail ? (
          <div className="space-y-4 text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">Buyer</p>
                <p className="font-medium">{detail.buyerEmail || "—"}</p>
                <p className="text-xs text-[var(--muted)]">User: {String(detail.buyerId || "—").slice(-8).toUpperCase()}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">Order</p>
                <p>ID: {detail.orderId ? `#${String(detail.orderId).slice(-8).toUpperCase()}` : "—"}</p>
                <p>Order status: <StatusBadge status={detail.orderStatus || "pending"} /></p>
                <p>Items: {detail.itemsCount ?? "—"}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">Amount</p>
                <p>Total: {formatCents(detail.total ?? detail.amount ?? 0)} {detail.currency || "USD"}</p>
                <p>Payment status: <StatusBadge status={detail.payment?.status || detail.orderStatus || "pending"} /></p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">Payment metadata</p>
                <p>Provider: {detail.payment?.provider || "—"}</p>
                <p>Transaction: {detail.payment?.transactionId || "—"}</p>
                <p>Session: {detail.payment?.sessionId || "—"}</p>
                <p>Created: {formatDate(detail.createdAt || detail.date)}</p>
                <p>Paid: {formatDate(detail.paidAt || detail.payment?.paidAt)}</p>
              </div>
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
