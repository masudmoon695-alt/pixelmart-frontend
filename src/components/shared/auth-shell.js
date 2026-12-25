import { AuthPanel } from "@/components/shared/auth-panel";

export function AuthShell({ children, header, panelTitle, panelSubtitle }) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-2 bg-white">
      <div className="flex flex-col min-w-0">
        {header}
        <main className="flex-1 flex items-center justify-center px-4 sm:px-8 py-10 sm:py-12">
          <div className="w-full max-w-[520px]">{children}</div>
        </main>
      </div>
      <AuthPanel title={panelTitle} subtitle={panelSubtitle} />
    </div>
  );
}
