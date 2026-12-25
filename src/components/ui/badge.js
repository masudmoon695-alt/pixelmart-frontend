import { cn } from "@/lib/utils";

const variants = {
  default: "bg-[var(--surface-alt)] text-[var(--ink)] border border-[var(--border)]",
  primary: "bg-[var(--primary-soft)] text-[var(--primary)]",
  accent: "bg-[var(--accent)] text-[var(--ink)]",
  success: "bg-[var(--success-soft)] text-[var(--success)]",
  danger: "bg-[var(--danger-soft)] text-[var(--danger)]",
  warning: "bg-[var(--accent-soft)] text-[var(--ink)]",
  muted: "bg-[#F0F1F5] text-[var(--muted)]",
};

export function Badge({ className, variant = "default", children, ...props }) {
  return (
    <span className={cn("badge", variants[variant] || variants.default, className)} {...props}>
      {children}
    </span>
  );
}

export function StatusBadge({ status }) {
  const s = String(status || "").toLowerCase();
  const map = {
    pending: "warning",
    approved: "success",
    active: "success",
    published: "success",
    paid: "success",
    completed: "success",
    delivered: "success",
    rejected: "danger",
    failed: "danger",
    blocked: "danger",
    cancelled: "muted",
    canceled: "muted",
    archived: "muted",
    draft: "muted",
    refunded: "muted",
    processing: "primary",
  };
  const variant = map[s] || "default";
  const label = String(status || "Unknown").replace(/_/g, " ");
  return <Badge variant={variant} className="capitalize">{label}</Badge>;
}
