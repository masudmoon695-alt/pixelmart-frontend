"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, UploadCloud, X, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { api } from "@/lib/api";
import { uploadImageToCloudinary } from "@/lib/cloudinary";
import { formatBytes } from "@/lib/format";

function normalizeCategories(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.categories)) return data.categories;
  if (Array.isArray(data.items)) return data.items;
  return [];
}

const FILE_TYPES = ["ZIP", "PDF"];

function getApiErrorMessage(err, fallback) {
  const data = err?.data;
  const serverMsg = data?.message || err?.message;
  const fieldErrors = Array.isArray(data?.errors) ? data.errors : Array.isArray(err?.errors) ? err.errors : [];
  if (fieldErrors.length > 0) {
    const details = fieldErrors
      .map((e) => e?.message || e?.msg)
      .filter(Boolean)
      .slice(0, 3)
      .join(" ");
    if (details) return details;
  }
  return serverMsg || fallback;
}

function mapServerFieldErrors(err) {
  const list = Array.isArray(err?.data?.errors) ? err.data.errors : Array.isArray(err?.errors) ? err.errors : [];
  const out = {};
  for (const item of list) {
    const path = String(item?.path || "");
    const message = item?.message || "Invalid value.";
    if (!path) continue;
    if (path === "name") out.name = message;
    else if (path === "categoryId") out.category = message;
    else if (path === "shortDescription") out.shortDescription = message;
    else if (path === "description") out.description = message;
    else if (path === "thumbnail") out.thumbnail = message;
    else if (path === "file.publicId" || path === "file.originalName" || path === "file") out.productFile = message;
    else if (path === "price") out.price = message;
    else if (path === "discountPrice") out.discountPrice = message;
    else if (path === "fileType") out.fileType = message;
    else if (path === "fileSize") out.fileSize = message;
    else out[path] = message;
  }
  return out;
}

