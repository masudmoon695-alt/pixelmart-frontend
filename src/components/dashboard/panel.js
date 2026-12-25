import { cn } from "@/lib/utils";

export function DashboardPanel({
  title,
  description,
  actions,
  children,
  footer,
  className,
  bodyClassName,
}) {
  return (
    <section className={cn("surface-card overflow-hidden", className)}>
      {(title || description || actions) && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between px-5 sm:px-6 py-4 sm:py-5 border-b border-[var(--border)]">
          <div className="min-w-0">
            {title && <h2 className="heading-card text-lg">{title}</h2>}
            {description && <p className="text-sm text-[var(--muted)] mt-1">{description}</p>}
          </div>
          {actions && <div className="flex items-center gap-2 shrink-0 flex-wrap">{actions}</div>}
        </div>
      )}
      <div className={cn(bodyClassName)}>{children}</div>
      {footer && (
        <div className="px-5 sm:px-6 py-4 border-t border-[var(--border)] flex items-center justify-between gap-3">
          {footer}
        </div>
      )}
    </section>
  );
}
