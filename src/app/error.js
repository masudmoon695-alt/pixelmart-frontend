"use client";

import Link from "next/link";

export default function Error({ error, reset }) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-6 py-16">
      <div className="max-w-lg text-center">
        <p className="text-sm font-semibold tracking-[0.12em] uppercase text-[var(--primary)] mb-3">Something went wrong</p>
        <h1 className="heading-section text-3xl sm:text-4xl mb-4">We couldn&apos;t load this page.</h1>
        <p className="text-[var(--muted)] mb-8">
          {error?.message || "An unexpected error occurred. Please try again."}
        </p>
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <button
            onClick={() => reset()}
            className="inline-flex items-center justify-center rounded-[var(--radius-control)] bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-white hover:bg-[var(--primary-dark)] transition-colors"
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] bg-white px-5 py-3 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)] transition-colors"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}
