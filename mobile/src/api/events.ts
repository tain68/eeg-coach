import { apiFetch } from "./client";
export type EventIn = { ts: number; type: string; data: Record<string, any> };

export async function uploadEvents(sessionId: string, events: EventIn[]) {
  return apiFetch<{ ok: boolean; count: number }>("/events/batch", {
    method: "POST",
    body: JSON.stringify({ sessionId, events }),
  });
}
