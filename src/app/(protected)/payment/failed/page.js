"use client";

import Link from "next/link";
import { Container } from "@/components/shared/container";
import { PaymentStatus } from "@/components/shared/payment-status";

export default function PaymentFailedPage() {
  return (
    <Container>
      <PaymentStatus
        status="failed"
        title="Payment failed"
        description="Your payment could not be completed. No charges were confirmed. You can try again from your cart."
        actions={
          <>
            <Link href="/checkout" className="inline-flex items-center justify-center rounded-[var(--radius-control)] bg-[var(--primary)] px-5 h-11 text-sm font-semibold text-white hover:bg-[var(--primary-dark)] transition-colors">Back to cart</Link>
            <Link href="/products" className="inline-flex items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] bg-white px-5 h-11 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface-tint)] transition-colors">Browse products</Link>
          </>
        }
      />
    </Container>
  );
}
