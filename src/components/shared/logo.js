import Link from "next/link";
import { cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";

export function Logo({ className, showText = true, tone = "dark" }) {
  const textColor = tone === "light" ? "text-white" : "text-[var(--ink)]";
  const subColor = tone === "light" ? "text-white/70" : "text-[var(--muted)]";
  return (
    <Link href="/" className={cn("inline-flex items-center gap-2.5 group", className)} aria-label={`${APP_NAME} home`}>
      <span className="relative inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] bg-[var(--primary)] text-white shadow-[0_1px_2px_rgba(52,71,212,0.2)] overflow-hidden">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
          <path d="M6 7.5C6 6.11929 7.11929 5 8.5 5H14.5C16.9853 5 19 7.01472 19 9.5C19 11.9853 16.9853 14 14.5 14H10V19H6V7.5Z" fill="currentColor" fillOpacity="0.95"/>
          <path d="M10 8.5H14.2C14.7523 8.5 15.2 8.94772 15.2 9.5C15.2 10.0523 14.7523 10.5 14.2 10.5H10V8.5Z" fill="#FFC53D"/>
        </svg>
        <span className="absolute -right-1 -bottom-1 h-4 w-4 rounded-full bg-[var(--accent)]" />
      </span>
      {showText && (
        <span className="flex flex-col leading-none">
          <span className={cn("font-[family-name:var(--font-heading)] text-[20px] font-bold tracking-[-0.02em]", textColor)}>
            Pixel<span className="text-[var(--primary)] group-hover:text-[var(--primary-dark)] transition-colors">Mart</span>
          </span>
          <span className={cn("text-[10px] font-semibold tracking-[0.18em] uppercase mt-1", subColor)}>Digital Marketplace</span>
        </span>
      )}
    </Link>
  );
}
