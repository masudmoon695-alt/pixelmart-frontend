import * as React from "react";
import { cn } from "@/lib/utils";

const Select = React.forwardRef(function Select({ className, children, ...props }, ref) {
  return (
    <select
      ref={ref}
      className={cn(
        "flex h-11 w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-white px-3.5 py-2 text-sm text-[var(--ink)] shadow-[0_1px_0_rgba(22,26,46,0.02)] transition-colors hover:border-[#C9D1EE] focus-visible:outline-none focus-visible:border-[var(--primary)] focus-visible:ring-2 focus-visible:ring-[var(--primary)]/25 disabled:cursor-not-allowed disabled:opacity-60",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
});

export { Select };
