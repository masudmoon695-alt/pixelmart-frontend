import { cn } from "@/lib/utils";

function Card({ className, ...props }) {
  return <div className={cn("surface-card", className)} {...props} />;
}
function CardHeader({ className, ...props }) {
  return <div className={cn("px-6 py-5 border-b border-[var(--border-soft)]", className)} {...props} />;
}
function CardTitle({ className, ...props }) {
  return <h3 className={cn("heading-card text-lg", className)} {...props} />;
}
function CardDescription({ className, ...props }) {
  return <p className={cn("text-sm text-[var(--muted)] mt-1", className)} {...props} />;
}
function CardContent({ className, ...props }) {
  return <div className={cn("px-6 py-5", className)} {...props} />;
}
function CardFooter({ className, ...props }) {
  return <div className={cn("px-6 py-4 border-t border-[var(--border-soft)] flex items-center gap-3", className)} {...props} />;
}

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter };
