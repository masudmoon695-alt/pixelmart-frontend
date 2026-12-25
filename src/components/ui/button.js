import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-control)] text-sm font-semibold transition-all duration-200 hover:-translate-y-px disabled:pointer-events-none disabled:opacity-50 disabled:hover:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2",
  {
    variants: {
      variant: {
        default: "bg-[var(--primary)] text-white hover:bg-[var(--primary-dark)] shadow-[0_1px_2px_rgba(52,71,212,0.18)] hover:shadow-[0_6px_16px_rgba(52,71,212,0.22)]",
        secondary: "bg-[var(--primary-soft)] text-[var(--primary)] hover:bg-[#DDE2F8]",
        outline: "border border-[var(--border)] bg-white text-[var(--ink)] hover:bg-[var(--surface-tint)] hover:border-[#C9D1EE]",
        ghost: "text-[var(--ink)] hover:bg-[var(--surface-alt)]",
        danger: "bg-[var(--danger)] text-white hover:bg-[#A92C2C]",
        accent: "bg-[var(--accent)] text-[var(--ink)] hover:bg-[#F2B82E]",
        link: "text-[var(--primary)] underline-offset-4 hover:underline p-0 h-auto hover:translate-y-0",
      },
      size: {
        default: "h-11 px-5 py-2.5",
        sm: "h-9 px-3.5 text-[13px]",
        lg: "h-12 px-7 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

const Button = React.forwardRef(function Button(
  { className, variant, size, type = "button", ...props },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
});

export { Button, buttonVariants };
