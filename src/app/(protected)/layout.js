import { Providers } from "@/components/shared/providers";
import { AuthGuard } from "@/components/shared/auth-guard";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export default function ProtectedLayout({ children }) {
  return (
    <Providers>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">
          <AuthGuard>{children}</AuthGuard>
        </main>
        <Footer />
      </div>
    </Providers>
  );
}
