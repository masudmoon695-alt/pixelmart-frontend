"use client";

import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { RoleGuard } from "@/components/shared/role-guard";
import { ProductForm } from "@/components/dashboard/product-form";

export default function AddProductPage() {
  return (
    <RoleGuard allow={["seller"]}>
      <DashboardShell title="Add product" description="Create a new digital product listing.">
        <div className="max-w-5xl surface-card p-6 sm:p-8">
          <ProductForm mode="create" />
        </div>
      </DashboardShell>
    </RoleGuard>
  );
}
