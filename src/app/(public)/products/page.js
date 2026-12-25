import { Suspense } from "react";
import { Container, PageHeader } from "@/components/shared/container";
import { ExploreFilters } from "@/components/search/explore-filters";
import { ExploreToolbar } from "@/components/search/explore-toolbar";
import { ProductCard } from "@/components/product/product-card";
import { SearchEmptyState, ErrorState } from "@/components/shared/states";
import { serverApi } from "@/lib/api";
import { AiRecommendations } from "@/components/search/ai-recommendations";
import Link from "next/link";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "Explore Products",
  description: "Browse digital products from independent creators. Filter by category, price, rating, and file type.",
};

function getList(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.items)) return data.items;
  if (Array.isArray(data.products)) return data.products;
  return [];
}

function getMeta(res) {
  return res?.meta || res?.pagination || res?.data?.meta || null;
}

function buildQueryString(sp) {
  const params = new URLSearchParams();
  const keys = ["search", "category", "minPrice", "maxPrice", "rating", "fileType", "sort", "page", "limit"];
  for (const k of keys) {
    const v = sp?.[k];
    if (v !== undefined && v !== null && String(v).trim() !== "") params.set(k, String(v));
  }
  if (!params.get("page")) params.set("page", "1");
  if (!params.get("limit")) params.set("limit", "12");
  return params.toString();
}

async function fetchProducts(sp) {
  const qs = buildQueryString(sp);
  const res = await serverApi(`/products?${qs}`, { cache: "no-store" });
  const list = getList(res?.data ?? res);
  const meta = getMeta(res) || { page: Number(sp?.page || 1), totalPages: 1, total: list.length };
  return { list, meta };
}

async function fetchCategories() {
  try {
    const res = await serverApi("/categories", { next: { revalidate: 300 } });
    const data = res?.data ?? res;
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.categories)) return data.categories;
    return [];
  } catch {
    return [];
  }
}

function Pagination({ meta, searchParams }) {
  const page = Number(meta?.page || searchParams?.page || 1);
  const totalPages = Number(meta?.totalPages || meta?.pages || 1);
  if (totalPages <= 1) return null;

  const makeHref = (p) => {
    const params = new URLSearchParams();
    Object.entries(searchParams || {}).forEach(([k, v]) => { if (v != null && v !== "") params.set(k, String(v)); });
    params.set("page", String(p));
    return `/products?${params.toString()}`;
  };

  const pages = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, page + 2);
  for (let i = start; i <= end; i++) pages.push(i);

  const base = "inline-flex h-10 items-center justify-center rounded-[var(--radius-control)] border text-sm font-semibold transition-colors";
  const idle = "border-[var(--border)] bg-white text-[var(--ink)] hover:bg-[var(--surface-tint)] hover:border-[#C9D1EE]";
  const disabled = "pointer-events-none opacity-50 border-[var(--border)] text-[var(--muted)]";

  return (
    <nav className="mt-10 flex items-center justify-center gap-2 flex-wrap" aria-label="Pagination">
      <Link href={makeHref(Math.max(1, page - 1))} aria-disabled={page <= 1} className={cn(base, "px-4", page <= 1 ? disabled : idle)}>
        Previous
      </Link>
      {start > 1 && <Link href={makeHref(1)} className={cn(base, "w-10", idle)}>1</Link>}
      {start > 2 && <span className="px-1 text-[var(--muted)]">…</span>}
      {pages.map((p) => (
        <Link key={p} href={makeHref(p)} aria-current={p === page ? "page" : undefined} className={cn(base, "w-10", p === page ? "bg-[var(--primary)] border-[var(--primary)] text-white" : idle)}>
          {p}
        </Link>
      ))}
      {end < totalPages - 1 && <span className="px-1 text-[var(--muted)]">…</span>}
      {end < totalPages && <Link href={makeHref(totalPages)} className={cn(base, "w-10", idle)}>{totalPages}</Link>}
      <Link href={makeHref(Math.min(totalPages, page + 1))} aria-disabled={page >= totalPages} className={cn(base, "px-4", page >= totalPages ? disabled : idle)}>
        Next
      </Link>
    </nav>
  );
}

export default async function ProductsPage({ searchParams }) {
  const sp = await searchParams;
  const [productsResult, categories] = await Promise.all([
    fetchProducts(sp).catch((e) => ({ error: e })),
    fetchCategories(),
  ]);

  const error = productsResult?.error;
  const list = productsResult?.list || [];
  const meta = productsResult?.meta || { page: 1, totalPages: 1, total: 0 };
  const activeQuery = sp?.search || "";

  return (
    <div className="pb-24 lg:pb-0">
      <PageHeader
        eyebrow="Marketplace"
        title="Explore digital products"
        description="Find templates, UI kits, code, illustrations, and more — built by independent creators."
      />
      <Container className="py-8 sm:py-10">
        <AiRecommendations />

        <div className="flex flex-col lg:flex-row gap-8">
          <Suspense fallback={<div className="hidden lg:block w-[272px] shrink-0"><div className="h-[540px] rounded-[var(--radius-card)] skeleton" /></div>}>
            <ExploreFilters categories={categories} />
          </Suspense>

          <div className="flex-1 min-w-0">
            <Suspense fallback={null}>
              <ExploreToolbar categories={categories} total={meta?.total} showing={error ? 0 : list.length} />
            </Suspense>

            {error ? (
              <ErrorState message={error.message || "Please try again."} />
            ) : list.length === 0 ? (
              <SearchEmptyState query={activeQuery} />
            ) : (
              <>
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {list.map((p) => <ProductCard key={p._id || p.id || p.slug} product={p} />)}
                </div>
                <Pagination meta={meta} searchParams={sp || {}} />
              </>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
}
