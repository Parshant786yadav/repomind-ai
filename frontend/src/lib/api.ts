const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
const USER_CACHE_KEY = "repomind_cached_user";

interface CacheEntry {
  data: unknown;
  ts: number;
}

const _GET_CACHE = new Map<string, CacheEntry>();
const _INFLIGHT = new Map<string, Promise<unknown>>();

function cacheKeyFor(path: string): string {
  const orgId = getSelectedOrgId() || "default";
  return `${orgId}:${path}`;
}

export function getCachedResponse<T>(path: string, maxAgeMs = 60_000): T | undefined {
  const entry = _GET_CACHE.get(cacheKeyFor(path));
  if (!entry) return undefined;
  if (Date.now() - entry.ts > maxAgeMs) {
    return undefined;
  }
  return entry.data as T;
}

export function invalidateApiCache(prefix?: string): void {
  if (!prefix) {
    _GET_CACHE.clear();
    return;
  }
  for (const key of _GET_CACHE.keys()) {
    if (key.includes(prefix)) {
      _GET_CACHE.delete(key);
    }
  }
}

export function getCachedUser<T>(): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(USER_CACHE_KEY);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function setCachedUser(user: unknown): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(USER_CACHE_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage quota errors
  }
}

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("repomind_token");
}

export function setAuthToken(token: string): void {
  if (typeof window !== "undefined") {
    localStorage.setItem("repomind_token", token);
    _GET_CACHE.clear();
    sessionStorage.removeItem(USER_CACHE_KEY);
  }
}

export function clearAuthToken(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem("repomind_token");
    localStorage.removeItem("repomind_org_id");
    sessionStorage.removeItem(USER_CACHE_KEY);
    _GET_CACHE.clear();
    _INFLIGHT.clear();
  }
}

export function getSelectedOrgId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("repomind_org_id");
}

export function setSelectedOrgId(orgId: string): void {
  if (typeof window !== "undefined") {
    localStorage.setItem("repomind_org_id", orgId);
  }
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const method = (options.method || "GET").toUpperCase();
  const isGet = method === "GET";
  const key = cacheKeyFor(path);

  // Deduplicate identical concurrent GET requests
  if (isGet && !options.signal) {
    const inflight = _INFLIGHT.get(key);
    if (inflight) {
      return inflight as Promise<T>;
    }
  }

  const run = async (): Promise<T> => {
    const token = getAuthToken();
    const orgId = getSelectedOrgId();

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string> | undefined),
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    if (orgId) {
      headers["X-Organization-Id"] = orgId;
    }

    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });

    if (res.status === 401) {
      const errBody = await res.json().catch(() => ({ detail: "Unauthorized" }));
      if (typeof window !== "undefined") {
        clearAuthToken();
        if (!window.location.pathname.startsWith("/login")) {
          window.location.href = "/login";
        }
      }
      throw new Error(errBody.detail || "Unauthorized");
    }

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({ detail: res.statusText }));
      throw new Error(errBody.detail || `Request failed (${res.status})`);
    }

    if (res.status === 204) {
      if (!isGet) _GET_CACHE.clear();
      return undefined as T;
    }

    const data = (await res.json()) as T;
    if (isGet) {
      _GET_CACHE.set(key, { data, ts: Date.now() });
    } else {
      // Clear stale cached views after any mutation
      _GET_CACHE.clear();
    }
    return data;
  };

  if (isGet && !options.signal) {
    const promise = run().finally(() => {
      _INFLIGHT.delete(key);
    });
    _INFLIGHT.set(key, promise);
    return promise;
  }

  return run();
}
