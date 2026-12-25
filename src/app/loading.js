export default function Loading() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-6">
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="h-10 w-10 rounded-full border-4 border-[var(--border)] border-t-[var(--primary)] animate-spin" aria-hidden="true" />
        <p className="text-sm text-[var(--muted)]" role="status" aria-live="polite">Loading...</p>
      </div>
    </div>
  );
}
