import { cn } from "@/lib/utils";

const FRAMES = [
  { label: "Website template", type: "browser", position: "top-3 left-2 w-[260px] -rotate-2 z-10", order: 1 },
  { label: "UI kit", type: "phone", position: "top-1 right-6 w-[138px] rotate-3 z-20", order: 2 },
  { label: "Source code", type: "code", position: "top-[186px] left-5 w-[248px] rotate-2 z-30", order: 3 },
  { label: "Illustration", type: "artboard", position: "top-[172px] right-3 w-[168px] -rotate-3 z-20", order: 4 },
  { label: "E-book", type: "book", position: "bottom-3 left-[104px] w-[128px] -rotate-[4deg] z-40", order: 5 },
  { label: "Slides", type: "slide", position: "bottom-5 right-5 w-[208px] rotate-2 z-30", order: 6 },
];

function FrameArt({ type }) {
  switch (type) {
    case "browser":
      return (
        <div className="rounded-[8px] border border-[var(--border)] bg-white overflow-hidden">
          <div className="flex items-center gap-1.5 border-b border-[var(--border-soft)] bg-[var(--surface-tint)] px-2.5 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#E2A23B]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#E07A7A]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#5DBA8C]" />
            <span className="ml-2 h-2 flex-1 rounded-full bg-white border border-[var(--border-soft)]" />
          </div>
          <div className="p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="space-y-1.5">
                <div className="h-2 w-24 rounded-full bg-[var(--ink)]" />
                <div className="h-1.5 w-16 rounded-full bg-[#B9C0D6]" />
              </div>
              <div className="h-4 w-10 rounded-[5px] bg-[var(--primary)]" />
            </div>
            <div className="mt-3 h-12 rounded-[6px] bg-[var(--primary-soft)] border border-[#D7DDF7] flex items-end px-2.5 pb-2 gap-1">
              <span className="h-4 w-3 rounded-t-[3px] bg-[var(--primary)]" />
              <span className="h-7 w-3 rounded-t-[3px] bg-[#6B7BE0]" />
              <span className="h-5 w-3 rounded-t-[3px] bg-[var(--accent)]" />
              <span className="h-9 w-3 rounded-t-[3px] bg-[var(--primary)]" />
              <span className="h-6 w-3 rounded-t-[3px] bg-[#6B7BE0]" />
            </div>
            <div className="mt-2.5 grid grid-cols-3 gap-1.5">
              <div className="h-4 rounded-[4px] bg-[var(--surface-alt)]" />
              <div className="h-4 rounded-[4px] bg-[var(--surface-alt)]" />
              <div className="h-4 rounded-[4px] bg-[var(--accent-soft)]" />
            </div>
          </div>
        </div>
      );
    case "phone":
      return (
        <div className="rounded-[18px] bg-[var(--ink)] p-[5px] shadow-inner">
          <div className="rounded-[13px] bg-white overflow-hidden">
            <div className="flex items-center justify-between bg-[var(--primary)] px-2.5 py-1.5">
              <span className="h-1 w-4 rounded-full bg-white/70" />
              <span className="h-1.5 w-6 rounded-full bg-white/90" />
            </div>
            <div className="p-2.5 space-y-2">
              <div className="h-9 rounded-[6px] bg-[var(--primary-soft)] border border-[#D7DDF7] flex items-center px-2 gap-1.5">
                <span className="h-4 w-4 rounded-full bg-[var(--primary)]" />
                <div className="space-y-1 flex-1">
                  <div className="h-1.5 w-12 rounded-full bg-[var(--primary)]/70" />
                  <div className="h-1 w-8 rounded-full bg-[#A6B0E4]" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <div className="h-7 rounded-[5px] border border-[var(--border)] bg-[var(--surface-tint)]" />
                <div className="h-7 rounded-[5px] border border-[var(--border)] bg-[var(--accent-soft)]" />
              </div>
              <div className="h-3 rounded-full bg-[var(--ink)]" />
              <div className="flex justify-center gap-1 pt-0.5">
                <span className="h-1 w-1 rounded-full bg-[var(--primary)]" />
                <span className="h-1 w-1 rounded-full bg-[#C8CEE2]" />
                <span className="h-1 w-1 rounded-full bg-[#C8CEE2]" />
              </div>
            </div>
          </div>
        </div>
      );
    case "code":
      return (
        <div className="rounded-[8px] bg-[var(--ink)] overflow-hidden border border-[#2E3554]">
          <div className="flex items-center gap-1.5 border-b border-white/10 px-2.5 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#E07A7A]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#E2A23B]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#5DBA8C]" />
            <span className="ml-2 text-[7px] font-mono text-white/55">component.tsx</span>
          </div>
          <div className="px-2.5 py-2 space-y-1.5 font-mono text-[7px] leading-none">
            {[
              ["1", "import", "{ Shelf }", "from", "'@/ui'"],
              ["2", "const", "asset =", "await", "load()"],
              ["3", "return", "<Shelf", "items={asset} />"],
              ["4", "// ready to ship", "", ""],
            ].map(([n, a, b, c, d], i) => (
              <div key={n} className="flex items-center gap-1.5">
                <span className="text-white/30 w-2">{n}</span>
                <span className="text-[#9BA9FF]">{a}</span>
                <span className="text-[#FFD77A]">{b}</span>
                <span className="text-[#7FD8AC]">{c}</span>
                <span className="text-white/60">{d}</span>
                {i === 3 && <span className="h-1.5 w-1 bg-white/70" />}
              </div>
            ))}
          </div>
        </div>
      );
    case "artboard":
      return (
        <div className="rounded-[8px] border border-[var(--border)] bg-white p-2">
          <div className="relative aspect-[4/3] rounded-[5px] bg-[#F3F5FC] overflow-hidden">
            <span className="absolute left-1.5 top-1.5 h-2 w-2 border-l border-t border-[#A9B2D2]" />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 border-r border-t border-[#A9B2D2]" />
            <span className="absolute left-1.5 bottom-1.5 h-2 w-2 border-l border-b border-[#A9B2D2]" />
            <span className="absolute right-1.5 bottom-1.5 h-2 w-2 border-r border-b border-[#A9B2D2]" />
            <span className="absolute left-5 top-5 h-10 w-10 rounded-full bg-[var(--primary)]/90" />
            <span className="absolute right-5 top-4 h-9 w-9 rounded-[4px] bg-[var(--accent)] rotate-12" />
            <span className="absolute bottom-3 left-10 h-8 w-16 rounded-t-full bg-[var(--ink)]" />
            <span className="absolute bottom-4 right-4 h-3 w-3 rounded-full bg-[#7FD8AC]" />
          </div>
        </div>
      );
    case "book":
      return (
        <div className="flex rounded-[4px] overflow-hidden shadow-[2px_3px_0_rgba(22,26,46,0.10)]">
          <span className="w-2 bg-[#2637A6]" />
          <div className="flex-1 bg-[var(--primary)] p-3 flex flex-col justify-between min-h-[132px]">
            <span className="h-1.5 w-8 rounded-full bg-[var(--accent)]" />
            <div className="space-y-1.5">
              <div className="h-2.5 w-full rounded-full bg-white/90" />
              <div className="h-2.5 w-4/5 rounded-full bg-white/90" />
              <div className="h-1.5 w-10 rounded-full bg-white/50 mt-2" />
            </div>
            <span className="h-1 w-10 rounded-full bg-white/40" />
          </div>
        </div>
      );
    case "slide":
      return (
        <div className="rounded-[7px] border border-[var(--border)] bg-white p-2.5">
          <div className="aspect-[16/10] rounded-[5px] bg-[var(--surface-tint)] border border-[var(--border-soft)] flex overflow-hidden">
            <span className="w-2 bg-[var(--accent)]" />
            <div className="flex-1 p-2.5 flex flex-col justify-between">
              <div className="space-y-1.5">
                <div className="h-2 w-20 rounded-full bg-[var(--ink)]" />
                <div className="h-1.5 w-14 rounded-full bg-[#A6AEC9]" />
              </div>
              <div className="flex items-end gap-1.5">
                <span className="h-5 w-3 rounded-t-[2px] bg-[var(--primary)]" />
                <span className="h-8 w-3 rounded-t-[2px] bg-[#6B7BE0]" />
                <span className="h-6 w-3 rounded-t-[2px] bg-[var(--accent)]" />
                <span className="h-10 w-3 rounded-t-[2px] bg-[var(--primary)]" />
              </div>
            </div>
          </div>
        </div>
      );
    default:
      return null;
  }
}

function ShelfTile({ label, type, position, order }) {
  return (
    <div
      className="rounded-[var(--radius-control)] border border-[var(--border)] bg-white p-2.5 shadow-[0_8px_20px_rgba(22,26,46,0.06)]"
      style={{ order }}
    >
      <FrameArt type={type} />
      <p className="mt-2 text-[11px] font-semibold text-[var(--muted)] tracking-[0.02em]">{label}</p>
    </div>
  );
}

export function AssetShelf({ className, compact = false }) {
  return (
    <div className={cn("relative", className)} aria-label="Examples of digital asset types available on PixelMart">
      {/* Mobile / tablet: tidy, orderly shelf grid */}
      <div className={cn("grid gap-3", compact ? "grid-cols-2 sm:grid-cols-3 xl:hidden" : "lg:hidden grid-cols-2 sm:grid-cols-3")}>
        {FRAMES.map((frame) => <ShelfTile key={frame.label} {...frame} />)}
      </div>

      {/* Desktop: layered composition — the one bold moment */}
      <div className={cn("hidden relative mx-auto w-full max-w-[560px]", compact ? "xl:block h-[440px]" : "lg:block h-[500px]")}>
        <div className="absolute inset-x-3 inset-y-3 rounded-[24px] bg-white border border-[var(--border)] shadow-[0_12px_40px_rgba(22,26,46,0.06)]" />
        <div className="absolute inset-x-8 top-[44%] h-px bg-[var(--border-soft)]" />
        <div className="absolute inset-x-8 top-[72%] h-px bg-[var(--border-soft)]" />
        <span className="absolute left-7 top-6 text-[10px] font-bold uppercase tracking-[0.18em] text-[#A2AAC4]">Asset types</span>

        {FRAMES.map((frame) => (
          <div
            key={frame.label}
            className={cn("absolute rounded-[var(--radius-control)] border border-[var(--border)] bg-white p-2.5 shadow-[0_10px_24px_rgba(22,26,46,0.09)]", frame.position)}
          >
            <FrameArt type={frame.type} />
            <div className="mt-2 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--primary)]" aria-hidden="true" />
              <span className="text-[10px] font-semibold text-[var(--muted)] tracking-[0.02em]">{frame.label}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
