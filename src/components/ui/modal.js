"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export function Modal({ open, onClose, title, description, children, className, maxWidth = "max-w-lg" }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === "Escape") onClose?.(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-[var(--ink)]/40" onClick={onClose} aria-hidden="true" />
      <div className={cn("relative w-full rounded-[var(--radius-card)] border border-[var(--border)] bg-white shadow-[0_16px_40px_rgba(22,26,46,0.16)]", maxWidth, className)}>
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[var(--border)]">
          <div>
            <h2 className="heading-card text-xl">{title}</h2>
            {description ? <p className="text-sm text-[var(--muted)] mt-1">{description}</p> : null}
          </div>
          <button onClick={onClose} className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] text-[var(--muted)] hover:bg-[var(--surface-alt)] hover:text-[var(--ink)]" aria-label="Close dialog">
            <X size={18} />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}
