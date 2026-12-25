"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

export function AuthGuard({ children }) {
  const { isAuthenticated, isPending, isBlocked, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isPending) return;
    if (!isAuthenticated) {
      router.replace(`/login?callbackUrl=${encodeURIComponent(pathname || "/")}`);
      return;
    }
    if (isBlocked) {
      logout({ redirectTo: "/login?blocked=1" });
    }
  }, [isPending, isAuthenticated, isBlocked, router, pathname, logout]);

  if (isPending) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="surface-card px-10 py-10 flex flex-col items-center gap-4">
          <div className="h-10 w-10 rounded-full border-4 border-[var(--border)] border-t-[var(--primary)] animate-spin" />
          <p className="text-sm text-[var(--muted)]" role="status" aria-live="polite">Checking your session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || isBlocked) return null;
  return children;
}
