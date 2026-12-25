"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useCart } from "@/hooks/useCart";
import { PaymentStatus } from "@/components/shared/payment-status";
import { formatCents, formatDate } from "@/lib/format";
import { Download } from "lucide-react";

export default function PaymentSuccessPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { clearCart } = useCart();
  const sessionId = searchParams.get("session_id");
  const [status, setStatus] = useState("loading"); // loading | paid | pending | failed
  const [message, setMessage] = useState("");
  const [order, setOrder] = useState(null);
  const [orderId, setOrderId] = useState(null);
  const [downloading, setDownloading] = useState(null);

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
        setOrder(data);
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

  const download = async (productId) => {
    setDownloading(productId);
    try {
      const res = await api.get(`/downloads/${productId}`, { auth: true });
      const data = res?.data ?? res;
      const url = data?.url || data?.downloadUrl || data?.signedUrl;
      if (!url) throw new Error("No download URL returned.");
      window.location.assign(url);
    } catch (e) {
      setMessage(e?.message || "Could not start the download.");
    } finally {
      setDownloading(null);
    }
  };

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
      {status === "paid" && order && (
        <div className="mt-6 surface-card p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-[var(--ink)]">Order {String(order._id || order.id || orderId || "").slice(-8).toUpperCase()}</h2>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Placed {formatDate(order.paidAt || order.createdAt)} · {formatCents(order.total)} ·{" "}
                <span className="font-medium text-[var(--ink)]">{order.payment?.status || order.orderStatus || "paid"}</span>
              </p>
            </div>
            <Link href={`/dashboard/buyer/purchases/${order._id || order.id || orderId}`} className="inline-flex items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] bg-white px-4 h-10 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface-tint)] transition-colors">
              Open order
            </Link>
          </div>

          <div className="mt-5 overflow-x-auto rounded-[var(--radius-control)] border border-[var(--border)]">
            <table className="data-table w-full min-w-[720px]">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Seller</th>
                  <th className="text-right">Qty</th>
                  <th className="text-right">Paid</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {(order.items || []).map((item, index) => (
                  <tr key={`${item.productId || item._id || index}`}>
                    <td>
                      <div className="flex items-center gap-3">
                        {item.thumbnail ? <img src={item.thumbnail} alt="" className="h-12 w-12 rounded-lg object-cover" /> : null}
                        <span className="font-medium text-[var(--ink)]">{item.name}</span>
                      </div>
                    </td>
                    <td className="text-[var(--muted)]">{item.sellerName || "Seller"}</td>
                    <td className="text-right">{item.quantity ?? 1}</td>
                    <td className="text-right font-medium">{formatCents(item.paidPrice ?? order.total)}</td>
                    <td className="text-right">
                      <button
                        type="button"
                        onClick={() => download(item.productId)}
                        disabled={downloading === item.productId}
                        className="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--border)] px-3 h-9 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface-tint)] disabled:opacity-60"
                      >
                        <Download size={15} />
                        {downloading === item.productId ? "Preparing..." : "Download"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {message ? <p className="mt-3 text-sm text-[var(--destructive)]">{message}</p> : null}
        </div>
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
