"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { ShoppingBag, Zap, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export function ProductActions({ product, compact = false }) {
  const router = useRouter();
  const pathname = usePathname();
  const { addItem, hasItem } = useCart();
  const { user, role, isAuthenticated, isPending } = useAuth();
  const [buying, setBuying] = useState(false);

  const id = product?._id || product?.id;
  const inCart = hasItem(id);
  const isOwner = user?.id && (user.id === product?.seller?._id || user.id === product?.sellerId || user.id === product?.seller?.id);
  const blockedRole = role === "admin" || role === "seller";

  const goLogin = (next) => {
    router.push(`/login?callbackUrl=${encodeURIComponent(next || pathname)}`);
  };

  const handleAddToCart = () => {
    if (!id) return;
    if (blockedRole) {
      toast.error("Sellers and admins cannot purchase products.");
      return;
    }
    if (inCart) {
      toast.info("This product is already in your cart.");
      return;
    }
    addItem(id);
    toast.success("Added to cart.");
  };

  const handleBuyNow = async () => {
    if (!id) return;
    if (blockedRole) {
      toast.error("Sellers and admins cannot purchase products.");
      return;
    }
    if (!isAuthenticated) {
      // put item in cart for convenience then go to login->checkout
      if (!inCart) addItem(id);
      goLogin("/checkout");
      return;
    }
    // Add to cart and go to checkout
    if (!inCart) {
      addItem(id);
      try {
        const raw = window.localStorage.getItem("pixelmart_cart");
        const parsed = raw ? JSON.parse(raw) : [];
        const next = Array.isArray(parsed) && !parsed.includes(id) ? [...parsed, id] : (Array.isArray(parsed) ? parsed : [id]);
        window.localStorage.setItem("pixelmart_cart", JSON.stringify(next));
      } catch {}
    }
    setBuying(true);
    router.push("/checkout");
  };

  if (isOwner) {
    return (
      <div className={compact ? "text-xs text-[var(--muted)]" : "rounded-[var(--radius-control)] bg-[var(--surface-alt)] border border-[var(--border)] px-4 py-3 text-sm text-[var(--muted)]"}>
        You published this product. Manage it from your seller dashboard.
      </div>
    );
  }

  return (
    <div className={compact ? "grid grid-cols-2 gap-2" : "flex flex-col gap-3"}>
      <Button onClick={handleBuyNow} size={compact ? "sm" : "lg"} className="w-full gap-2" disabled={buying || isPending}>
        {buying ? <Loader2 size={16} className="animate-spin" /> : <Zap size={16} />}
        Buy now
      </Button>
      <Button onClick={handleAddToCart} variant="outline" size={compact ? "sm" : "lg"} className="w-full gap-2" disabled={isPending}>
        <ShoppingBag size={16} />
        {inCart ? "In cart" : "Add to cart"}
      </Button>
      {blockedRole && !compact && (
        <p className="text-xs text-[var(--muted)]">Purchasing is available for buyer accounts.</p>
      )}
    </div>
  );
}
