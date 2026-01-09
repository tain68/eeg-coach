import { apiFetch } from "./client";
export type SampleIn = { ts: number; focus?: number; calm?: number; fatigue?: number; volatility?: number; quality?: number; context?: any };

export async function uploadSamples(sessionId: string, samples: SampleIn[]) {
  return apiFetch<{ ok: boolean; count: number }>("/samples/batch", {
    method: "POST",
    body: JSON.stringify({ sessionId, samples }),
  });
}
