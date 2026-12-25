"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Container, SectionHeading } from "@/components/shared/container";
import { Avatar } from "@/components/shared/avatar";
import { ProductCard } from "@/components/product/product-card";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { Skeleton, ProductCardSkeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";

function getList(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.items)) return data.items;
  if (Array.isArray(data.products)) return data.products;
  return [];
}

export default function SellerProfilePage() {
  const { id } = useParams();
  const [seller, setSeller] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const res = await api.get(`/sellers/${id}`);
        const data = res?.data ?? res;
        if (!mounted) return;
        if (data?.seller) {
          setSeller(data.seller);
          setProducts(getList(data.products || data.items || []));
        } else {
          setSeller(data);
          setProducts(getList(data?.products || []));
        }
      } catch (e) {
        if (mounted) setError(e.message || "Could not load seller profile.");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    if (id) load();
    return () => { mounted = false; };
  }, [id]);

  return (
    <div>
      <div className="border-b border-[var(--border)] bg-white">
        <Container className="py-10 sm:py-12">
          {loading ? (
            <div className="flex items-center gap-4">
              <Skeleton className="h-16 w-16 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-4 w-64" />
              </div>
            </div>
          ) : error ? null : seller ? (
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <Avatar src={seller.image || seller.avatar} name={seller.name || "Seller"} size="xl" />
              <div>
                <span className="eyebrow mb-2">Creator profile</span>
                <h1 className="heading-display text-3xl sm:text-4xl">{seller.name || "Seller"}</h1>
                {seller.bio && <p className="mt-2 text-[var(--muted)] max-w-2xl leading-7">{seller.bio}</p>}
                <p className="mt-3 text-sm text-[var(--muted)]">
                  {seller.productCount ?? seller.publishedCount ?? products.length} published {(seller.productCount ?? seller.publishedCount ?? products.length) === 1 ? "product" : "products"}
                </p>
              </div>
            </div>
          ) : null}
        </Container>
      </div>

      <Container className="py-10 sm:py-12">
        <SectionHeading
          eyebrow="Catalog"
          title="Products by this creator"
          actions={<Link href="/products" className="text-sm font-semibold text-[var(--primary)] hover:underline">Browse all products</Link>}
        />

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[...Array(4)].map((_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={() => window.location.reload()} />
        ) : products.length === 0 ? (
          <EmptyState title="No products yet" description="This creator hasn't published any products yet." />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((p) => <ProductCard key={p._id || p.id || p.slug} product={p} />)}
          </div>
        )}
      </Container>
    </div>
  );
}
