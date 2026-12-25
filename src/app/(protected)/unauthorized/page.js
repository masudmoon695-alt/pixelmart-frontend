"use client";

import Link from "next/link";
import { Container } from "@/components/shared/container";
import { useAuth } from "@/hooks/useAuth";
import { PaymentStatus } from "@/components/shared/payment-status";

export default function UnauthorizedPage() {
  const { dashboardUrl, isAuthenticated } = useAuth();
  return (
    <Container>
      <PaymentStatus
        status="denial"
        title="Access denied"
        description="You don't have permission to view this page. If you think this is a mistake, contact support."
        actions={
          <>
            {isAuthenticated ? (
              <Link href={dashboardUrl} className="inline-flex items-center justify-center rounded-[var(--radius-control)] bg-[var(--primary)] px-5 h-11 text-sm font-semibold text-white hover:bg-[var(--primary-dark)] transition-colors">Go to my dashboard</Link>
            ) : (
              <Link href="/login" className="inline-flex items-center justify-center rounded-[var(--radius-control)] bg-[var(--primary)] px-5 h-11 text-sm font-semibold text-white hover:bg-[var(--primary-dark)] transition-colors">Log in</Link>
            )}
            <Link href="/" className="inline-flex items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] bg-white px-5 h-11 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface-tint)] transition-colors">Home</Link>
          </>
        }
      />
    </Container>
  );
}
