import { CheckCircle2, XCircle, Ban, Clock, Loader2, ShieldX } from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS_STYLES = {
  success: {
    icon: CheckCircle2,
    iconClass: "bg-[var(--success-soft)] text-[var(--success)]",
    barClass: "bg-[var(--success)]",
    eyebrow: "Payment confirmed",
  },
  failed: {
    icon: XCircle,
    iconClass: "bg-[var(--danger-soft)] text-[var(--danger)]",
    barClass: "bg-[var(--danger)]",
    eyebrow: "Payment issue",
  },
  cancelled: {
    icon: Ban,
    iconClass: "bg-[var(--surface-alt)] text-[var(--muted)]",
    barClass: "bg-[#B8BFD6]",
    eyebrow: "Checkout cancelled",
  },
  pending: {
    icon: Clock,
    iconClass: "bg-[var(--accent-soft)] text-[var(--ink)]",
    barClass: "bg-[var(--accent)]",
    eyebrow: "Awaiting confirmation",
  },
  loading: {
    icon: Loader2,
    iconClass: "bg-[var(--primary-soft)] text-[var(--primary)]",
    barClass: "bg-[var(--primary)]",
    eyebrow: "Verifying",
  },
  denial: {
    icon: ShieldX,
    iconClass: "bg-[var(--accent-soft)] text-[var(--ink)]",
    barClass: "bg-[var(--accent)]",
    eyebrow: "Access",
  },
};

export function PaymentStatus({ status = "loading", title, description, actions, note, className }) {
  const config = STATUS_STYLES[status] || STATUS_STYLES.loading;
  const Icon = config.icon;

  return (
    <div className={cn("py-14 sm:py-20", className)}>
      <div className="surface-card relative max-w-xl mx-auto overflow-hidden p-8 sm:p-10 text-center">
        <div className={cn("absolute inset-x-0 top-0 h-1", config.barClass)} aria-hidden="true" />
        <div className={cn("mx-auto h-16 w-16 rounded-full flex items-center justify-center", config.iconClass)}>
          <Icon size={30} className={status === "loading" ? "animate-spin" : ""} />
        </div>
        <p className="eyebrow mt-6 justify-center">{config.eyebrow}</p>
        <h1 className="heading-display text-2xl sm:text-3xl mt-3">{title}</h1>
        {description && <p className="mt-3 text-[var(--muted)] leading-7 max-w-[52ch] mx-auto">{description}</p>}
        {note && <p className="mt-3 text-xs text-[var(--muted)]">{note}</p>}
        {actions && <div className="mt-8 flex items-center justify-center gap-3 flex-wrap">{actions}</div>}
      </div>
    </div>
  );
}
