"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Container } from "@/components/shared/container";
import { api } from "@/lib/api";
import { PaymentStatus } from "@/components/shared/payment-status";

export default function PaymentCancelledPage() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId") || searchParams.get("order_id");
  const [done, setDone] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function cancel() {
      if (!orderId) { setDone(true); return; }
      try {
        await api.post("/checkout/cancel", { orderId }, { auth: true });
      } catch {
        // ignore - cancellation is best-effort
      } finally {
        if (mounted) setDone(true);
      }
    }
    cancel();
    return () => { mounted = false; };
  }, [orderId]);

  return (
    <Container>
      <PaymentStatus
        status="cancelled"
        title="Payment cancelled"
        description="You cancelled the checkout. Your cart is still here if you want to try again."
        note={!done ? "Updating order status..." : undefined}
        actions={
          <>
            <Link href="/checkout" className="inline-flex items-center justify-center rounded-[var(--radius-control)] bg-[var(--primary)] px-5 h-11 text-sm font-semibold text-white hover:bg-[var(--primary-dark)] transition-colors">Return to cart</Link>
            <Link href="/products" className="inline-flex items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] bg-white px-5 h-11 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface-tint)] transition-colors">Continue shopping</Link>
          </>
        }
      />
    </Container>
  );
}
