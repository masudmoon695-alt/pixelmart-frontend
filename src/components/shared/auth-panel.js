import { ShieldCheck, Download, BadgeCheck } from "lucide-react";
import { AssetShelf } from "@/components/shared/asset-shelf";

const POINTS = [
  { icon: ShieldCheck, text: "Secure checkout through Stripe" },
  { icon: Download, text: "Instant access to your downloads" },
  { icon: BadgeCheck, text: "Verified purchase-based reviews" },
];

export function AuthPanel({ title = "A shelf built for digital work.", subtitle = "Templates, UI kits, code, illustrations, and more — organised so you can find what you need." }) {
  return (
    <aside className="hidden lg:flex flex-col justify-between bg-[var(--ink)] text-white p-10 xl:p-14 relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{ backgroundImage: "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)", backgroundSize: "48px 48px" }}
        aria-hidden="true"
      />
      <div className="relative max-w-lg">
        <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[var(--accent)]">
          <span className="h-px w-5 bg-[var(--accent)]" />
          PixelMart
        </span>
        <h2 className="heading-display text-3xl xl:text-4xl text-white mt-4">{title}</h2>
        <p className="mt-3 text-white/75 leading-7 text-base">{subtitle}</p>
      </div>

      <div className="relative my-8">
        <AssetShelf compact />
      </div>

      <div className="relative grid gap-3">
        {POINTS.map((p) => (
          <div key={p.text} className="flex items-center gap-3 text-sm text-white/80">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] bg-white/10 text-[var(--accent)] shrink-0">
              <p.icon size={16} />
            </span>
            {p.text}
          </div>
        ))}
      </div>
    </aside>
  );
}
