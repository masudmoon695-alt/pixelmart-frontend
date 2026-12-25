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
import { Select } from "@/components/ui/select";

function getList(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.items)) return data.items;
  if (Array.isArray(data.users)) return data.users;
  return [];
}

export default function AdminUsersPage() {
  return (
    <RoleGuard allow={["admin"]}>
      <AdminUsers />
    </RoleGuard>
  );
}

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [confirm, setConfirm] = useState(null); // {type,user}
  const [nextRole, setNextRole] = useState("buyer");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/admin/users", { auth: true });
      setUsers(getList(res?.data ?? res));
    } catch (e) {
      setError(e.message || "Could not load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openRole = (user) => {
    setNextRole(user.role || "buyer");
    setConfirm({ type: "role", user });
  };

  const doAction = async () => {
    if (!confirm) return;
    const { type, user } = confirm;
    const id = user._id || user.id;
    setBusyId(id);
    try {
      if (type === "block") {
        await api.patch(`/admin/users/${id}/status`, { status: "blocked" }, { auth: true });
        toast.success("User blocked.");
      } else if (type === "unblock") {
        await api.patch(`/admin/users/${id}/status`, { status: "active" }, { auth: true });
        toast.success("User unblocked.");
      } else if (type === "role") {
        await api.patch(`/admin/users/${id}/role`, { role: nextRole }, { auth: true });
        toast.success("User role updated.");
      }
      setConfirm(null);
      await load();
    } catch (e) {
      toast.error(e.message || "Action failed.");
    } finally {
      setBusyId("");
    }
  };

  return (
    <DashboardShell title="Users" description="Manage user roles and account access.">
      <DashboardPanel
        title="All users"
      >
        {loading ? <TableSkeleton rows={6} cols={5} /> : error ? <div className="p-5"><ErrorState message={error} onRetry={load} /></div> : users.length === 0 ? (
          <EmptyState title="No users found" description="Registered users will appear here." className="border-0 rounded-none" />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const id = u._id || u.id;
                  const blocked = u.isBlocked || u.status === "blocked";
                  return (
                    <tr key={id}>
                      <td>
                        <div className="flex items-center gap-3 min-w-[220px]">
                          <Avatar src={u.image} name={u.name || u.email} size="sm" />
                          <div className="min-w-0">
                            <p className="font-medium text-[var(--ink)] truncate">{u.name || "Unnamed user"}</p>
                            <p className="text-xs text-[var(--muted)] truncate">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td><StatusBadge status={u.role || "buyer"} /></td>
                      <td><StatusBadge status={blocked ? "blocked" : "active"} /></td>
                      <td className="text-[var(--muted)]">{formatDate(u.createdAt)}</td>
                      <td>
                        <div className="flex items-center gap-2 flex-wrap">
                          <Button size="sm" variant="outline" onClick={() => openRole(u)}>Change role</Button>
                          {blocked ? (
                            <Button size="sm" variant="ghost" onClick={() => setConfirm({ type: "unblock", user: u })}>Unblock</Button>
                          ) : (
                            <Button size="sm" variant="ghost" className="text-[var(--danger)] hover:bg-[var(--danger-soft)]" onClick={() => setConfirm({ type: "block", user: u })}>Block</Button>
                          )}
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
        onClose={() => setConfirm(null)}
        onConfirm={doAction}
        loading={!!busyId}
        title={
          confirm?.type === "role" ? "Change user role?" :
          confirm?.type === "block" ? "Block this user?" :
          "Unblock this user?"
        }
        description={
          confirm?.type === "role" ? "This changes what the user can access. The backend will enforce the new role." :
          confirm?.type === "block" ? "The user will be signed out and blocked from protected actions." :
          "The user will be able to sign in and use the platform again."
        }
        confirmLabel={confirm?.type === "role" ? "Update role" : confirm?.type === "block" ? "Block user" : "Unblock user"}
        confirmVariant={confirm?.type === "block" ? "danger" : "default"}
      >
        {confirm?.type === "role" && (
          <div>
            <label className="field-label" htmlFor="role">Role</label>
            <Select id="role" value={nextRole} onChange={(e) => setNextRole(e.target.value)}>
              <option value="buyer">Buyer</option>
              <option value="seller">Seller</option>
              <option value="admin">Admin</option>
            </Select>
          </div>
        )}
      </ConfirmDialog>
    </DashboardShell>
  );
}
