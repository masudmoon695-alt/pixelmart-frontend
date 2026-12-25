"use client";

import { useState } from "react";
import { Sparkles, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ProductCard } from "@/components/product/product-card";
import { api } from "@/lib/api";

function getList(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.recommendations)) return data.recommendations;
  if (Array.isArray(data.products)) return data.products;
  if (Array.isArray(data.items)) return data.items;
  return [];
}

export function AiRecommendations() {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState(null);
  const [notice, setNotice] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    const q = prompt.trim();
    if (!q) return;
    setLoading(true);
    setError("");
    setNotice("");
    try {
      const res = await api.post("/ai/recommendations", { prompt: q, query: q, need: q });
      const data = res?.data ?? res;
const list = getList(data);
      setResults(list);
      if (data?.fallback) setNotice("Showing popular products as a fallback for this request.");
      else if (data?.notice) setNotice(data.notice);
      if (list.length === 0) setNotice((n) => n || "No matching products were found. Try describing your need differently.");
    } catch (err) {
      setError(err?.message || "Could not get recommendations.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mb-10 rounded-[var(--radius)] border border-[var(--border)] bg-white p-5 sm:p-6">
      <div className="flex items-start gap-3 mb-4">
        <div className="h-10 w-10 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0">
          <Sparkles size={18} />
        </div>
        <div>
          <h2 className="font-[family-name:var(--font-heading)] text-lg font-semibold text-[var(--ink)]">Need help choosing?</h2>
          <p className="text-sm text-[var(--muted)] mt-1">Describe what you&apos;re building and we&apos;ll suggest products that fit.</p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="flex flex-col gap-3">
        <Textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Example: I need a clean dashboard UI kit for a SaaS analytics app in Figma..."
          className="min-h-[90px]"
          aria-label="Describe what you need"
        />
        <div className="flex items-center gap-3 flex-wrap">
          <Button type="submit" disabled={loading || !prompt.trim()}>
            {loading ? <><Loader2 size={16} className="animate-spin" /> Finding matches...</> : "Get recommendations"}
          </Button>
          {results && !loading && (
            <button type="button" onClick={() => { setResults(null); setPrompt(""); setError(""); setNotice(""); }} className="text-sm text-[var(--muted)] hover:text-[var(--ink)] underline underline-offset-4">
              Clear
            </button>
          )}
        </div>
      </form>

      {error && (
        <div className="mt-4 rounded-[10px] border border-[#F2D6D6] bg-[#FFF9F9] px-4 py-3 text-sm text-[#B83A3A] flex items-start gap-2">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <div>
            <p>{error}</p>
            <button type="button" onClick={onSubmit} className="mt-1 font-semibold underline underline-offset-4">Try again</button>
          </div>
        </div>
      )}

      {notice && !error && (
        <p className="mt-4 text-sm text-[var(--muted)] bg-[var(--surface-alt)] rounded-[10px] px-4 py-3">{notice}</p>
      )}

      {Array.isArray(results) && results.length > 0 && (
        <div className="mt-6">
          <p className="text-sm font-semibold text-[var(--ink)] mb-4">Recommended for you</p>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {results.map((item, idx) => {
              const product = item.product || item;
              const reason = item.reason || item.explanation || item.why;
              return (
                <div key={product._id || product.id || product.slug || idx} className="flex flex-col">
                  <ProductCard product={product} />
                  {reason ? <p className="mt-2 text-xs text-[var(--muted)] leading-5 px-1"><span className="font-semibold text-[var(--primary)]">Why:</span> {reason}</p> : null}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
