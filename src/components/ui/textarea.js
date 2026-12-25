import * as React from "react";
import { cn } from "@/lib/utils";

const Textarea = React.forwardRef(function Textarea({ className, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={cn(
        "flex min-h-[120px] w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-white px-3.5 py-3 text-sm text-[var(--ink)] shadow-[0_1px_0_rgba(22,26,46,0.02)] transition-colors hover:border-[#C9D1EE] placeholder:text-[#767D96] focus-visible:outline-none focus-visible:border-[var(--primary)] focus-visible:ring-2 focus-visible:ring-[var(--primary)]/25 disabled:cursor-not-allowed disabled:opacity-60 resize-y",
        className
      )}
      {...props}
    />
  );
});

export { Textarea };
