import { apiFetch } from "./client";

export type AnalysisOut = {
  sessionId: string;
  status: string;
  features: Record<string, any>;
  summary: Record<string, any>;
  advice?: string | null;
  adviceJson: Record<string, any>;
};

export async function requestAnalysis(sessionId: string) {
  return apiFetch<{ sessionId: string; status: string }>(`/analysis/session/${sessionId}`, { method: "POST" });
}
export async function getAnalysis(sessionId: string) {
  return apiFetch<AnalysisOut>(`/analysis/session/${sessionId}`);
}
export async function runAnalysisSync(sessionId: string) {
  return apiFetch<AnalysisOut>(`/analysis/session/${sessionId}/sync`, { method: "POST" });
}
