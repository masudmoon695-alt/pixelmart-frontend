"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard, ShoppingBag, Star, User, Package, PlusSquare, BadgeDollarSign,
  BarChart3, Users, Store, CreditCard, FolderTree, Menu, X, LogOut, Home,
  PanelLeftClose, PanelLeftOpen
} from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { Avatar } from "@/components/shared/avatar";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const NAV = {
  buyer: [
    { href: "/dashboard/buyer", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/buyer/purchases", label: "Purchases", icon: ShoppingBag },
    { href: "/dashboard/buyer/reviews", label: "My Reviews", icon: Star },
    { href: "/dashboard/buyer/profile", label: "Profile", icon: User },
  ],
  seller: [
    { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/seller/products", label: "Products", icon: Package },
    { href: "/dashboard/seller/products/add", label: "Add Product", icon: PlusSquare },
    { href: "/dashboard/seller/sales", label: "Sales", icon: BarChart3 },
    { href: "/dashboard/seller/earnings", label: "Earnings", icon: BadgeDollarSign },
    { href: "/dashboard/seller/reviews", label: "Reviews", icon: Star },
    { href: "/dashboard/seller/profile", label: "Profile", icon: User },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/users", label: "Users", icon: Users },
    { href: "/dashboard/admin/sellers", label: "Sellers", icon: Store },
    { href: "/dashboard/admin/products", label: "Products", icon: Package },
    { href: "/dashboard/admin/orders", label: "Orders", icon: ShoppingBag },
    { href: "/dashboard/admin/payments", label: "Payments", icon: CreditCard },
    { href: "/dashboard/admin/reviews", label: "Reviews", icon: Star },
    { href: "/dashboard/admin/categories", label: "Categories", icon: FolderTree },
  ],
};

export function DashboardShell({ children, title, description, actions }) {
  const pathname = usePathname();
  const { user, role, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const items = NAV[role] || NAV.buyer;

  const handleLogout = async () => {
    try {
      await logout({ redirectTo: "/" });
      toast.success("Signed out.");
    } catch {
      toast.error("Could not sign out.");
    }
  };

  const isActive = (href) => {
    if (href === `/dashboard/${role}`) return pathname === href;
    return pathname === href || pathname.startsWith(href + "/");
  };

  const NavLinks = ({ onNavigate, collapsed = false }) => (
    <nav className="flex flex-col gap-1" aria-label="Dashboard navigation">
      {items.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            title={collapsed ? item.label : undefined}
            className={cn(
              "relative flex items-center rounded-[var(--radius-control)] py-2.5 text-sm font-medium transition-colors",
              collapsed ? "justify-center px-2" : "gap-3 px-3",
              active
                ? "bg-[var(--primary-soft)] text-[var(--primary)]"
                : "text-[var(--muted)] hover:bg-[var(--surface-alt)] hover:text-[var(--ink)]"
            )}
            aria-current={active ? "page" : undefined}
            aria-label={collapsed ? item.label : undefined}
          >
            <Icon size={18} />
            <span className={cn("flex-1", collapsed && "sr-only")}>{item.label}</span>
            {active && <span className={cn("h-1.5 w-1.5 rounded-full bg-[var(--primary)]", collapsed && "absolute right-1 top-1")} />}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <div className="flex min-h-screen">
        {/* Desktop sidebar */}
        <aside
          id="desktop-dashboard-sidebar"
          className={cn(
            "hidden lg:flex shrink-0 flex-col border-r border-[var(--border)] bg-white transition-[width] duration-200 motion-reduce:transition-none",
            sidebarCollapsed ? "w-[76px]" : "w-[280px]"
          )}
        >
          <div className={cn("h-[72px] flex items-center border-b border-[var(--border)]", sidebarCollapsed ? "justify-center px-2" : "px-6")}>
            <Logo showText={!sidebarCollapsed} />
          </div>
          <div className={cn("p-4 flex-1", sidebarCollapsed && "px-3")}>
            <p className={cn("px-3 mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]", sidebarCollapsed && "sr-only")}>
              {role} dashboard
            </p>
            <NavLinks collapsed={sidebarCollapsed} />
          </div>
          <div className={cn("p-4 border-t border-[var(--border)] space-y-2", sidebarCollapsed && "px-3")}>
            <Link
              href="/"
              title={sidebarCollapsed ? "Back to site" : undefined}
              aria-label={sidebarCollapsed ? "Back to site" : undefined}
              className={cn("flex items-center rounded-[var(--radius-control)] py-2.5 text-sm font-medium text-[var(--muted)] hover:bg-[var(--surface-alt)] hover:text-[var(--ink)]", sidebarCollapsed ? "justify-center px-2" : "gap-3 px-3")}
            >
              <Home size={18} /> <span className={sidebarCollapsed ? "sr-only" : ""}>Back to site</span>
            </Link>
            <button
              onClick={handleLogout}
              title={sidebarCollapsed ? "Sign out" : undefined}
              aria-label={sidebarCollapsed ? "Sign out" : undefined}
              className={cn("w-full flex items-center rounded-[var(--radius-control)] py-2.5 text-sm font-medium text-[var(--muted)] hover:bg-[var(--surface-alt)] hover:text-[var(--ink)]", sidebarCollapsed ? "justify-center px-2" : "gap-3 px-3")}
            >
              <LogOut size={18} /> <span className={sidebarCollapsed ? "sr-only" : ""}>Sign out</span>
            </button>
            <div className={cn("mt-3 flex items-center gap-3 rounded-[var(--radius-control)] bg-[var(--surface-alt)] px-3 py-3", sidebarCollapsed && "justify-center px-1")}>
              <Avatar src={user?.image} name={user?.name} size="sm" />
              <div className={cn("min-w-0", sidebarCollapsed && "sr-only")}>
                <p className="text-sm font-semibold text-[var(--ink)] truncate">{user?.name || "User"}</p>
                <p className="text-xs text-[var(--muted)] truncate capitalize">{role}</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Top bar */}
          <header className="sticky top-0 z-40 min-h-[72px] border-b border-[var(--border)] bg-[var(--surface)]">
            <div className="min-h-[72px] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  onClick={() => setMobileOpen(true)}
                  className="lg:hidden inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] bg-white text-[var(--ink)] hover:bg-[var(--surface-tint)]"
                  aria-label="Open menu"
                >
                  <Menu size={20} />
                </button>
                <button
                  onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}
                  className="hidden lg:inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] bg-white text-[var(--ink)] hover:bg-[var(--surface-tint)]"
                  aria-label={sidebarCollapsed ? "Expand dashboard sidebar" : "Collapse dashboard sidebar"}
                  aria-controls="desktop-dashboard-sidebar"
                  aria-expanded={!sidebarCollapsed}
                >
                  {sidebarCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
                </button>
                <div className="min-w-0">
                  {title && <h1 className="heading-card text-lg sm:text-xl truncate">{title}</h1>}
                  {description && <p className="text-xs text-[var(--muted)] truncate hidden sm:block">{description}</p>}
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {actions}
                <Link href={`/dashboard/${role}/profile`} className="hidden sm:flex items-center gap-2 rounded-[var(--radius-control)] px-2 py-1.5 hover:bg-[var(--surface-alt)] transition-colors">
                  <Avatar src={user?.image} name={user?.name} size="sm" />
                  <span className="text-sm font-medium text-[var(--ink)] max-w-[120px] truncate">{user?.name?.split(" ")[0]}</span>
                </Link>
              </div>
            </div>
          </header>

          <main className="flex-1 w-full max-w-[1440px] p-4 sm:p-6 lg:p-8">
            {children}
          </main>
        </div>
      </div>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div className="absolute inset-0 bg-[#161A2E]/35" onClick={() => setMobileOpen(false)} aria-hidden="true" />
          <div className="absolute inset-y-0 left-0 w-[300px] max-w-[85vw] bg-white border-r border-[var(--border)] flex flex-col shadow-[0_16px_40px_rgba(22,26,46,0.14)]">
            <div className="px-5 h-[72px] flex items-center justify-between border-b border-[var(--border)]">
              <Logo />
              <button onClick={() => setMobileOpen(false)} className="h-9 w-9 inline-flex items-center justify-center rounded-[var(--radius-control)] hover:bg-[var(--surface-alt)]" aria-label="Close menu">
                <X size={18} />
              </button>
            </div>
            <div className="p-4 flex-1 overflow-y-auto">
              <p className="px-3 mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">{role} dashboard</p>
              <NavLinks onNavigate={() => setMobileOpen(false)} />
            </div>
            <div className="p-4 border-t border-[var(--border)] space-y-2">
              <Link href="/" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-[var(--radius-control)] px-3 py-2.5 text-sm font-medium text-[var(--muted)] hover:bg-[var(--surface-alt)]">
                <Home size={18} /> Back to site
              </Link>
              <button onClick={handleLogout} className="w-full flex items-center gap-3 rounded-[var(--radius-control)] px-3 py-2.5 text-sm font-medium text-[var(--muted)] hover:bg-[var(--surface-alt)]">
                <LogOut size={18} /> Sign out
              </button>
              <div className="mt-3 flex items-center gap-3 rounded-[var(--radius-control)] bg-[var(--surface-alt)] px-3 py-3">
                <Avatar src={user?.image} name={user?.name} size="sm" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--ink)] truncate">{user?.name || "User"}</p>
                  <p className="text-xs text-[var(--muted)] truncate capitalize">{role}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
