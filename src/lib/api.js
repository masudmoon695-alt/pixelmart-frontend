import { authClient } from "./auth-client";

const DEFAULT_API_BASE = "";

function getBaseUrl() {
  // Browser uses relative /api (proxied by Next rewrites). Server can use API_URL.
  if (typeof window !== "undefined") return DEFAULT_API_BASE;
  return (process.env.API_URL || "http://localhost:5000").replace(/\/$/, "");
}

function buildUrl(path) {
  if (/^https?:\/\//i.test(path)) return path;
  const base = getBaseUrl();
  const p = path.startsWith("/") ? path : `/${path}`;
  const withApi = p.startsWith("/api") ? p : `/api${p}`;
  // Browser uses Next rewrite (/api/* -> backend). Server calls backend directly.
  if (typeof window === "undefined") return base ? `${base}${withApi}` : withApi;
  return withApi;
}

async function parseResponse(res) {
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  return data;
}

function makeError(res, data) {
  const message =
    (data && typeof data === "object" && (data.message || data.error)) ||
    res.statusText ||
    "Request failed";
  const err = new Error(message);
  err.status = res.status;
  err.data = data;
  err.errors = data?.errors;
  return err;
}

async function getAuthToken() {
  try {
    // better-auth jwtClient exposes token(); shape can vary.
    if (typeof authClient.token === "function") {
      const result = await authClient.token();
      // common shapes: { data: { token } } or { token }
      return result?.data?.token || result?.token || null;
    }
    return null;
  } catch {
    return null;
  }
}

export async function apiFetch(path, options = {}) {
  const {
    method = "GET",
    body,
    headers = {},
    auth = false,
    retryOn401 = true,
    cache,
    next,
    signal,
  } = options;

  const url = buildUrl(path);
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;
  const finalHeaders = { ...headers };
  if (!isForm && body !== undefined && !finalHeaders["Content-Type"]) {
    finalHeaders["Content-Type"] = "application/json";
  }

  let token = null;
  if (auth) {
    token = await getAuthToken();
    if (token) finalHeaders["Authorization"] = `Bearer ${token}`;
  }

  const init = {
    method,
    headers: finalHeaders,
    credentials: "include",
    signal,
  };
  if (cache !== undefined) init.cache = cache;
  if (next !== undefined) init.next = next;
  if (body !== undefined) {
    init.body = isForm ? body : JSON.stringify(body);
  }

  let res = await fetch(url, init);

  if (auth && res.status === 401 && retryOn401) {
    // Try refreshing token once
    const fresh = await getAuthToken();
    if (fresh && fresh !== token) {
      const retryHeaders = { ...finalHeaders, Authorization: `Bearer ${fresh}` };
      res = await fetch(url, { ...init, headers: retryHeaders });
    }
    if (res.status === 401) {
      if (typeof window !== "undefined") {
        const current = window.location.pathname + window.location.search;
        const loginUrl = `/login?callbackUrl=${encodeURIComponent(current)}`;
        // avoid loop if already on login
        if (!window.location.pathname.startsWith("/login")) {
          window.location.href = loginUrl;
        }
      }
      const data = await parseResponse(res);
      throw makeError(res, data);
    }
  }

  const data = await parseResponse(res);
  if (!res.ok) throw makeError(res, data);
  return data;
}

export const api = {
  get: (path, opts) => apiFetch(path, { ...opts, method: "GET" }),
  post: (path, body, opts) => apiFetch(path, { ...opts, method: "POST", body }),
  patch: (path, body, opts) => apiFetch(path, { ...opts, method: "PATCH", body }),
  put: (path, body, opts) => apiFetch(path, { ...opts, method: "PUT", body }),
  del: (path, bodyOrOpts, maybeOpts) => {
    // Support both api.del(path, opts) and api.del(path, body, opts)
    const bodyIsOptions =
      bodyOrOpts &&
      typeof bodyOrOpts === "object" &&
      !(bodyOrOpts instanceof FormData) &&
      ("auth" in bodyOrOpts || "headers" in bodyOrOpts || "retryOn401" in bodyOrOpts || "signal" in bodyOrOpts || "cache" in bodyOrOpts);
    const body = bodyIsOptions ? undefined : bodyOrOpts;
    const opts = bodyIsOptions ? bodyOrOpts : maybeOpts;
    return apiFetch(path, { ...opts, method: "DELETE", body });
  },
};

// Server-side fetch for public data (no auth cookie forwarding needed for public endpoints)
export async function serverApi(path, options = {}) {
  const base = (process.env.API_URL || "http://localhost:5000").replace(/\/$/, "");
  const p = path.startsWith("/") ? path : `/${path}`;
  const url = /^https?:\/\//i.test(path) ? path : `${base}${p.startsWith("/api") ? p : `/api${p}`}`;
  const res = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    next: options.next ?? { revalidate: 60 },
  });
  const data = await parseResponse(res);
  if (!res.ok) throw makeError(res, data);
  return data;
}

export function unwrap(res) {
  // Normalize {success,data,meta} or raw
  if (res && typeof res === "object" && "data" in res) return res.data;
  return res;
}

export function unwrapMeta(res) {
  if (res && typeof res === "object" && "meta" in res) return res.meta;
  return null;
}
