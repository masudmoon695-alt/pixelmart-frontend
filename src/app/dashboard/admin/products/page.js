"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { DashboardPanel } from "@/components/dashboard/panel";
import { RoleGuard } from "@/components/shared/role-guard";
import { api } from "@/lib/api";
import { formatCents, formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { TableSkeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Textarea } from "@/components/ui/textarea";

function getList(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.items)) return data.items;
  if (Array.isArray(data.products)) return data.products;
  return [];
}

export default function AdminProductsPage() {
  return (
    <RoleGuard allow={["admin"]}>
      <AdminProducts />
    </RoleGuard>
  );
}

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [confirm, setConfirm] = useState(null);
  const [reason, setReason] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/admin/products", { auth: true });
      setProducts(getList(res?.data ?? res));
    } catch (e) {
      setError(e.message || "Could not load products.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const doAction = async () => {
    if (!confirm) return;
    const { type, product } = confirm;
    const id = product._id || product.id;
    if (type === "reject" && !reason.trim()) return toast.error("Rejection reason is required.");
    setBusyId(id);
    try {
      if (type === "approve") await api.patch(`/admin/products/${id}/status`, { status: "approved" }, { auth: true });
      if (type === "reject") await api.patch(`/admin/products/${id}/status`, { status: "rejected", rejectionReason: reason.trim() }, { auth: true });
      if (type === "archive") await api.patch(`/admin/products/${id}/status`, { status: "archived" }, { auth: true });
      if (type === "delete") await api.del(`/admin/products/${id}`, { auth: true });
      toast.success(`Product ${type}d.`);
      setConfirm(null);
      setReason("");
      await load();
    } catch (e) {
      toast.error(e.message || "Action failed.");
    } finally {
      setBusyId("");
    }
  };

  return (
    <DashboardShell title="Products" description="Review and manage marketplace products.">
      <DashboardPanel
        title="All products"
      >
        {loading ? <TableSkeleton rows={6} cols={6} /> : error ? <div className="p-5"><ErrorState message={error} onRetry={load} /></div> : products.length === 0 ? (
          <EmptyState title="No products found" description="Submitted products will appear here." className="border-0 rounded-none" />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Seller</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const id = p._id || p.id;
                  const seller = p.seller?.name || p.sellerName || "—";
                  const status = p.status || "pending";
                  return (
                    <tr key={id}>
                      <td>
                        <div className="min-w-[220px]">
                          <p className="font-medium text-[var(--ink)] line-clamp-1">{p.name || p.title}</p>
                          <p className="text-xs text-[var(--muted)] mt-0.5">{p.category?.name || p.categoryName || ""}</p>
                          {p.rejectionReason && <p className="text-xs text-[var(--danger)] mt-1 line-clamp-2">Reason: {p.rejectionReason}</p>}
                        </div>
                      </td>
                      <td className="text-[var(--muted)]">{seller}</td>
                      <td className="font-medium">{formatCents(p.discountPrice ?? p.price ?? 0)}</td>
                      <td><StatusBadge status={status} /></td>
                      <td className="text-[var(--muted)]">{formatDate(p.createdAt)}</td>
                      <td>
                        <div className="flex items-center gap-2 flex-wrap">
                          <Link href={`/products/${p.slug || id}`} className="inline-flex"><Button size="sm" variant="outline">View</Button></Link>
                          {status === "pending" && (
                            <>
                              <Button size="sm" onClick={() => setConfirm({ type: "approve", product: p })} disabled={busyId === id}>Approve</Button>
                              <Button size="sm" variant="outline" className="text-[var(--danger)] border-[var(--danger-soft)] hover:bg-[var(--danger-soft)]" onClick={() => { setReason(""); setConfirm({ type: "reject", product: p }); }}>Reject</Button>
                            </>
                          )}
                          {status !== "archived" && <Button size="sm" variant="ghost" onClick={() => setConfirm({ type: "archive", product: p })}>Archive</Button>}
                          <Button size="sm" variant="ghost" className="text-[var(--danger)] hover:bg-[var(--danger-soft)]" onClick={() => setConfirm({ type: "delete", product: p })}>Delete</Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </DashboardPanel>

      <ConfirmDialog
        open={!!confirm}
        onClose={() => { setConfirm(null); setReason(""); }}
        onConfirm={doAction}
        loading={!!busyId}
        title={
          confirm?.type === "approve" ? "Approve this product?" :
          confirm?.type === "reject" ? "Reject this product?" :
          confirm?.type === "archive" ? "Archive this product?" :
          "Delete this product?"
        }
        description={
          confirm?.type === "approve" ? "The product will be visible on the marketplace." :
          confirm?.type === "reject" ? "Provide a clear reason for rejection. The seller will see it." :
          confirm?.type === "archive" ? "The product will be hidden from the marketplace." :
          "This action cannot be undone."
        }
        confirmLabel={confirm?.type === "delete" ? "Delete" : confirm?.type === "reject" ? "Reject" : confirm?.type === "archive" ? "Archive" : "Approve"}
        confirmVariant={confirm?.type === "delete" || confirm?.type === "reject" ? "danger" : "default"}
      >
        {confirm?.type === "reject" && (
          <div>
            <label className="field-label" htmlFor="reason">Rejection reason *</label>
            <Textarea id="reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Explain what needs to be fixed..." />
          </div>
        )}
      </ConfirmDialog>
    </DashboardShell>
  );
}
