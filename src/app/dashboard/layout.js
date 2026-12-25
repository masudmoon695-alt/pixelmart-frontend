import { Providers } from "@/components/shared/providers";
import { AuthGuard } from "@/components/shared/auth-guard";

export default function DashboardLayout({ children }) {
  return (
    <Providers>
      <AuthGuard>{children}</AuthGuard>
    </Providers>
  );
}
