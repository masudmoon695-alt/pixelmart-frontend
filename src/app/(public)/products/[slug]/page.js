import { notFound } from "next/navigation";
import Link from "next/link";
import { Container } from "@/components/shared/container";
import { serverApi } from "@/lib/api";
import { formatCents, formatDate, formatBytes } from "@/lib/format";
import { Avatar } from "@/components/shared/avatar";
import { Rating } from "@/components/shared/rating";
import { Badge } from "@/components/ui/badge";
import { ProductActions } from "@/components/product/product-actions";
import { ProductGallery } from "@/components/product/product-gallery";
import { MobileBuyBar } from "@/components/product/mobile-buy-bar";
import { ProductReviews } from "@/components/product/product-reviews";
import { Calendar, FileType, HardDrive, Tag, ChevronRight, ShieldCheck, Download, ArrowUpRight } from "lucide-react";

async function getProduct(slug) {
  try {
    const res = await serverApi(`/products/${encodeURIComponent(slug)}`, { cache: "no-store" });
    return res?.data ?? res;
  } catch {
    return null;
  }
}

async function getReviews(productId) {
  try {
    const res = await serverApi(`/products/${encodeURIComponent(productId)}/reviews`, { cache: "no-store" });
    const data = res?.data ?? res;
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.reviews)) return data.reviews;
    if (Array.isArray(data?.items)) return data.items;
    return [];
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Product not found" };
  const name = product.name || product.title || "Product";
  const desc = product.shortDescription || product.description || "View product details on PixelMart.";
  return {
    title: name,
    description: desc,
    openGraph: { title: name, description: desc, images: product.thumbnail ? [product.thumbnail] : [] },
  };
}

