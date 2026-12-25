import Link from "next/link";
import { Mail, MapPin, ArrowUpRight } from "lucide-react";
import { Container } from "@/components/shared/container";
import { Logo } from "@/components/shared/logo";
import { XIcon } from "@/components/shared/icons";
import { APP_DESCRIPTION, FOOTER_LINKS } from "@/lib/constants";

const socialLinks = [
  {
    label: "X",
    href: "https://x.com",
    icon: XIcon,
  },
  {
    label: "GitHub",
    href: "https://github.com",
    icon: ({ size = 18 }) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2.17c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a10.98 10.98 0 0 1 5.78 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.58.24 2.75.12 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
      </svg>
    ),
  },
  {
    label: "Dribbble",
    href: "https://dribbble.com",
    icon: ({ size = 18 }) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 24C5.385 24 0 18.615 0 12S5.385 0 12 0s12 5.385 12 12-5.385 12-12 12zm10.12-10.358c-.35-.11-3.17-.953-6.384-.438 1.34 3.684 1.887 6.684 1.992 7.308 2.3-1.555 3.936-4.02 4.395-6.87zm-6.115 7.808c-.153-.9-.75-4.032-2.19-7.77l-.066.02c-5.79 2.015-7.86 6.025-8.04 6.4 1.73 1.358 3.92 2.166 6.29 2.166 1.42 0 2.77-.29 4-.816zm-11.62-2.58c.232-.4 3.045-5.055 8.332-6.765.135-.045.27-.084.405-.12-.26-.585-.54-1.167-.832-1.74C7.17 11.775 2.206 11.71 1.756 11.7l-.004.312c0 2.633.998 5.037 2.634 6.855zm-2.42-8.955c.46.008 4.683.026 9.477-1.248-1.698-3.018-3.53-5.558-3.8-5.928-2.868 1.35-5.01 3.99-5.676 7.17zM9.6 2.052c.282.38 2.145 2.914 3.822 6 3.645-1.365 5.19-3.44 5.373-3.702-1.81-1.61-4.19-2.586-6.795-2.586-.825 0-1.63.1-2.4.285zm10.335 3.483c-.218.29-1.935 2.493-5.724 4.04.24.49.47.985.68 1.486.08.18.15.36.22.53 3.41-.43 6.8.26 7.14.33-.02-2.42-.88-4.64-2.31-6.38z" />
      </svg>
    ),
  },
];

export function Footer() {
  return (
    <footer className="bg-[var(--ink)] text-white mt-auto">
      <Container className="py-14 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <Logo tone="light" />
            <p className="mt-5 text-sm leading-7 text-white/75 max-w-sm">
              {APP_DESCRIPTION} Build faster with assets that feel considered, not cluttered.
            </p>
            <div className="mt-6 flex items-center gap-3">
              {socialLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label={item.label}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] border border-white/15 bg-white/5 text-white/80 hover:bg-white/10 hover:text-white transition-colors"
                  >
                    <Icon size={18} />
                  </a>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold tracking-[0.08em] uppercase text-white/90">Marketplace</h3>
            <ul className="mt-4 space-y-3">
              {FOOTER_LINKS.slice(0, 4).map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-white/75 hover:text-white transition-colors inline-flex items-center gap-1">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold tracking-[0.08em] uppercase text-white/90">Legal</h3>
            <ul className="mt-4 space-y-3">
              {FOOTER_LINKS.slice(4).map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-white/75 hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4">
            <h3 className="text-sm font-semibold tracking-[0.08em] uppercase text-white/90">Contact</h3>
            <ul className="mt-4 space-y-4">
              <li className="flex items-start gap-3 text-sm text-white/75">
                <Mail size={16} className="mt-0.5 shrink-0 text-[var(--accent)]" />
                <span>
                  <a href="mailto:support@pixelmart.shop" className="hover:text-white transition-colors">support@pixelmart.shop</a>
                  <span className="block text-white/65 mt-0.5">We reply within 1–2 business days.</span>
                </span>
              </li>
              <li className="flex items-start gap-3 text-sm text-white/75">
                <MapPin size={16} className="mt-0.5 shrink-0 text-[var(--accent)]" />
                <span>Dhaka, Bangladesh<br /><span className="text-white/65">Serving creators worldwide</span></span>
              </li>
            </ul>
            <div className="mt-6">
              <Link href="/products" className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent)] hover:text-[#FFD56A] transition-colors">
                Browse the collection <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="text-sm text-white/65">© {new Date().getFullYear()} PixelMart. All rights reserved.</p>
          <p className="text-sm text-white/65">Built for digital creators and buyers.</p>
        </div>
      </Container>
    </footer>
  );
}