export function ProductForm({ mode = "create", initial = null }) {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [loadingCats, setLoadingCats] = useState(true);

  const [name, setName] = useState(initial?.name || initial?.title || "");
  const [category, setCategory] = useState(initial?.category?._id || initial?.category || initial?.categoryId || "");
  const [shortDescription, setShortDescription] = useState(initial?.shortDescription || "");
  const [description, setDescription] = useState(initial?.description || initial?.fullDescription || "");
  const [thumbnail, setThumbnail] = useState(initial?.thumbnail || initial?.thumbnailUrl || "");
  const [previewImages, setPreviewImages] = useState(Array.isArray(initial?.previewImages) ? initial.previewImages : (Array.isArray(initial?.images) ? initial.images : []));
  const [productFileUrl, setProductFileUrl] = useState(initial?.fileUrl || initial?.productFile || "");
  const [productFileKey, setProductFileKey] = useState(initial?.file?.publicId || initial?.fileKey || "");
  const [productFileName, setProductFileName] = useState(initial?.file?.originalName || initial?.fileName || "");
  const [price, setPrice] = useState(initial?.price != null ? String(initial.price / 100) : "");
  const [discountPrice, setDiscountPrice] = useState(initial?.discountPrice != null ? String(initial.discountPrice / 100) : "");
  const [tags, setTags] = useState(Array.isArray(initial?.tags) ? initial.tags.join(", ") : (initial?.tags || ""));
  const [fileType, setFileType] = useState(String(initial?.fileType || initial?.format || "ZIP").toUpperCase());
  const [fileSize, setFileSize] = useState(initial?.fileSize || "");

  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [uploadingPreview, setUploadingPreview] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [fileProgress, setFileProgress] = useState(0);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    let mounted = true;
    async function loadCats() {
      setLoadingCats(true);
      try {
        const res = await api.get("/categories");
        const list = normalizeCategories(res?.data ?? res).filter((c) => c?.isActive !== false && c?.active !== false);
        if (mounted) setCategories(list);
      } catch {
        if (mounted) setCategories([]);
      } finally {
        if (mounted) setLoadingCats(false);
      }
    }
    loadCats();
    return () => { mounted = false; };
  }, []);

  const uploadThumb = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      const msg = "Thumbnail must be an image file.";
      setErrors((p) => ({ ...p, thumbnail: msg }));
      return toast.error(msg);
    }
    setUploadingThumb(true);
    try {
      const r = await uploadImageToCloudinary(file);
      setThumbnail(r.url);
      setErrors((p) => ({ ...p, thumbnail: undefined }));
      toast.success("Thumbnail uploaded.");
    } catch (e) {
      const msg = e.message || "Thumbnail upload failed.";
      setErrors((p) => ({ ...p, thumbnail: msg }));
      toast.error(msg);
    }
    finally { setUploadingThumb(false); }
  };

  const uploadPreviews = async (files) => {
    const list = Array.from(files || []);
    if (!list.length) return;
    setUploadingPreview(true);
    try {
      const uploaded = [];
      for (const file of list) {
        if (!file.type.startsWith("image/")) continue;
        const r = await uploadImageToCloudinary(file);
        uploaded.push(r.url);
      }
      setPreviewImages((prev) => [...prev, ...uploaded].slice(0, 8));
      if (uploaded.length) toast.success(`${uploaded.length} preview image(s) uploaded.`);
    } catch (e) { toast.error(e.message || "Preview upload failed."); }
    finally { setUploadingPreview(false); }
  };

  const removePreview = (url) => setPreviewImages((prev) => prev.filter((u) => u !== url));

  const uploadProductFile = async (file) => {
    if (!file) return;
    const nameLower = file.name.toLowerCase();
    const okExt = nameLower.endsWith(".zip") || nameLower.endsWith(".pdf");
    if (!okExt) {
      const msg = "Product file must be a .zip or .pdf file.";
      setErrors((p) => ({ ...p, productFile: msg }));
      return toast.error(msg);
    }
    if (file.size > 10 * 1024 * 1024) {
      const msg = "Product file must be 10 MB or smaller.";
      setErrors((p) => ({ ...p, productFile: msg }));
      return toast.error(msg);
    }

    const detectedType = nameLower.endsWith(".pdf") ? "pdf" : "zip";
    setUploadingFile(true);
    setFileProgress(0);
    try {
      // 1) get signature (backend expects fileType: 'zip'|'pdf', fileSize, fileName)
      const sigRes = await api.post("/seller/uploads/signature", {
        fileName: file.name,
        fileType: detectedType,
        fileSize: file.size,
      }, { auth: true });
      const sig = sigRes?.data ?? sigRes;

      let uploadedKey = "";
      let uploadedUrl = "";

      if (sig?.uploadUrl && sig?.apiKey && sig?.signature && sig?.timestamp) {
        // Cloudinary signed raw upload (backend shape)
        const form = new FormData();
        form.append("api_key", String(sig.apiKey));
        form.append("timestamp", String(sig.timestamp));
        form.append("signature", String(sig.signature));
        form.append("folder", String(sig.folder));
        form.append("public_id", String(sig.publicId));
        if (sig.type) form.append("type", String(sig.type));
        form.append("file", file);
        const cloud = await xhrUploadJson(sig.uploadUrl, form, setFileProgress);
        uploadedKey = cloud?.public_id || sig.publicId || "";
        uploadedUrl = cloud?.secure_url || cloud?.url || "";
      } else if (sig?.uploadUrl && sig?.fields) {
        // S3-style presigned POST
        const form = new FormData();
        Object.entries(sig.fields).forEach(([k, v]) => form.append(k, v));
        form.append("file", file);
        await xhrUpload(sig.uploadUrl, form, setFileProgress);
        uploadedUrl = sig.fileUrl || sig.publicUrl || sig.assetUrl || "";
        uploadedKey = sig.fields.key || sig.key || sig.publicId || "";
      } else if (sig?.url && sig?.params) {
        // Generic Cloudinary-like {url, params}
        const form = new FormData();
        Object.entries(sig.params).forEach(([k, v]) => form.append(k, v));
        form.append("file", file);
        const cloud = await xhrUploadJson(sig.url, form, setFileProgress);
        uploadedUrl = cloud?.secure_url || cloud?.url || "";
        uploadedKey = cloud?.public_id || "";
      } else if (sig?.signedUrl) {
        // Direct PUT
        await xhrUploadPut(sig.signedUrl, file, setFileProgress, file.type);
        uploadedUrl = sig.fileUrl || sig.publicUrl || sig.assetUrl || sig.signedUrl.split("?")[0];
        uploadedKey = sig.key || sig.fileKey || sig.publicId || "";
      } else {
        throw new Error("Upload signature response was not recognized.");
      }

      if (!uploadedKey) throw new Error("Upload completed but no file key was returned.");

      setProductFileUrl(uploadedUrl);
      setProductFileKey(uploadedKey);
      setProductFileName(file.name);
      setFileSize(file.size);
      setFileType(detectedType.toUpperCase());
      setErrors((p) => ({ ...p, productFile: undefined, fileType: undefined, fileSize: undefined }));
      toast.success("Product file uploaded.");
    } catch (e) {
      const msg = getApiErrorMessage(e, e.message || "File upload failed.");
      setErrors((p) => ({ ...p, productFile: msg }));
      toast.error(msg);
    } finally {
      setUploadingFile(false);
      setTimeout(() => setFileProgress(0), 600);
    }
  };

  function xhrUpload(url, formData, onProgress) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", url);
      xhr.upload.onprogress = (evt) => { if (evt.lengthComputable) onProgress(Math.round((evt.loaded / evt.total) * 100)); };
      xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve(xhr.responseText) : reject(new Error(`Upload failed (${xhr.status}).`)));
      xhr.onerror = () => reject(new Error("Upload failed (network error)."));
      xhr.send(formData);
    });
  }
  function xhrUploadJson(url, formData, onProgress) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", url);
      xhr.responseType = "json";
      xhr.upload.onprogress = (evt) => { if (evt.lengthComputable) onProgress(Math.round((evt.loaded / evt.total) * 100)); };
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) return resolve(xhr.response);
        const msg =
          xhr.response?.error?.message ||
          (typeof xhr.response?.error === "string" ? xhr.response.error : null) ||
          xhr.response?.message ||
          `Upload failed (${xhr.status}).`;
        reject(new Error(msg));
      };
      xhr.onerror = () => reject(new Error("Upload failed (network error)."));
      xhr.send(formData);
    });
  }
  function xhrUploadPut(url, file, onProgress, contentType) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("PUT", url);
      if (contentType) xhr.setRequestHeader("Content-Type", contentType);
      xhr.upload.onprogress = (evt) => { if (evt.lengthComputable) onProgress(Math.round((evt.loaded / evt.total) * 100)); };
      xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve(true) : reject(new Error(`Upload failed (${xhr.status}).`)));
      xhr.onerror = () => reject(new Error("Upload failed (network error)."));
      xhr.send(file);
    });
  }

  const validate = () => {
    const e = {};
    if (!name.trim()) e.name = "Product name is required.";
    if (!category) e.category = "Please select a category.";
    if (!shortDescription.trim()) e.shortDescription = "Short description is required.";
    if (!description.trim()) e.description = "Full description is required.";
    if (!thumbnail) e.thumbnail = "Thumbnail is required.";
    if (!productFileKey) e.productFile = "Product file is required. Upload a ZIP or PDF file.";
    if (!productFileName && productFileKey) e.productFile = "Product file name is missing. Please upload the file again.";
    const p = Number(price);
    if (!price || !Number.isFinite(p) || p <= 0) e.price = "Enter a valid price.";
    if (discountPrice) {
      const d = Number(discountPrice);
      if (!Number.isFinite(d) || d < 0) e.discountPrice = "Discount price must be a valid number.";
      else if (d >= p) e.discountPrice = "Discount price must be lower than price.";
    }
    const normalizedType = String(fileType || "").toLowerCase();
    if (!normalizedType || !["zip", "pdf"].includes(normalizedType)) e.fileType = "File type must be ZIP or PDF.";
    if (!fileSize || !Number.isFinite(Number(fileSize)) || Number(fileSize) <= 0) e.fileSize = "File size is required. Upload the product file.";
    setErrors(e);
    return e;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const clientErrors = validate();
    if (Object.keys(clientErrors).length > 0) {
      const first = Object.values(clientErrors).find(Boolean);
      toast.error(first || "Please fix the highlighted fields.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        categoryId: category,
        shortDescription: shortDescription.trim(),
        description: description.trim(),
        thumbnail: thumbnail.trim(),
        previewImages,
        file: {
          publicId: productFileKey,
          originalName: productFileName || "product-file",
        },
        fileType: String(fileType).toLowerCase(),
        fileSize: Number(fileSize),
        price: Math.round(Number(price) * 100),
        discountPrice: discountPrice ? Math.round(Number(discountPrice) * 100) : undefined,
        tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      };

      if (mode === "edit" && initial?._id) {
        await api.patch(`/seller/products/${initial._id || initial.id}`, payload, { auth: true });
        toast.success("Product updated. Important edits may require re-approval.");
        router.push("/dashboard/seller/products");
      } else {
        await api.post("/seller/products", payload, { auth: true });
        toast.success("Product submitted for review.");
        router.push("/dashboard/seller/products");
      }
      router.refresh();
    } catch (err) {
      const serverFieldErrors = mapServerFieldErrors(err);
      if (Object.keys(serverFieldErrors).length > 0) {
        setErrors((prev) => ({ ...prev, ...serverFieldErrors }));
      }
      toast.error(getApiErrorMessage(err, "Could not save product."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {mode === "edit" && (
        <div className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--accent-soft)] px-4 py-3 text-sm text-[var(--ink)] flex items-start gap-2">
          <AlertTriangle size={16} className="mt-0.5 shrink-0" />
          <p>Important edits may require admin re-approval before the product appears on the marketplace.</p>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-5">
          <p className="eyebrow text-[11px]">Product details</p>
          <div>
            <Label htmlFor="name">Product name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. SaaS Dashboard UI Kit" />
            {errors.name && <p className="field-error">{errors.name}</p>}
          </div>

          <div>
            <Label htmlFor="category">Category</Label>
            <Select id="category" value={category} onChange={(e) => setCategory(e.target.value)} disabled={loadingCats}>
              <option value="">{loadingCats ? "Loading categories..." : "Select a category"}</option>
              {categories.map((c) => (
                <option key={c._id || c.id || c.slug || c.name} value={c._id || c.id || c.slug || c.name}>
                  {c.name}
                </option>
              ))}
            </Select>
            {errors.category && <p className="field-error">{errors.category}</p>}
          </div>

          <div>
            <Label htmlFor="shortDescription">Short description</Label>
            <Textarea id="shortDescription" value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} placeholder="A concise summary shown in listings." className="min-h-[90px]" />
            {errors.shortDescription && <p className="field-error">{errors.shortDescription}</p>}
          </div>

          <div>
            <Label htmlFor="description">Full description</Label>
            <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe what's included, who it's for, and how to use it." className="min-h-[180px]" />
            {errors.description && <p className="field-error">{errors.description}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="price">Price (USD)</Label>
              <Input id="price" type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="29.00" />
              {errors.price && <p className="field-error">{errors.price}</p>}
            </div>
            <div>
              <Label htmlFor="discountPrice">Discount price (optional)</Label>
              <Input id="discountPrice" type="number" min="0" step="0.01" value={discountPrice} onChange={(e) => setDiscountPrice(e.target.value)} placeholder="19.00" />
              {errors.discountPrice && <p className="field-error">{errors.discountPrice}</p>}
            </div>
          </div>

          <div>
            <Label htmlFor="tags">Tags</Label>
            <Input id="tags" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="dashboard, saas, figma" />
            <p className="field-hint">Separate tags with commas.</p>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <Label>Thumbnail image</Label>
            <div className="mt-1 rounded-[12px] border border-[var(--border)] bg-[var(--surface-alt)] p-4">
              {thumbnail ? (
                <div className="relative aspect-[4/3] rounded-[var(--radius-control)] overflow-hidden bg-white border border-[var(--border)] mb-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={thumbnail} alt="Thumbnail preview" className="w-full h-full object-cover" />
                </div>
              ) : null}
              <div className="flex items-center gap-3 flex-wrap">
                <label className="inline-flex items-center gap-2 h-10 px-4 rounded-[var(--radius-control)] border border-[var(--border)] bg-white text-sm font-medium text-[var(--ink)] hover:bg-[#F8F9FC] cursor-pointer">
                  {uploadingThumb ? <Loader2 size={16} className="animate-spin" /> : <UploadCloud size={16} />}
                  {uploadingThumb ? "Uploading..." : "Upload thumbnail"}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => uploadThumb(e.target.files?.[0])} disabled={uploadingThumb} />
                </label>
                {thumbnail && <button type="button" onClick={() => setThumbnail("")} className="text-sm text-[var(--muted)] hover:text-[var(--danger)]">Remove</button>}
              </div>
              <Input className="mt-3" value={thumbnail} onChange={(e) => setThumbnail(e.target.value)} placeholder="Or paste image URL" />
              {errors.thumbnail && <p className="field-error">{errors.thumbnail}</p>}
            </div>
          </div>

          <div>
            <Label>Preview images (optional)</Label>
            <div className="mt-1 rounded-[12px] border border-[var(--border)] bg-[var(--surface-alt)] p-4">
              {previewImages.length > 0 && (
                <div className="grid grid-cols-3 gap-3 mb-3">
                  {previewImages.map((url) => (
                    <div key={url} className="relative aspect-square rounded-[var(--radius-control)] overflow-hidden border border-[var(--border)] bg-white">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt="Preview" className="w-full h-full object-cover" />
                      <button type="button" onClick={() => removePreview(url)} className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-black/60 text-white inline-flex items-center justify-center" aria-label="Remove image">
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <label className="inline-flex items-center gap-2 h-10 px-4 rounded-[var(--radius-control)] border border-[var(--border)] bg-white text-sm font-medium text-[var(--ink)] hover:bg-[#F8F9FC] cursor-pointer">
                {uploadingPreview ? <Loader2 size={16} className="animate-spin" /> : <UploadCloud size={16} />}
                {uploadingPreview ? "Uploading..." : "Upload previews"}
                <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => uploadPreviews(e.target.files)} disabled={uploadingPreview} />
              </label>
            </div>
          </div>

          <div>
            <Label>Product file (ZIP or PDF, max 10 MB)</Label>
            <div className="mt-1 rounded-[12px] border border-[var(--border)] bg-[var(--surface-alt)] p-4">
              <label className="inline-flex items-center gap-2 h-10 px-4 rounded-[var(--radius-control)] border border-[var(--border)] bg-white text-sm font-medium text-[var(--ink)] hover:bg-[#F8F9FC] cursor-pointer">
                {uploadingFile ? <Loader2 size={16} className="animate-spin" /> : <UploadCloud size={16} />}
                {uploadingFile ? `Uploading ${fileProgress}%` : "Upload product file"}
                <input type="file" accept=".zip,.pdf,application/zip,application/pdf" className="hidden" onChange={(e) => uploadProductFile(e.target.files?.[0])} disabled={uploadingFile} />
              </label>
              {uploadingFile && (
                <div className="mt-3 h-2 rounded-full bg-white border border-[var(--border)] overflow-hidden">
                  <div className="h-full bg-[var(--primary)] transition-all" style={{ width: `${fileProgress}%` }} />
                </div>
              )}
              {productFileKey && !uploadingFile && (
                <p className="mt-3 text-sm text-[var(--success)]">
                  File uploaded: {productFileName || "product file"}
                </p>
              )}
              {errors.productFile && <p className="field-error">{errors.productFile}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="fileType">File type</Label>
              <Select id="fileType" value={fileType} onChange={(e) => setFileType(e.target.value)}>
                {FILE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </Select>
              {errors.fileType && <p className="field-error">{errors.fileType}</p>}
            </div>
            <div>
              <Label htmlFor="fileSize">File size</Label>
              <Input id="fileSize" value={fileSize ? (typeof fileSize === "number" ? formatBytes(fileSize) : fileSize) : ""} readOnly disabled className="bg-white" placeholder="Detected after upload" />
              <p className="field-hint">Auto-detected from uploaded file.</p>
              {errors.fileSize && <p className="field-error">{errors.fileSize}</p>}
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 pt-2">
        <Button type="submit" disabled={saving || uploadingFile || uploadingThumb || uploadingPreview}>
          {saving ? <><Loader2 size={16} className="animate-spin" /> Saving...</> : (mode === "edit" ? "Save changes" : "Submit product")}
        </Button>
        <Button type="button" variant="ghost" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  );
}
