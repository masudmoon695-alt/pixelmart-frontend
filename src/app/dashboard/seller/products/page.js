"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Pencil, Eye, Archive, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { DashboardPanel } from "@/components/dashboard/panel";
import { RoleGuard } from "@/components/shared/role-guard";
import { api } from "@/lib/api";
import { formatCents, formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { TableSkeleton } from "@/components/ui/skeleton";
import { Button, buttonVariants } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";

function getList(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.items)) return data.items;
  if (Array.isArray(data.products)) return data.products;
  return [];
}

export default function SellerProductsPage() {
  return (
    <RoleGuard allow={["seller"]}>
      <SellerProducts />
    </RoleGuard>
  );
}

function SellerProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [confirmProduct, setConfirmProduct] = useState(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/seller/products", { auth: true });
      setProducts(getList(res?.data ?? res));
    } catch (e) {
      setError(e.message || "Could not load products.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const archiveProduct = async () => {
    if (!confirmProduct) return;
    const id = confirmProduct._id || confirmProduct.id;
    setBusyId(id);
    try {
      await api.del(`/seller/products/${id}`, { auth: true });
      toast.success("Product archived.");
      setConfirmProduct(null);
      await load();
    } catch (e) {
      toast.error(e.message || "Could not archive product.");
    } finally {
      setBusyId("");
    }
  };

  return (
    <DashboardShell
      title="My products"
      description="Manage your product listings."
      actions={<Link href="/dashboard/seller/products/add"><Button size="sm" className="gap-2"><Plus size={16} /> Add product</Button></Link>}
    >
      <DashboardPanel
        title="Products"
      >
        {loading ? <TableSkeleton rows={6} cols={7} /> : error ? <div className="p-5"><ErrorState message={error} onRetry={load} /></div> : products.length === 0 ? (
          <EmptyState title="No products yet" description="Create your first product to start selling on PixelMart." action={<Link href="/dashboard/seller/products/add" className={buttonVariants()}>Add product</Link>} className="border-0 rounded-none" />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Sales</th>
                  <th>Rating</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const id = p._id || p.id;
                  const name = p.name || p.title || "Untitled";
                  const category = p.category?.name || p.categoryName || p.category || "—";
                  const sales = p.salesCount ?? p.totalSales ?? 0;
                  const rating = p.ratingAvg ?? p.averageRating ?? p.rating ?? 0;
                  return (
                    <tr key={id}>
                      <td>
                        <div className="min-w-[180px]">
                          <p className="font-medium text-[var(--ink)] line-clamp-1">{name}</p>
                          {p.rejectionReason && p.status === "rejected" && (
                            <p className="text-xs text-[var(--danger)] mt-1 line-clamp-2">Reason: {p.rejectionReason}</p>
                          )}
                        </div>
                      </td>
                      <td className="text-[var(--muted)]">{category}</td>
                      <td className="font-medium">{formatCents(p.discountPrice ?? p.price ?? 0)}</td>
                      <td>{sales}</td>
                      <td>{Number(rating) ? Number(rating).toFixed(1) : "—"}</td>
                      <td><StatusBadge status={p.status || "pending"} /></td>
                      <td className="text-[var(--muted)]">{formatDate(p.createdAt)}</td>
                      <td>
                        <div className="flex items-center gap-1">
                          <Link href={`/products/${p.slug || id}`} className="h-8 w-8 inline-flex items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-alt)]" aria-label="View"><Eye size={14} /></Link>
                          <Link href={`/dashboard/seller/products/${id}/edit`} className="h-8 w-8 inline-flex items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-alt)]" aria-label="Edit"><Pencil size={14} /></Link>
                          <button onClick={() => setConfirmProduct(p)} disabled={busyId === id} className="h-8 w-8 inline-flex items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--danger)] hover:bg-[var(--danger-soft)] disabled:opacity-50" aria-label="Archive">
                            {busyId === id ? <Loader2 size={14} className="animate-spin" /> : <Archive size={14} />}
                          </button>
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
        open={!!confirmProduct}
        onClose={() => setConfirmProduct(null)}
        onConfirm={archiveProduct}
        loading={!!busyId}
        title="Archive this product?"
        description="The product will be hidden from the marketplace. You can keep the record in your dashboard."
        confirmLabel="Archive product"
        confirmVariant="danger"
      />
    </DashboardShell>
  );
}
