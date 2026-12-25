"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { DashboardPanel } from "@/components/dashboard/panel";
import { RoleGuard } from "@/components/shared/role-guard";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { TableSkeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { StatusBadge } from "@/components/ui/badge";

function getList(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.items)) return data.items;
  if (Array.isArray(data.categories)) return data.categories;
  return [];
}

export default function AdminCategoriesPage() {
  return (
    <RoleGuard allow={["admin"]}>
      <AdminCategories />
    </RoleGuard>
  );
}

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/admin/categories", { auth: true });
      setCategories(getList(res?.data ?? res));
    } catch (e) {
      try {
        const res = await api.get("/categories");
        setCategories(getList(res?.data ?? res));
      } catch (e2) {
        setError(e2.message || e.message || "Could not load categories.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setName(""); setSlug(""); setModalOpen(true); };
  const openEdit = (c) => { setEditing(c); setName(c.name || ""); setSlug(c.slug || ""); setModalOpen(true); };

  const save = async () => {
    if (!name.trim()) return toast.error("Category name is required.");
    setSaving(true);
    try {
      const payload = { name: name.trim() };
      if (slug.trim()) payload.slug = slug.trim();
      if (editing) {
        const id = editing._id || editing.id;
        await api.patch(`/admin/categories/${id}`, payload, { auth: true });
        toast.success("Category updated.");
      } else {
        await api.post("/admin/categories", payload, { auth: true });
        toast.success("Category created.");
      }
      setModalOpen(false);
      await load();
    } catch (e) {
      toast.error(e.message || "Could not save category.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!confirm) return;
    setBusy(true);
    try {
      const id = confirm._id || confirm.id;
      await api.del(`/admin/categories/${id}`, { auth: true });
      toast.success("Category deleted.");
      setConfirm(null);
      await load();
    } catch (e) {
      toast.error(e.message || "Could not delete category.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardShell title="Categories" description="Manage product categories." actions={<Button size="sm" className="gap-2" onClick={openCreate}><Plus size={16} /> Add category</Button>}>
      <DashboardPanel
        title="Categories"
      >
        {loading ? <TableSkeleton rows={5} cols={4} /> : error ? <div className="p-5"><ErrorState message={error} onRetry={load} /></div> : categories.length === 0 ? (
          <EmptyState title="No categories" description="Create categories to organize products." action={<Button onClick={openCreate}>Add category</Button>} className="border-0 rounded-none" />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Slug</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((c) => {
                  const id = c._id || c.id;
                  return (
                    <tr key={id || c.name}>
                      <td className="font-medium text-[var(--ink)]">{c.name}</td>
                      <td className="text-[var(--muted)]">{c.slug || "—"}</td>
                      <td><StatusBadge status={c.isActive === false ? "archived" : "active"} /></td>
                      <td className="text-[var(--muted)]">{formatDate(c.createdAt)}</td>
                      <td>
                        <div className="flex items-center gap-2">
                          <button onClick={() => openEdit(c)} className="h-8 w-8 inline-flex items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-alt)]" aria-label="Edit category"><Pencil size={14} /></button>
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit category" : "Add category"} description="Categories help buyers find products.">
        <div className="space-y-4">
          <div>
            <Label htmlFor="cat-name">Name</Label>
            <Input id="cat-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. UI Kits" />
          </div>
          <div>
            <Label htmlFor="cat-slug">Slug (optional)</Label>
            <Input id="cat-slug" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="ui-kits" />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={save} disabled={saving}>{saving ? <><Loader2 size={16} className="animate-spin" /> Saving...</> : "Save"}</Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={remove}
        loading={busy}
        title="Delete this category?"
        description="This may affect products assigned to this category. Make sure it is safe to remove."
        confirmLabel="Delete category"
        confirmVariant="danger"
      />
    </DashboardShell>
  );
}
