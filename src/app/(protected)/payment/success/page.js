"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useCart } from "@/hooks/useCart";
import { PaymentStatus } from "@/components/shared/payment-status";

export default function PaymentSuccessPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { clearCart } = useCart();
  const sessionId = searchParams.get("session_id");
  const [status, setStatus] = useState("loading"); // loading | paid | pending | failed
  const [message, setMessage] = useState("");
  const [orderId, setOrderId] = useState(null);

  useEffect(() => {
    let mounted = true;
    async function verify() {
      if (!sessionId) {
        setStatus("failed");
        setMessage("Missing payment session. If you just paid, check your purchases dashboard.");
        return;
      }
      try {
        const res = await api.get(`/checkout/verify?session_id=${encodeURIComponent(sessionId)}`, { auth: true });
        const data = res?.data ?? res;
        const paid = data?.paid === true || data?.status === "paid" || data?.paymentStatus === "paid" || data?.payment?.status === "paid" || data?.orderStatus === "completed";
        const pending = data?.status === "pending" || data?.paymentStatus === "pending";
        if (!mounted) return;
        setOrderId(data?.orderId || data?.order?._id || data?.id || null);
        if (paid) {
          setStatus("paid");
          clearCart();
        } else if (pending) {
          setStatus("pending");
          setMessage(data?.message || "Your payment is being processed. This can take a moment.");
        } else {
          setStatus("failed");
          setMessage(data?.message || "Payment was not confirmed.");
        }
      } catch (e) {
        if (!mounted) return;
        setStatus("failed");
        setMessage(e?.message || "Could not verify payment.");
      }
    }
    verify();
    return () => { mounted = false; };
  }, [sessionId, clearCart]);

  return (
    <Container>
      {status === "loading" && (
        <PaymentStatus
          status="loading"
          title="Confirming your payment..."
          description="Please wait while we verify your order. Don't close this page."
        />
      )}
      {status === "paid" && (
        <PaymentStatus
          status="success"
          title="Payment successful"
          description="Thanks for your purchase. Your digital products are now available in your dashboard."
          actions={
            <>
              <Link href="/dashboard/buyer/purchases" className="inline-flex items-center justify-center rounded-[var(--radius-control)] bg-[var(--primary)] px-5 h-11 text-sm font-semibold text-white hover:bg-[var(--primary-dark)] transition-colors">Go to purchases</Link>
              {orderId && <Link href={`/dashboard/buyer/purchases/${orderId}`} className="inline-flex items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] bg-white px-5 h-11 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface-tint)] transition-colors">View order</Link>}
              <Link href="/products" className="inline-flex items-center justify-center rounded-[var(--radius-control)] px-5 h-11 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)] transition-colors">Continue shopping</Link>
            </>
          }
        />
      )}
      {status === "pending" && (
        <PaymentStatus
          status="pending"
          title="Payment processing"
          description={message}
          actions={
            <>
              <Link href="/dashboard/buyer/purchases" className="inline-flex items-center justify-center rounded-[var(--radius-control)] bg-[var(--primary)] px-5 h-11 text-sm font-semibold text-white hover:bg-[var(--primary-dark)] transition-colors">Check purchases</Link>
              <Link href="/products" className="inline-flex items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] bg-white px-5 h-11 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface-tint)] transition-colors">Back to products</Link>
            </>
          }
        />
      )}
      {status === "failed" && (
        <PaymentStatus
          status="failed"
          title="Payment not confirmed"
          description={message || "We couldn't confirm your payment. If you were charged, please contact support."}
          actions={
            <>
              <Link href="/dashboard/buyer/purchases" className="inline-flex items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] bg-white px-5 h-11 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface-tint)] transition-colors">Check purchases</Link>
              <Link href="/checkout" className="inline-flex items-center justify-center rounded-[var(--radius-control)] bg-[var(--primary)] px-5 h-11 text-sm font-semibold text-white hover:bg-[var(--primary-dark)] transition-colors">Return to cart</Link>
            </>
          }
        />
      )}
    </Container>
  );
}
