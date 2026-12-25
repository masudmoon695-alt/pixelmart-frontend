"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SearchBar({ initialValue = "", className, size = "lg", placeholder = "Search by product, creator, software, or asset type..." }) {
  const router = useRouter();
  const [value, setValue] = useState(initialValue);

  const submit = (e) => {
    e.preventDefault();
    const q = value.trim();
    const params = new URLSearchParams();
    if (q) params.set("search", q);
    params.set("page", "1");
    router.push(`/products${params.toString() ? `?${params.toString()}` : ""}`);
  };

  return (
    <form onSubmit={submit} className={cn("flex w-full flex-col sm:flex-row gap-3", className)} role="search">
      <div className="relative flex-1">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)] pointer-events-none" />
        <Input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          aria-label="Search products"
          className={cn("pl-11 bg-white", size === "lg" ? "h-12 text-base" : "h-11")}
        />
      </div>
      <Button type="submit" size={size === "lg" ? "lg" : "default"} className="sm:min-w-[140px]">
        Search
      </Button>
    </form>
  );
}