export default async function ProductDetailPage({ params }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const id = product._id || product.id;
  const name = product.name || product.title || "Untitled product";
  const category = product.category?.name || product.categoryName || product.category || "Digital asset";
  const categoryLabel = typeof category === "object" ? category?.name || "Digital asset" : category;
  const seller = product.seller || {};
  const sellerId = seller._id || seller.id || product.sellerId;
  const sellerName = seller.name || product.sellerName || "Creator";
  const price = product.discountPrice ?? product.price ?? 0;
  const originalPrice = product.price ?? 0;
  const hasDiscount = product.discountPrice != null && Number(product.discountPrice) < Number(product.price);
  const rating = Number(product.ratingAvg ?? product.averageRating ?? product.rating ?? 0);
  const ratingCount = Number(product.ratingCount ?? product.reviewCount ?? product.ratingsCount ?? 0);
  const thumbnail = product.thumbnail || product.thumbnailUrl || product.image || "";
  const previews = Array.isArray(product.previewImages) ? product.previewImages : (Array.isArray(product.images) ? product.images : []);
  const allImages = [thumbnail, ...previews].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i);
  const tags = Array.isArray(product.tags) ? product.tags : [];
  const fileType = product.fileType || product.format || "—";
  const fileSize = product.fileSize ? (typeof product.fileSize === "number" ? formatBytes(product.fileSize) : product.fileSize) : "—";
  const updatedAt = product.updatedAt || product.createdAt;

  const reviews = await getReviews(id);

  return (
    <div className="pb-32 lg:pb-16">
      {/* Breadcrumb */}
      <div className="border-b border-[var(--border)] bg-white">
        <Container className="py-4">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-[var(--muted)] flex-wrap">
            <Link href="/" className="hover:text-[var(--ink)]">Home</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <Link href="/products" className="hover:text-[var(--ink)]">Products</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span className="text-[var(--ink)] font-medium truncate max-w-[260px]">{name}</span>
          </nav>
        </Container>
      </div>

      <Container className="py-8 sm:py-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: gallery + descriptions + reviews */}
          <div className="lg:col-span-7 min-w-0 space-y-8">
            <ProductGallery images={allImages} name={name} />

            <section className="surface-card p-6 sm:p-7">
              <h2 className="heading-section text-xl mb-4">About this product</h2>
              {product.shortDescription && (
                <p className="text-[var(--ink)] font-medium text-base leading-8 mb-4">{product.shortDescription}</p>
              )}
              <div className="text-[var(--muted)] leading-8 whitespace-pre-line max-w-[70ch]">
                {product.description || product.fullDescription || "No description provided."}
              </div>
              {tags.length > 0 && (
                <div className="mt-6 pt-5 border-t border-[var(--border-soft)]">
                  <p className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)] mb-3"><Tag size={15} className="text-[var(--primary)]" /> Tags</p>
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <span key={tag} className="badge bg-[var(--surface-alt)] border border-[var(--border)] text-[var(--muted)]">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>

            <ProductReviews productId={id} sellerId={sellerId} initialReviews={reviews} />
          </div>

          {/* Right: sticky purchase panel */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-[88px] space-y-5">
              <div className="surface-card p-6 sm:p-7">
                <div className="flex items-center gap-2 flex-wrap mb-3">
                  <span className="eyebrow">{categoryLabel}</span>
                  {product.status && <Badge variant={product.status === "approved" || product.status === "published" ? "success" : "muted"} className="capitalize">{product.status}</Badge>}
                </div>
                <h1 className="heading-display text-2xl sm:text-3xl lg:text-[2.1rem]">{name}</h1>

                <div className="mt-4 flex items-center gap-3 flex-wrap">
                  <Rating value={rating} count={ratingCount} />
                  {sellerId && (
                    <Link href={`/sellers/${sellerId}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)] hover:underline">
                      by {sellerName} <ArrowUpRight size={14} />
                    </Link>
                  )}
                </div>

                <div className="mt-6 flex items-end gap-3 flex-wrap">
                  <span className="text-3xl font-bold tracking-tight text-[var(--ink)]">{formatCents(price)}</span>
                  {hasDiscount && (
                    <>
                      <span className="text-lg text-[var(--muted)] line-through mb-0.5">{formatCents(originalPrice)}</span>
                      <span className="badge bg-[var(--accent)] text-[var(--ink)] font-bold mb-1">
                        Save {Math.round(((originalPrice - price) / originalPrice) * 100)}%
                      </span>
                    </>
                  )}
                </div>

                <div className="mt-6 hidden lg:block">
                  <ProductActions product={{ ...product, _id: id }} />
                </div>

                <div className="mt-5 pt-4 border-t border-[var(--border-soft)] space-y-2 text-xs text-[var(--muted)]">
                  <p className="flex items-center gap-2"><ShieldCheck size={15} className="text-[var(--success)]" /> Secure checkout via Stripe</p>
                  <p className="flex items-center gap-2"><Download size={15} className="text-[var(--primary)]" /> Instant download after payment is confirmed</p>
                </div>
              </div>

              <div className="surface-card p-6">
                <h2 className="heading-card text-base mb-4">Product details</h2>
                <dl className="space-y-3 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="flex items-center gap-2 text-[var(--muted)]"><FileType size={15} /> File type</dt>
                    <dd className="font-semibold text-[var(--ink)] uppercase">{fileType}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="flex items-center gap-2 text-[var(--muted)]"><HardDrive size={15} /> File size</dt>
                    <dd className="font-semibold text-[var(--ink)]">{fileSize}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="flex items-center gap-2 text-[var(--muted)]"><Calendar size={15} /> Last updated</dt>
                    <dd className="font-semibold text-[var(--ink)]">{formatDate(updatedAt)}</dd>
                  </div>
                </dl>
                {tags.length > 0 && (
                  <div className="mt-5 pt-4 border-t border-[var(--border-soft)]">
                    <p className="flex items-center gap-2 text-sm text-[var(--muted)] mb-3"><Tag size={15} /> Tags</p>
                    <div className="flex flex-wrap gap-2">
                      {tags.map((tag) => (
                        <span key={tag} className="badge bg-[var(--surface-alt)] border border-[var(--border)] text-[var(--muted)]">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="surface-card p-6">
                <h2 className="heading-card text-base mb-4">Creator</h2>
                <Link href={sellerId ? `/sellers/${sellerId}` : "#"} className="flex items-center gap-3 group">
                  <Avatar src={seller.image || seller.avatar} name={sellerName} size="lg" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-[var(--ink)] group-hover:text-[var(--primary)] transition-colors truncate">{sellerName}</p>
                    <p className="text-sm text-[var(--muted)] inline-flex items-center gap-1">View creator profile <ArrowUpRight size={13} /></p>
                  </div>
                </Link>
                {seller.bio && <p className="mt-4 text-sm text-[var(--muted)] leading-7 line-clamp-3">{seller.bio}</p>}
              </div>
            </div>
          </div>
        </div>
      </Container>

      <MobileBuyBar product={{ ...product, _id: id }} price={price} originalPrice={originalPrice} hasDiscount={hasDiscount} />
    </div>
  );
}
