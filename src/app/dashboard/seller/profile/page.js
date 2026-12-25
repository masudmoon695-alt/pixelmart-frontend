"use client";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { RoleGuard } from "@/components/shared/role-guard";
import { ProfileEditorForm } from "@/components/dashboard/profile-editor-form";

export default function SellerProfilePage() {
  return (
    <RoleGuard allow={["seller"]}>
      <DashboardShell title="Seller profile" description="Manage your profile information.">
        <ProfileEditorForm />
      </DashboardShell>
    </RoleGuard>
  );
}
