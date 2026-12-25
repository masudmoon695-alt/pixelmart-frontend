import { Providers } from "@/components/shared/providers";

export default function AuthLayout({ children }) {
  return (
    <Providers>
      <div className="min-h-screen bg-[var(--background)]">{children}</div>
    </Providers>
  );
}
