import { cn } from "@/lib/utils";

const iconTones = {
  default: "bg-[var(--surface-alt)] text-[var(--ink)]",
  primary: "bg-[var(--primary-soft)] text-[var(--primary)]",
  accent: "bg-[var(--accent-soft)] text-[var(--ink)]",
  success: "bg-[var(--success-soft)] text-[var(--success)]",
};

export function StatCard({ icon: Icon, label, value, hint, tone = "default", className }) {
  return (
    <div className={cn("surface-card p-5 transition-colors hover:border-[#C9D1EE]", className)}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">{label}</p>
          <p className="mt-2 font-[family-name:var(--font-heading)] text-2xl font-bold tracking-tight text-[var(--ink)] break-words">{value}</p>
          {hint ? <p className="mt-1 text-xs text-[var(--muted)]">{hint}</p> : null}
        </div>
        {Icon && (
          <div className={cn("h-10 w-10 rounded-[var(--radius-control)] flex items-center justify-center shrink-0", iconTones[tone] || iconTones.default)}>
            <Icon size={19} />
          </div>
        )}
      </div>
    </div>
  );
}
