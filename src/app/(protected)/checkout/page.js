"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2, ShieldCheck, CreditCard, ArrowLeft, PackageX, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/lib/api";
import { formatCents } from "@/lib/format";

function getList(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.items)) return data.items;
  if (Array.isArray(data.products)) return data.products;
  return [];
}

export default function CheckoutPage() {
  const searchParams = useSearchParams();
  const { items, removeItem, clearCart, hydrated } = useCart();
  const { role, isAuthenticated, isPending } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");

  const loadSummary = async () => {
    if (!hydrated) return;
    if (items.length === 0) { setSummary(null); return; }
    setLoading(true);
    setError("");
    try {
      const res = await api.post("/checkout/summary", { productIds: items }, { auth: true });
      const data = res?.data ?? res;
      const removed = data?.removed || [];
      if (removed.length) {
        const names = removed.map((r) => r.name).filter(Boolean).join(", ");
        setError(names ? `Removed unavailable/purchased items: ${names}` : "Some items were removed.");
        removed.forEach((r) => removeItem(String(r.productId)));
      } else {
        setError("");
      }
      setSummary(data);
    } catch (e) {
      setError(e.message || "Could not load checkout summary.");
      setSummary(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadSummary(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [hydrated, items.join(",")]);

  const handlePay = async () => {
    if (!items.length) return;
    if (role === "seller" || role === "admin") {
      toast.error("Sellers and admins cannot purchase products.");
      return;
    }
    setPaying(true);
    try {
      const res = await api.post("/checkout/session", { productIds: items }, { auth: true });
      const data = res?.data ?? res;
      const url = data?.url || data?.checkoutUrl || data?.sessionUrl;
      if (!url) throw new Error("Checkout session URL was not returned.");
      window.location.href = url;
    } catch (e) {
      toast.error(e.message || "Could not start checkout.");
      setPaying(false);
    }
  };

  const summaryItems = getList(summary?.items || summary?.products || summary?.lines);
  const subtotal = summary?.subtotal ?? summary?.totalBeforeDiscount ?? 0;
  const discount = summary?.discount ?? summary?.discountTotal ?? 0;
  const total = summary?.total ?? summary?.finalTotal ?? summary?.amount ?? 0;
  const canCheckout = isAuthenticated && role !== "seller" && role !== "admin";

  return (
    <div className="pb-16 sm:pb-20">
      <div className="border-b border-[var(--border)] bg-white">
        <Container className="py-8 sm:py-10">
          <Link href="/products" className="inline-flex items-center gap-2 text-sm text-[var(--muted)] hover:text-[var(--ink)] mb-4">
            <ArrowLeft size={16} /> Continue shopping
          </Link>
          <span className="eyebrow mb-3 mt-2">Checkout</span>
          <h1 className="heading-display text-3xl sm:text-4xl">Your cart</h1>
          <p className="mt-2 text-[var(--muted)]">Review your items and pay securely with Stripe.</p>
        </Container>
      </div>

      <Container className="py-8 sm:py-10">
        {!hydrated || isPending ? (
          <div className="surface-card p-10 flex flex-col items-center justify-center gap-4 min-h-[30vh]">
            <div className="h-10 w-10 rounded-full border-4 border-[var(--border)] border-t-[var(--primary)] animate-spin" />
            <p className="text-sm text-[var(--muted)]" role="status">Loading your cart...</p>
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={PackageX}
            title="Your cart is empty"
            description="Browse the marketplace and add digital products you want to purchase."
            action={<Link href="/products"><Button>Explore products</Button></Link>}
          />
        ) : (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-4 min-w-0">
              <div className="flex items-center justify-between gap-4">
                <h2 className="heading-section text-lg">Items ({items.length})</h2>
                <button onClick={clearCart} className="inline-flex items-center gap-1.5 text-sm text-[var(--muted)] hover:text-[var(--danger)] underline underline-offset-4">
                  <Trash2 size={14} /> Clear cart
                </button>
              </div>

              {loading && (
                <div className="surface-card p-6 space-y-4">
                  {[...Array(Math.min(items.length, 3))].map((_, i) => (
                    <div key={i} className="flex gap-4">
                      <div className="h-20 w-28 rounded-[var(--radius-control)] skeleton" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-2/3 skeleton" />
                        <div className="h-3 w-1/3 skeleton" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {error && <ErrorState message={error} onRetry={loadSummary} />}

              {!loading && !error && (
                <div className="surface-card divide-y divide-[var(--border-soft)]">
                  {(summaryItems.length > 0 ? summaryItems : items.map((id) => ({ _id: id, name: "Product", price: 0 }))).map((item) => {
                    const id = item._id || item.id || item.productId;
                    const name = item.name || item.title || "Product";
                    const thumb = item.thumbnail || item.thumbnailUrl || item.image;
                    const seller = item.seller?.name || item.sellerName || "";
const price = item.paidPrice ?? item.unitPrice ?? item.discountPrice ?? item.price ?? item.amount ?? 0;
const original = item.unitPrice ?? item.price ?? 0;
                    const hasDiscount = item.discountPrice != null && Number(item.discountPrice) < Number(original);
                    return (
                      <div key={id} className="p-4 sm:p-5 flex gap-4">
                        <div className="h-20 w-28 rounded-[var(--radius-control)] bg-[var(--surface-alt)] border border-[var(--border)] overflow-hidden shrink-0">
                          {thumb ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={thumb} alt={name} className="h-full w-full object-cover" />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center text-xs text-[var(--muted)]">No image</div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="font-semibold text-[var(--ink)] line-clamp-2">{name}</p>
                              {seller && <p className="text-sm text-[var(--muted)]">by {seller}</p>}
                            </div>
                            <div className="text-right shrink-0">
                              <p className="font-semibold text-[var(--ink)]">{formatCents(price)}</p>
                              {hasDiscount && <p className="text-xs text-[var(--muted)] line-through">{formatCents(original)}</p>}
                            </div>
                          </div>
                          <button onClick={() => removeItem(id)} className="mt-3 text-xs text-[var(--muted)] hover:text-[var(--danger)] underline underline-offset-4">
                            Remove
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-[88px] surface-card p-6">
                <h2 className="heading-card text-lg mb-5">Order summary</h2>
                <dl className="space-y-3 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-[var(--muted)]">Subtotal</dt>
                    <dd className="font-medium text-[var(--ink)]">{loading ? "—" : formatCents(subtotal)}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-[var(--muted)]">Discount</dt>
                    <dd className="font-medium text-[var(--success)]">{loading ? "—" : (discount ? `- ${formatCents(discount)}` : formatCents(0))}</dd>
                  </div>
                  <div className="border-t border-[var(--border)] pt-3 flex items-center justify-between gap-4">
                    <dt className="font-semibold text-[var(--ink)]">Total</dt>
                    <dd className="text-xl font-bold text-[var(--ink)]">{loading ? "—" : formatCents(total)}</dd>
                  </div>
                </dl>

                {!canCheckout && isAuthenticated && (role === "seller" || role === "admin") && (
                  <div className="mt-5 rounded-[var(--radius-control)] bg-[var(--danger-soft)] border border-[#F0D0D0] px-4 py-3 text-sm text-[var(--danger)]">
                    Seller and admin accounts cannot make purchases.
                  </div>
                )}

                <Button onClick={handlePay} className="w-full mt-6" size="lg" disabled={loading || paying || !!error || !summary || !canCheckout}>
                  {paying ? <><Loader2 size={16} className="animate-spin" /> Redirecting to Stripe...</> : <><CreditCard size={16} /> Pay with Stripe</>}
                </Button>

                <div className="mt-5 flex items-start gap-3 text-xs text-[var(--muted)] leading-5">
                  <ShieldCheck size={16} className="shrink-0 text-[var(--success)] mt-0.5" />
                  <p>Payments are processed securely by Stripe. PixelMart never stores your card details.</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </Container>
    </div>
  );
}
