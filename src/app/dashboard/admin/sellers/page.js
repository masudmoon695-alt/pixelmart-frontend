"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { DashboardPanel } from "@/components/dashboard/panel";
import { RoleGuard } from "@/components/shared/role-guard";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { TableSkeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/shared/avatar";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Textarea } from "@/components/ui/textarea";

function getList(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.items)) return data.items;
  if (Array.isArray(data.applications)) return data.applications;
  if (Array.isArray(data.sellers)) return data.sellers;
  return [];
}

export default function AdminSellersPage() {
  return (
    <RoleGuard allow={["admin"]}>
      <AdminSellers />
    </RoleGuard>
  );
}

function AdminSellers() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [confirm, setConfirm] = useState(null); // {type, item}
  const [reason, setReason] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/admin/seller-applications", { auth: true });
      setItems(getList(res?.data ?? res));
    } catch (e) {
      setError(e.message || "Could not load seller applications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const doAction = async () => {
    if (!confirm) return;
    const { type, item } = confirm;
    const id = item._id || item.id;
    if (type === "reject" && !reason.trim()) {
      toast.error("Please provide a rejection reason.");
      return;
    }
    setBusyId(id);
    try {
      if (type === "approve") {
        await api.patch(`/admin/seller-applications/${id}`, { status: "approved" }, { auth: true });
        toast.success("Seller application approved.");
      } else {
        await api.patch(`/admin/seller-applications/${id}`, { status: "rejected", rejectionReason: reason.trim() }, { auth: true });
        toast.success("Seller application rejected.");
      }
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
    <DashboardShell title="Seller applications" description="Review and manage seller applications.">
      <DashboardPanel
        title="Applications"
      >
        {loading ? <TableSkeleton rows={6} cols={5} /> : error ? <div className="p-5"><ErrorState message={error} onRetry={load} /></div> : items.length === 0 ? (
          <EmptyState title="No seller applications" description="Applications from buyers will appear here." className="border-0 rounded-none" />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Store</th>
                  <th>Status</th>
                  <th>Applied</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const id = item._id || item.id;
                  const user = item.user || {};
                  const name = user.name || item.name || "Applicant";
                  const email = user.email || item.email || "";
                  const status = item.status || "pending";
                  return (
                    <tr key={id}>
                      <td>
                        <div className="flex items-center gap-3 min-w-[200px]">
                          <Avatar src={user.image || item.image} name={name} size="sm" />
                          <div className="min-w-0">
                            <p className="font-medium text-[var(--ink)] truncate">{name}</p>
                            <p className="text-xs text-[var(--muted)] truncate">{email}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="min-w-[160px]">
                          <p className="text-[var(--ink)]">{item.storeName || "—"}</p>
                          {item.reason && <p className="text-xs text-[var(--muted)] line-clamp-2 mt-1">{item.reason}</p>}
                        </div>
                      </td>
                      <td><StatusBadge status={status} /></td>
                      <td className="text-[var(--muted)]">{formatDate(item.createdAt)}</td>
                      <td>
                        {status === "pending" ? (
                          <div className="flex items-center gap-2">
                            <Button size="sm" onClick={() => setConfirm({ type: "approve", item })}>Approve</Button>
                            <Button size="sm" variant="outline" className="text-[var(--danger)] border-[var(--danger-soft)] hover:bg-[var(--danger-soft)]" onClick={() => { setReason(""); setConfirm({ type: "reject", item }); }}>Reject</Button>
                          </div>
                        ) : (
                          <span className="text-sm text-[var(--muted)]">—</span>
                        )}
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
        title={confirm?.type === "approve" ? "Approve this seller?" : "Reject this application?"}
        description={confirm?.type === "approve" ? "The user will become a seller and gain access to seller tools." : "Provide a clear reason. The applicant will be able to see it."}
        confirmLabel={confirm?.type === "approve" ? "Approve" : "Reject application"}
        confirmVariant={confirm?.type === "approve" ? "default" : "danger"}
      >
        {confirm?.type === "reject" && (
          <div>
            <label className="field-label" htmlFor="reject-reason">Rejection reason *</label>
            <Textarea id="reject-reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Explain why the application was not approved..." />
          </div>
        )}
      </ConfirmDialog>
    </DashboardShell>
  );
}
