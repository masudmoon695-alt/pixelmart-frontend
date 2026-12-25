import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-6 py-16">
      <div className="max-w-lg text-center">
        <p className="text-[120px] leading-none font-bold font-[family-name:var(--font-heading)] text-[var(--primary-soft)] select-none">404</p>
        <p className="text-sm font-semibold tracking-[0.12em] uppercase text-[var(--primary)] mb-3 -mt-4">Page not found</p>
        <h1 className="heading-section text-3xl sm:text-4xl mb-4">This shelf is empty.</h1>
        <p className="text-[var(--muted)] mb-8 max-w-md mx-auto">
          The page you&apos;re looking for doesn&apos;t exist or may have been moved. Try browsing our digital products instead.
        </p>
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <Link href="/" className="inline-flex items-center justify-center rounded-[var(--radius-control)] bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-white hover:bg-[var(--primary-dark)] transition-colors">
            Back to home
          </Link>
          <Link href="/products" className="inline-flex items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] bg-white px-5 py-3 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)] transition-colors">
            Explore products
          </Link>
        </div>
      </div>
    </div>
  );
}
