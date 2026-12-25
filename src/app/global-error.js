"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function GlobalError({ error, reset }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#F6F7FB", color: "#161A2E" }}>
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
          <div style={{ maxWidth: 520, textAlign: "center" }}>
            <p style={{ color: "#3447D4", fontWeight: 700, letterSpacing: "0.08em", fontSize: 12, textTransform: "uppercase" }}>Something went wrong</p>
            <h1 style={{ fontSize: 36, lineHeight: 1.1, margin: "12px 0 16px" }}>We hit an unexpected bump.</h1>
            <p style={{ color: "#565C75", marginBottom: 24 }}>An error occurred while loading this page. You can try again or head back home.</p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <button onClick={() => reset()} style={{ background: "#3447D4", color: "#fff", border: 0, padding: "12px 20px", borderRadius: 10, fontWeight: 600, cursor: "pointer" }}>Try again</button>
              <a href="/" style={{ background: "#fff", color: "#161A2E", border: "1px solid #DCE0EE", padding: "12px 20px", borderRadius: 10, fontWeight: 600, textDecoration: "none" }}>Go home</a>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
