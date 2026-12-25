"use client";

import { formatCents } from "@/lib/format";
import { ProductActions } from "@/components/product/product-actions";

export function MobileBuyBar({ product, price, originalPrice, hasDiscount }) {
  return (
    <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[var(--border)] bg-white px-4 py-3 shadow-[0_-6px_24px_rgba(22,26,46,0.08)]">
      <div className="flex items-center justify-between gap-3 mb-2">
        <div className="flex items-baseline gap-2">
          <span className="text-xl font-bold text-[var(--ink)]">{formatCents(price)}</span>
          {hasDiscount && <span className="text-sm text-[var(--muted)] line-through">{formatCents(originalPrice)}</span>}
        </div>
        {hasDiscount && (
          <span className="badge bg-[var(--accent)] text-[var(--ink)] font-bold">
            Save {Math.round(((originalPrice - price) / originalPrice) * 100)}%
          </span>
        )}
      </div>
      <ProductActions product={product} compact />
    </div>
  );
}
