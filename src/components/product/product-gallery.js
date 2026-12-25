"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";

export function ProductGallery({ images = [], name = "Product" }) {
  const [active, setActive] = useState(0);
  const list = images.filter(Boolean);
  const current = list[active] || list[0] || "";

  return (
    <div>
      <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-white overflow-hidden">
        <div className="aspect-[4/3] bg-[var(--surface-alt)]">
          {current ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={current} alt={`${name} preview ${active + 1}`} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-[var(--muted)] gap-2">
              <ImageOff size={30} className="text-[#A2AAC4]" />
              <p className="text-sm">No preview available</p>
            </div>
          )}
        </div>
      </div>

      {list.length > 1 && (
        <div className="mt-4 flex gap-3 overflow-x-auto pb-1" role="group" aria-label={`${name} preview images`}>
          {list.map((img, i) => (
            <button
              key={`${img}-${i}`}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show preview ${i + 1}`}
              aria-pressed={active === i}
              className={cn(
                "shrink-0 w-20 h-20 sm:w-24 sm:h-24 rounded-[var(--radius-control)] border-2 bg-white overflow-hidden transition-colors",
                active === i ? "border-[var(--primary)]" : "border-[var(--border)] hover:border-[#B9C3EC]"
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img} alt="" className="w-full h-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
