import { apiFetch } from "./client";

export async function startSession(payload: { source: "eeg" | "no_device" | "mixed"; sportType?: string; context?: any }) {
  return apiFetch<{ id: string; startTs: number }>("/sessions/start", { method: "POST", body: JSON.stringify(payload) });
}

export async function endSession(sessionId: string, memo?: string) {
  return apiFetch<{ ok: boolean; sessionId: string; endTs: number }>(
    `/sessions/end?session_id=${encodeURIComponent(sessionId)}`,
    { method: "POST", body: JSON.stringify({ memo }) }
  );
}
