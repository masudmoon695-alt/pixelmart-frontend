import { PackageOpen, AlertCircle, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Spinner({ className = "h-9 w-9" }) {
  return (
    <div
      className={`${className} rounded-full border-4 border-[var(--border)] border-t-[var(--primary)] animate-spin motion-reduce:animate-none`}
      role="status"
      aria-live="polite"
    />
  );
}

export function LoadingState({ label = "Loading...", className }) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-3 py-12 text-center", className)} role="status" aria-live="polite">
      <Spinner />
      {label ? <p className="text-sm text-[var(--muted)]">{label}</p> : null}
    </div>
  );
}

export function EmptyState({ icon: Icon = PackageOpen, title, description, action, className }) {
  return (
    <div className={cn("rounded-[var(--radius-card)] border border-dashed border-[var(--border)] bg-white px-6 py-16 text-center", className)}>
      <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--primary-soft)] text-[var(--primary)]">
        <Icon size={26} strokeWidth={1.8} />
      </div>
      <h3 className="heading-card text-xl">{title}</h3>
      {description ? <p className="mt-2 text-sm text-[var(--muted)] max-w-md mx-auto leading-7">{description}</p> : null}
      {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function ErrorState({ title = "Could not load data", message, onRetry, className }) {
  return (
    <div className={cn("rounded-[var(--radius-card)] border border-[var(--danger-soft)] bg-[var(--danger-soft)] px-6 py-12 text-center", className)}>
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--danger-soft)] text-[var(--danger)]">
        <AlertCircle size={22} />
      </div>
      <h3 className="heading-card text-lg">{title}</h3>
      {message ? <p className="mt-2 text-sm text-[var(--muted)] max-w-md mx-auto">{message}</p> : null}
      {onRetry ? <div className="mt-5"><Button variant="outline" onClick={onRetry}>Try again</Button></div> : null}
    </div>
  );
}

export function SearchEmptyState({ query, onReset }) {
  return (
    <EmptyState
      icon={SearchX}
      title="No results found"
      description={query ? `We couldn't find anything matching "${query}". Try a different keyword or adjust your filters.` : "No items match your current filters."}
      action={onReset ? <Button variant="outline" onClick={onReset}>Clear filters</Button> : null}
    />
  );
}
