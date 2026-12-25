"use client";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { RoleGuard } from "@/components/shared/role-guard";
import { ProfileEditorForm } from "@/components/dashboard/profile-editor-form";

export default function BuyerProfilePage() {
  return (
    <RoleGuard allow={["buyer"]}>
      <DashboardShell title="My profile" description="Manage your profile information.">
        <ProfileEditorForm />
      </DashboardShell>
    </RoleGuard>
  );
}
