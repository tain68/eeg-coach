/**
 * API base selection:
 * - Dev: set VITE_API_BASE=http://localhost:8000
 * - Docker: default "/api" (served by nginx proxy) so same-origin works.
 */
const API_BASE = import.meta.env.VITE_API_BASE ?? "/api";

async function http<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    ...init,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`HTTP ${res.status}: ${text || res.statusText}`);
  }

  const ct = res.headers.get("content-type") || "";
  if (!ct.includes("application/json")) {
    return (await res.text()) as unknown as T;
  }
  return (await res.json()) as T;
}

export const api = {
  health: () => http<{ ok: boolean }>("/health"),
  listSessions: () => http<any[]>("/sessions"),
  getSession: (id: string) => http<any>(`/sessions/${id}`),

  // Daily summary + tomorrow prediction
  getDaily: (date: string) => http<any>(`/daily/${date}`),

  // Optional: if backend adds endpoint later, this will work.
  // Otherwise it will just show an error and stay local-only.
  upsertDailyProxy: (date: string, payload: any) =>
    http<any>(`/daily/${date}/proxy`, { method: "POST", body: JSON.stringify(payload) }),
};
