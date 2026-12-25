import { api } from "./api";

const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

export async function uploadImageToCloudinary(file) {
  if (!file) throw new Error("No file selected.");
  if (!IMAGE_TYPES.has(file.type)) {
    throw new Error("Choose a JPG, PNG, or WEBP image.");
  }
  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
    throw new Error("Image must be 10MB or smaller.");
  }

  const signatureResponse = await api.post("/uploads/image-signature", {
    fileName: file.name,
    mimeType: file.type,
    fileSize: file.size,
  }, { auth: true });
  const signature = signatureResponse?.data ?? signatureResponse;
  if (!signature?.uploadUrl || !signature?.apiKey || !signature?.signature || !signature?.timestamp) {
    throw new Error("Image upload signature response was not recognized.");
  }

  const form = new FormData();
  form.append("api_key", String(signature.apiKey));
  form.append("timestamp", String(signature.timestamp));
  form.append("signature", String(signature.signature));
  form.append("folder", String(signature.folder));
  form.append("public_id", String(signature.publicId));
  form.append("type", String(signature.type));
  form.append("allowed_formats", String(signature.allowedFormats));
  form.append("file", file);

  const response = await fetch(signature.uploadUrl, {
    method: "POST",
    body: form,
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.secure_url || !result?.public_id) {
    throw new Error(result?.error?.message || `Image upload failed (${response.status}).`);
  }
  return {
    url: result.secure_url,
    publicId: result.public_id,
    name: file.name,
  };
}
