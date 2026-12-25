export function formatCents(cents, options = {}) {
  const amount = Number(cents ?? 0);
  const safe = Number.isFinite(amount) ? amount : 0;
  const currency = options.currency || "USD";
  const locale = options.locale || "en-US";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe / 100);
}

export function formatDate(value, options = {}) {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(options.locale || "en-US", {
    year: "numeric",
    month: options.month || "short",
    day: "numeric",
    ...options,
  }).format(date);
}

export function formatBytes(bytes) {
  const n = Number(bytes);
  if (!Number.isFinite(n) || n <= 0) return "—";
  const units = ["B", "KB", "MB", "GB"];
  let i = 0;
  let v = n;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i += 1;
  }
  const digits = v >= 10 || i === 0 ? 0 : 1;
  return `${v.toFixed(digits)} ${units[i]}`;
}

export function shortId(id) {
  if (!id) return "—";
  const s = String(id);
  return s.length > 10 ? `#${s.slice(-8).toUpperCase()}` : `#${s}`;
}
