"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { DashboardPanel } from "@/components/dashboard/panel";
import { RoleGuard } from "@/components/shared/role-guard";
import { api } from "@/lib/api";
import { formatCents, formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { TableSkeleton } from "@/components/ui/skeleton";
import { Button, buttonVariants } from "@/components/ui/button";

function getList(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.items)) return data.items;
  if (Array.isArray(data.orders)) return data.orders;
  if (Array.isArray(data.purchases)) return data.purchases;
  return [];
}

export default function BuyerPurchasesPage() {
  return (
    <RoleGuard allow={["buyer"]}>
      <BuyerPurchases />
    </RoleGuard>
  );
}

function BuyerPurchases() {
  const [orders, setOrders] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async (p = page) => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get(`/buyer/orders?page=${p}&limit=10`, { auth: true });
      setOrders(getList(res?.data ?? res));
      setMeta(res?.meta || res?.data?.meta || null);
    } catch (e) {
      setError(e.message || "Could not load purchases.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(page); /* eslint-disable-next-line */ }, [page]);

  const totalPages = meta?.totalPages || meta?.pages || 1;

  return (
    <DashboardShell title="My purchases" description="Your order history and download access.">
      <DashboardPanel
        title="Orders"
        footer={!loading && !error && totalPages > 1 ? (
          <>
            <p className="text-sm text-[var(--muted)]">Page {page} of {totalPages}</p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
              <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
            </div>
          </>
        ) : null}
      >
        {loading ? <TableSkeleton rows={6} cols={6} /> : error ? <div className="p-5"><ErrorState message={error} onRetry={() => load(page)} /></div> : orders.length === 0 ? (
          <EmptyState title="No purchases yet" description="Products you buy will show up here with download access." action={<Link href="/products" className={buttonVariants()}>Browse products</Link>} className="border-0 rounded-none" />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Date</th>
                  <th>Products</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Order status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const id = order._id || order.id;
                  const items = order.items || order.products || [];
                  const names = Array.isArray(items) ? items.map((it) => it.name || it.product?.name || it.title).filter(Boolean) : [];
                  return (
                    <tr key={id}>
                      <td className="font-medium">
                        <Link href={`/dashboard/buyer/purchases/${id}`} className="text-[var(--primary)] hover:underline">
                          #{String(id).slice(-8).toUpperCase()}
                        </Link>
                      </td>
                      <td className="text-[var(--muted)]">{formatDate(order.createdAt || order.date)}</td>
                      <td className="max-w-[260px]">
                        <span className="line-clamp-2">{names.length ? names.join(", ") : `${items.length || 1} item(s)`}</span>
                      </td>
                      <td className="font-medium">{formatCents(order.total ?? order.amount ?? 0)}</td>
                      <td><StatusBadge status={order.paymentStatus || order.payment?.status || "pending"} /></td>
                      <td><StatusBadge status={order.orderStatus || order.status || "pending"} /></td>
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
