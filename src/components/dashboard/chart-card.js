export function ChartCard({ title, description, children }) {
  return (
    <section className="surface-card p-5 sm:p-6">
      <h3 className="heading-card text-base">{title}</h3>
      {description && <p className="text-sm text-[var(--muted)] mt-1">{description}</p>}
      <div className="mt-4 h-[260px]">{children}</div>
    </section>
  );
}
