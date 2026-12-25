"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { RoleGuard } from "@/components/shared/role-guard";
import { ProductForm } from "@/components/dashboard/product-form";
import { api } from "@/lib/api";
import { ErrorState, LoadingState } from "@/components/shared/states";

export default function EditProductPage() {
  return (
    <RoleGuard allow={["seller"]}>
      <EditProduct />
    </RoleGuard>
  );
}

function EditProduct() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const res = await api.get(`/seller/products/${id}`, { auth: true });
        if (mounted) setProduct(res?.data ?? res);
      } catch (e) {
        if (mounted) setError(e.message || "Could not load product.");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    if (id) load();
    return () => { mounted = false; };
  }, [id]);

  return (
    <DashboardShell title="Edit product" description="Update your product details.">
      <div className="max-w-5xl surface-card p-6 sm:p-8">
        {loading ? (
          <LoadingState label="Loading product..." />
        ) : error ? (
          <ErrorState message={error} />
        ) : product ? (
          <ProductForm mode="edit" initial={product} />
        ) : (
          <ErrorState message="Product not found." />
        )}
      </div>
    </DashboardShell>
  );
}
