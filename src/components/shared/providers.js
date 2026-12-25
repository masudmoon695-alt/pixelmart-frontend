"use client";

import { Toaster } from "sonner";
import { CartProvider } from "@/hooks/useCart";

export function Providers({ children }) {
  return (
    <CartProvider>
      {children}
      <Toaster richColors position="bottom-right" />
    </CartProvider>
  );
}
