import { cn } from "@/lib/utils";

const sizeMap = {
  sm: "h-7 w-7 text-[11px]",
  md: "h-9 w-9 text-sm",
  lg: "h-12 w-12 text-base",
  xl: "h-16 w-16 text-lg",
};

export function Avatar({ src, name, size = "md", className }) {
  const initials = String(name || "U")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
  const sizeClass = sizeMap[size] || sizeMap.md;

  if (src) {
    return (
      <img
        src={src}
        alt={name ? `${name} avatar` : "User avatar"}
        className={cn("rounded-full object-cover bg-[var(--surface-alt)] border border-[var(--border)]", sizeClass, className)}
      />
    );
  }
  return (
    <div
      className={cn(
        "rounded-full bg-[var(--primary-soft)] text-[var(--primary)] border border-[var(--border)] flex items-center justify-center font-semibold",
        sizeClass,
        className
      )}
      aria-label={name ? `${name} avatar` : "User avatar"}
    >
      {initials || "U"}
    </div>
  );
}
