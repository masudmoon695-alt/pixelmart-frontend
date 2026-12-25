"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, ShoppingBag, LogOut, LayoutDashboard, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { Container } from "@/components/shared/container";
import { Logo } from "@/components/shared/logo";
import { Avatar } from "@/components/shared/avatar";
import { Button } from "@/components/ui/button";
import { NAV_LINKS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { user, isAuthenticated, isPending, dashboardUrl, logout } = useAuth();
  const { count } = useCart();

  useEffect(() => { setOpen(false); }, [pathname]);

  const handleLogout = async () => {
    try {
      await logout({ redirectTo: "/" });
      toast.success("Signed out.");
    } catch {
      toast.error("Could not sign out. Please try again.");
    }
  };

  const navLinkClass = (href) => cn(
    "inline-flex items-center h-full border-b-2 text-sm font-semibold transition-colors hover:text-[var(--primary)]",
    pathname === href ? "border-[var(--primary)] text-[var(--primary)]" : "border-transparent text-[var(--muted)]"
  );

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-white">
      <Container>
        <div className="flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <Logo />
            <nav className="hidden lg:flex items-center gap-6" aria-label="Primary">
              {NAV_LINKS.map((link) => (
                <Link key={link.href} href={link.href} className={navLinkClass(link.href)}>
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="hidden lg:flex items-center gap-2">
            <Link
              href="/checkout"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] text-[var(--ink)] hover:bg-white hover:text-[var(--primary)] transition-colors"
              aria-label={`Cart with ${count} item${count === 1 ? "" : "s"}`}
            >
              <ShoppingBag size={20} />
              {count > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--primary)] text-white text-[10px] font-bold flex items-center justify-center">
                  {count > 9 ? "9+" : count}
                </span>
              )}
            </Link>

            {isPending ? (
              <div className="h-10 w-28 rounded-[var(--radius-control)] skeleton" aria-hidden="true" />
            ) : isAuthenticated ? (
              <div className="flex items-center gap-2 pl-2">
                <Link href={dashboardUrl} className="inline-flex items-center gap-2 rounded-[var(--radius-control)] px-3 py-2 text-sm font-medium text-[var(--ink)] hover:bg-white transition-colors">
                  <Avatar src={user?.image} name={user?.name} size="sm" />
                  <span className="max-w-[120px] truncate">{user?.name?.split(" ")[0] || "Dashboard"}</span>
                </Link>
                <Button variant="ghost" size="sm" onClick={handleLogout} className="text-[var(--muted)]">
                  <LogOut size={16} />
                  <span className="sr-only sm:not-sr-only">Logout</span>
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login">
                  <Button variant="ghost" size="sm">Log in</Button>
                </Link>
                <Link href="/register">
                  <Button size="sm">Create account</Button>
                </Link>
              </div>
            )}
          </div>

          <div className="flex lg:hidden items-center gap-2">
            <Link
              href="/checkout"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] text-[var(--ink)] hover:bg-white"
              aria-label={`Cart with ${count} items`}
            >
              <ShoppingBag size={20} />
              {count > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--primary)] text-white text-[10px] font-bold flex items-center justify-center">
                  {count > 9 ? "9+" : count}
                </span>
              )}
            </Link>
            <button
              onClick={() => setOpen((v) => !v)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] bg-white text-[var(--ink)]"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-nav"
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </Container>

      {/* Mobile drawer */}
      {open && (
        <div id="mobile-nav" className="lg:hidden border-t border-[var(--border)] bg-white">
          <Container className="py-4">
            <nav className="flex flex-col" aria-label="Mobile">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center justify-between py-3 text-sm font-medium border-b border-[var(--border)]/60 last:border-b-0",
                    pathname === link.href ? "text-[var(--primary)]" : "text-[var(--ink)]"
                  )}
                >
                  {link.label}
                  <ChevronRight size={16} className="text-[var(--muted)]" />
                </Link>
              ))}
            </nav>
            <div className="mt-4 pt-4 border-t border-[var(--border)] flex flex-col gap-2">
              {isPending ? (
                <div className="h-10 w-full rounded-[var(--radius-control)] skeleton" />
              ) : isAuthenticated ? (
                <>
                  <Link href={dashboardUrl} className="flex items-center gap-3 rounded-[var(--radius-control)] px-3 py-3 bg-[var(--surface-alt)]">
                    <Avatar src={user?.image} name={user?.name} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--ink)] truncate">{user?.name}</p>
                      <p className="text-xs text-[var(--muted)] truncate capitalize">{user?.role || "buyer"} dashboard</p>
                    </div>
                    <LayoutDashboard size={16} className="ml-auto text-[var(--muted)]" />
                  </Link>
                  <Button variant="outline" onClick={handleLogout} className="justify-start">
                    <LogOut size={16} /> Sign out
                  </Button>
                </>
              ) : (
                <>
                  <Link href="/login"><Button variant="outline" className="w-full">Log in</Button></Link>
                  <Link href="/register"><Button className="w-full">Create account</Button></Link>
                </>
              )}
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
