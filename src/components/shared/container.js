import { cn } from "@/lib/utils";

export function Container({ className, children, as: Tag = "div", ...props }) {
  return (
    <Tag className={cn("container-shell", className)} {...props}>
      {children}
    </Tag>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  actions,
  className,
}) {
  const centered = align === "center";
  return (
    <div className={cn("flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-8 sm:mb-10", className)}>
      <div className={cn("flex flex-col max-w-2xl", centered ? "items-center text-center mx-auto sm:mx-0" : "items-start text-left")}>
        {eyebrow ? (
          <span className="eyebrow mb-3">
            <span className="h-px w-5 bg-[var(--primary)]" aria-hidden="true" />
            {eyebrow}
          </span>
        ) : null}
        <h2 className="heading-section text-2xl sm:text-3xl md:text-[2rem]">{title}</h2>
        {description ? <p className="text-[var(--muted)] mt-3 text-base leading-7 max-w-[68ch]">{description}</p> : null}
      </div>
      {actions ? <div className="shrink-0">{actions}</div> : null}
    </div>
  );
}

export function PageHeader({ eyebrow, title, description, actions, children }) {
  return (
    <div className="border-b border-[var(--border)] bg-white/70">
      <Container className="py-10 sm:py-12">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-3xl">
            {eyebrow ? <span className="eyebrow mb-3">{eyebrow}</span> : null}
            <h1 className="heading-display text-3xl sm:text-4xl md:text-5xl">{title}</h1>
            {description ? <p className="mt-4 text-[var(--muted)] text-base sm:text-lg leading-8 max-w-[68ch]">{description}</p> : null}
          </div>
          {actions ? <div className="shrink-0">{actions}</div> : null}
        </div>
        {children ? <div className="mt-8">{children}</div> : null}
      </Container>
    </div>
  );
}
