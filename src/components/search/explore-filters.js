"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { CATEGORIES_FALLBACK, FILE_TYPES, SORT_OPTIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function ExploreFilters({ categories = [] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");

  const toCents = (value) => {
    const raw = String(value ?? "").trim();
    if (!raw) return "";
    const n = Number(raw);
    if (!Number.isFinite(n) || n < 0) return "";
    return String(Math.round(n * 100));
  };

  const fromCents = (value) => {
    const raw = String(value ?? "").trim();
    if (!raw) return "";
    const n = Number(raw);
    if (!Number.isFinite(n) || n < 0) return "";
    return String(n / 100);
  };

  const [minPriceInput, setMinPriceInput] = useState(fromCents(searchParams.get("minPrice")));
  const [maxPriceInput, setMaxPriceInput] = useState(fromCents(searchParams.get("maxPrice")));
  const [rating, setRating] = useState(searchParams.get("rating") || "");
  const [fileType, setFileType] = useState(searchParams.get("fileType") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");

  // Sync local state when URL changes externally (back/forward)
  useEffect(() => {
    setSearch(searchParams.get("search") || "");
    setCategory(searchParams.get("category") || "");
    setMinPriceInput(fromCents(searchParams.get("minPrice")));
    setMaxPriceInput(fromCents(searchParams.get("maxPrice")));
    setRating(searchParams.get("rating") || "");
    setFileType(searchParams.get("fileType") || "");
    setSort(searchParams.get("sort") || "newest");
  }, [searchParams]);

  const apply = (overrides = {}, opts = { resetPage: true }) => {
    const params = new URLSearchParams(searchParams.toString());
    const next = {
      search,
      category,
      minPrice: toCents(minPriceInput),
      maxPrice: toCents(maxPriceInput),
      rating,
      fileType,
      sort,
      ...overrides,
    };
    Object.entries(next).forEach(([k, v]) => {
      const val = String(v ?? "").trim();
      if (val) params.set(k, val);
      else params.delete(k);
    });
    if (opts.resetPage) params.set("page", "1");
    router.push(`${pathname}?${params.toString()}`);
  };

  // Debounce search typing
  useEffect(() => {
    const current = searchParams.get("search") || "";
    if (search === current) return;
    const t = setTimeout(() => {
      apply({ search }, { resetPage: true });
    }, 450);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  // Lock body scroll while the mobile bottom sheet is open
  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [mobileOpen]);

  const clearAll = () => {
    router.push(pathname);
    setMobileOpen(false);
  };

  const categoryOptions = (categories && categories.length ? categories : CATEGORIES_FALLBACK.map((n) => ({ name: n, slug: n }))).map((c) => ({
    value: c.slug || c._id || c.id || c.name,
    label: c.name || c.label || c.slug,
  }));

  const activeCount = [searchParams.get("search"), searchParams.get("category"), searchParams.get("minPrice"), searchParams.get("maxPrice"), searchParams.get("rating"), searchParams.get("fileType")].filter(Boolean).length;

  const controls = (
    <div className="space-y-5">
      <div>
        <label className="field-label" htmlFor="explore-search">Search</label>
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)] pointer-events-none" />
          <Input id="explore-search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name, creator, software..." className="pl-10" />
        </div>
      </div>

      <div>
        <label className="field-label" htmlFor="explore-category">Category</label>
        <Select id="explore-category" value={category} onChange={(e) => { setCategory(e.target.value); apply({ category: e.target.value }); }}>
          <option value="">All categories</option>
          {categoryOptions.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="field-label" htmlFor="minPrice">Min price</label>
          <Input id="minPrice" type="number" min="0" step="0.01" inputMode="decimal" value={minPriceInput} onChange={(e) => setMinPriceInput(e.target.value)} onBlur={() => apply()} placeholder="0" />
        </div>
        <div>
          <label className="field-label" htmlFor="maxPrice">Max price</label>
          <Input id="maxPrice" type="number" min="0" step="0.01" inputMode="decimal" value={maxPriceInput} onChange={(e) => setMaxPriceInput(e.target.value)} onBlur={() => apply()} placeholder="Any" />
        </div>
      </div>

      <div>
        <label className="field-label" htmlFor="rating">Minimum rating</label>
        <Select id="rating" value={rating} onChange={(e) => { setRating(e.target.value); apply({ rating: e.target.value }); }}>
          <option value="">Any rating</option>
          <option value="4">4★ and up</option>
          <option value="3">3★ and up</option>
          <option value="2">2★ and up</option>
        </Select>
      </div>

      <div>
        <label className="field-label" htmlFor="fileType">File type</label>
        <Select id="fileType" value={fileType} onChange={(e) => { setFileType(e.target.value); apply({ fileType: e.target.value }); }}>
          <option value="">All file types</option>
          {FILE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </Select>
      </div>

      <div className="pt-1">
        <Button variant="outline" className="w-full" onClick={clearAll}>Clear filters</Button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile bottom sheet trigger */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[var(--border)] bg-white/95 backdrop-blur-sm px-4 py-3 shadow-[0_-6px_24px_rgba(22,26,46,0.08)]">
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={() => setMobileOpen(true)} className="gap-2 flex-1">
            <SlidersHorizontal size={16} />
            Filters {activeCount > 0 ? <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--primary)] px-1 text-[10px] font-bold text-white">{activeCount}</span> : null}
          </Button>
          <div className="min-w-[150px]">
            <Select value={sort} onChange={(e) => { setSort(e.target.value); apply({ sort: e.target.value }); }} aria-label="Sort products">
              {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </Select>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex items-end" role="dialog" aria-modal="true" aria-label="Filter products">
          <button type="button" className="absolute inset-0 bg-[var(--ink)]/45" onClick={() => setMobileOpen(false)} aria-label="Close filters" />
          <div className="relative w-full max-h-[85vh] overflow-y-auto rounded-t-[20px] bg-white p-5 pb-8 shadow-[0_-12px_40px_rgba(22,26,46,0.16)]">
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[var(--border)]" aria-hidden="true" />
            <div className="flex items-center justify-between mb-5">
              <h2 className="heading-card text-lg">Filters</h2>
              <button onClick={() => setMobileOpen(false)} className="h-9 w-9 inline-flex items-center justify-center rounded-[var(--radius-control)] hover:bg-[var(--surface-alt)]" aria-label="Close filters"><X size={18} /></button>
            </div>
            {controls}
            <Button className="w-full mt-4" onClick={() => { apply(); setMobileOpen(false); }}>Show results</Button>
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-[272px] shrink-0">
        <div className="sticky top-[88px] rounded-[var(--radius-card)] border border-[var(--border)] bg-white p-5">
          <div className="flex items-center justify-between pb-4 mb-5 border-b border-[var(--border-soft)]">
            <h2 className="heading-card text-lg flex items-center gap-2">
              <SlidersHorizontal size={17} className="text-[var(--primary)]" />
              Filters
            </h2>
            {activeCount > 0 && <button onClick={clearAll} className="text-xs font-semibold text-[var(--primary)] hover:underline">Clear all</button>}
          </div>
          {controls}
        </div>
      </aside>
    </>
  );
}
