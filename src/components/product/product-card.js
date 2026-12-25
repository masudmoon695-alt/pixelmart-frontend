"use client";

import Link from "next/link";
import { ShoppingBag, Star, ArrowUpRight } from "lucide-react";
import { formatCents, formatBytes } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useCart } from "@/hooks/useCart";
import { toast } from "sonner";

export function ProductCard({ product, className }) {
  const { addItem, hasItem } = useCart();
  if (!product) return null;

  const id = product._id || product.id;
  const slug = product.slug || id;
  const title = product.name || product.title || "Untitled product";
  const thumbnail = product.thumbnail || product.thumbnailUrl || product.image || "";
  const category = product.category?.name || product.categoryName || product.category || "Digital asset";
  const categoryLabel = typeof category === "object" ? category?.name || "Digital asset" : category;
  const sellerId = product.seller?._id || product.sellerId || product.creatorId || null;
  const sellerName = product.seller?.name || product.sellerName || product.creatorName || "Creator";
  const price = product.discountPrice ?? product.price ?? 0;
  const originalPrice = product.price ?? 0;
  const hasDiscount = product.discountPrice != null && Number(product.discountPrice) < Number(product.price);
  const rating = Number(product.ratingAvg ?? product.averageRating ?? product.rating ?? 0);
  const ratingCount = Number(product.ratingCount ?? product.reviewCount ?? product.ratingsCount ?? 0);
  const fileType = product.fileType || product.type || "";
  const fileSize = product.fileSize ?? product.size ?? null;
  const fileInfo = [fileType, fileSize ? formatBytes(fileSize) : ""].filter(Boolean).join(" · ");
  const inCart = hasItem(id);

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!id) return;
    if (inCart) {
      toast.info("This item is already in your cart.");
      return;
    }
    addItem(id);
    toast.success("Added to cart.");
  };

  return (
    <article className={cn("group surface-card hover-lift overflow-hidden flex flex-col h-full", className)}>
      <Link href={`/products/${slug}`} className="block relative aspect-[4/3] bg-[var(--surface-alt)] overflow-hidden" aria-label={`View details for ${title}`}>
        {thumbnail ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumbnail}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center bg-[linear-gradient(135deg,#EEF1F8_0%,#E5EAF9_100%)]">
            <div className="text-center px-6">
              <div className="mx-auto mb-3 h-11 w-11 rounded-[var(--radius-control)] bg-white/90 border border-[var(--border)] flex items-center justify-center text-[var(--primary)]">
                <ShoppingBag size={19} />
              </div>
              <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[var(--muted)] max-w-[160px] truncate">{String(categoryLabel)}</p>
            </div>
          </div>
        )}
        {hasDiscount && (
          <span className="absolute top-3 left-3 badge bg-[var(--accent)] text-[var(--ink)] font-bold shadow-sm">
            Save {Math.round(((originalPrice - price) / originalPrice) * 100)}%
          </span>
        )}
      </Link>

      <div className="p-4 sm:p-5 flex flex-col flex-1">
        <p className="eyebrow text-[11px] mb-2 truncate">
          {categoryLabel}{fileInfo ? ` · ${fileInfo}` : ""}
        </p>
        <Link href={`/products/${slug}`} className="block">
          <h3 className="heading-card text-[17px] leading-snug line-clamp-2 min-h-[2.6em] group-hover:text-[var(--primary)] transition-colors">
            {title}
          </h3>
        </Link>
        <p className="text-sm text-[var(--muted)] mt-2 truncate">
          {sellerId ? (
            <Link href={`/sellers/${sellerId}`} className="hover:text-[var(--primary)] hover:underline">by {sellerName}</Link>
          ) : (
            `by ${sellerName}`
          )}
        </p>

        <div className="mt-auto pt-4">
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[19px] font-bold tracking-tight text-[var(--ink)]">{formatCents(price)}</span>
                {hasDiscount && (
                  <span className="text-sm text-[var(--muted)] line-through">{formatCents(originalPrice)}</span>
                )}
              </div>
              <div className="mt-1 flex items-center gap-1 text-xs text-[var(--muted)]">
                <Star size={13} className="fill-[var(--accent)] text-[var(--accent)]" aria-hidden="true" />
                <span className="font-semibold text-[var(--ink)]">{rating > 0 ? rating.toFixed(1) : "New"}</span>
                {ratingCount > 0 && <span>({ratingCount})</span>}
              </div>
            </div>
            <button
              onClick={handleAdd}
              className={cn(
                "shrink-0 inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] border transition-colors",
                inCart
                  ? "bg-[var(--primary-soft)] border-[#D3D9F4] text-[var(--primary)]"
                  : "bg-white border-[var(--border)] text-[var(--muted)] hover:text-[var(--primary)] hover:border-[#C9D1F2] hover:bg-[var(--primary-soft)]"
              )}
              aria-label={inCart ? `${title} is in cart` : `Add ${title} to cart`}
              title={inCart ? "In cart" : "Add to cart"}
            >
              <ShoppingBag size={16} />
            </button>
          </div>

          <Link
            href={`/products/${slug}`}
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)] hover:text-[var(--primary-dark)] transition-colors"
          >
            View Details <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
