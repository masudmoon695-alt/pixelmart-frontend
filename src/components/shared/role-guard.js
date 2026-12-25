"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { dashboardForRole } from "@/lib/constants";

export function RoleGuard({ allow = [], children }) {
  const { role, isPending, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isPending) return;
    if (!isAuthenticated) return; // AuthGuard handles
    if (allow.length > 0 && !allow.includes(role)) {
      // If wrong role but authenticated, send to unauthorized or own dashboard
      router.replace("/unauthorized");
    }
  }, [isPending, isAuthenticated, role, allow, router]);

  if (isPending) {
    return (
      <div className="min-h-[40vh] flex items-center justify-center">
        <div className="h-10 w-10 rounded-full border-4 border-[var(--border)] border-t-[var(--primary)] animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) return null;
  if (allow.length > 0 && !allow.includes(role)) return null;
  return children;
}
