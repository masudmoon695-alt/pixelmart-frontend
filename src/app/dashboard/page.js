"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { dashboardForRole } from "@/lib/constants";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardIndexPage() {
  const router = useRouter();
  const { role, isLoading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) return; // AuthGuard handles redirect
    router.replace(dashboardForRole(role));
  }, [isLoading, isAuthenticated, role, router]);

  return (
    <div className="min-h-screen bg-[var(--background)] p-6">
      <div className="max-w-5xl mx-auto space-y-4">
        <Skeleton className="h-10 w-56" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 w-full" />)}
        </div>
        <Skeleton className="h-72 w-full" />
      </div>
    </div>
  );
}
