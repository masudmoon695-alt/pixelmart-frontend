import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function Rating({ value = 0, count, showValue = true, size = 14, className }) {
  const v = Math.max(0, Math.min(5, Number(value) || 0));
  return (
    <div className={cn("inline-flex items-center gap-1.5", className)} aria-label={`Rating ${v.toFixed(1)} out of 5`}>
      <div className="flex items-center gap-0.5 text-[var(--accent)]">
        {Array.from({ length: 5 }).map((_, i) => {
          const filled = i + 1 <= Math.round(v);
          return (
            <Star
              key={i}
              size={size}
              className={filled ? "fill-current" : "fill-transparent text-[var(--border)]"}
            />
          );
        })}
      </div>
      {showValue && <span className="text-sm font-medium text-[var(--ink)]">{v.toFixed(1)}</span>}
      {typeof count === "number" && <span className="text-sm text-[var(--muted)]">({count})</span>}
    </div>
  );
}
