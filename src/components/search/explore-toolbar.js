"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { X, ArrowUpDown } from "lucide-react";
import { Select } from "@/components/ui/select";
import { SORT_OPTIONS } from "@/lib/constants";

export function ExploreToolbar({ categories = [], total, showing }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const update = (changes) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(changes).forEach(([k, v]) => {
      const val = String(v ?? "").trim();
      if (val) params.set(k, val);
      else params.delete(k);
    });
    params.set("page", "1");
    router.push(`${pathname}?${params.toString()}`);
  };

  const categoryName = (value) => {
    const found = categories.find((c) => String(c.slug || c._id || c.id || c.name) === value);
    return found?.name || found?.label || value;
  };

  const chips = [];
  const search = searchParams.get("search");
  const category = searchParams.get("category");
  const minPrice = searchParams.get("minPrice");
  const maxPrice = searchParams.get("maxPrice");
  const rating = searchParams.get("rating");
  const fileType = searchParams.get("fileType");

  if (search) chips.push({ key: "search", label: `Search: "${search}"` });
  if (category) chips.push({ key: "category", label: categoryName(category) });
  if (minPrice) chips.push({ key: "minPrice", label: `Min $${minPrice}` });
  if (maxPrice) chips.push({ key: "maxPrice", label: `Max $${maxPrice}` });
  if (rating) chips.push({ key: "rating", label: `${rating}★ and up` });
  if (fileType) chips.push({ key: "fileType", label: fileType.toUpperCase() });

  return (
    <div className="mb-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-[var(--muted)]">
          Showing <span className="font-semibold text-[var(--ink)]">{showing ?? 0}</span>
          {total ? <> of <span className="font-semibold text-[var(--ink)]">{total}</span></> : null} products
          {search ? <> for <span className="font-semibold text-[var(--ink)]">&quot;{search}&quot;</span></> : null}
        </p>

        <div className="hidden lg:flex items-center gap-2">
          <label htmlFor="explore-sort" className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--muted)]">
            <ArrowUpDown size={15} /> Sort
          </label>
          <Select
            id="explore-sort"
            value={searchParams.get("sort") || "newest"}
            onChange={(e) => update({ sort: e.target.value })}
            className="w-[180px]"
          >
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Select>
        </div>
      </div>

      {chips.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <span key={chip.key} className="inline-flex items-center gap-1.5 rounded-full border border-[#D3DAF4] bg-[var(--primary-soft)] py-1 pl-3 pr-1.5 text-xs font-semibold text-[var(--primary)]">
              {chip.label}
              <button
                type="button"
                onClick={() => update({ [chip.key]: "" })}
                className="inline-flex h-5 w-5 items-center justify-center rounded-full hover:bg-[var(--primary)]/15"
                aria-label={`Remove ${chip.label} filter`}
              >
                <X size={12} />
              </button>
            </span>
          ))}
          <button type="button" onClick={() => router.push(pathname)} className="text-xs font-semibold text-[var(--muted)] hover:text-[var(--primary)] underline underline-offset-4 ml-1">
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}
