import { create } from "zustand";
import { startSession, endSession } from "../api/sessions";
import { uploadEvents, type EventIn } from "../api/events";
import { uploadSamples, type SampleIn } from "../api/samples";
import { getAnalysis, requestAnalysis, runAnalysisSync, type AnalysisOut } from "../api/analysis";

export type Mode = "no_device" | "device";

type Metrics = { focus: number; calm: number; fatigue: number; volatility: number; quality: number };

type State = {
  mode: Mode;
  sportType: string;
  sessionId: string | null;

  simulator: boolean;
  live: Metrics;
  coachLine: string;

  eventsQueue: EventIn[];
  samplesQueue: SampleIn[];
  analysis: AnalysisOut | null;

  setMode: (m: Mode) => void;
  setSportType: (s: string) => void;
  setSimulator: (v: boolean) => void;

  start: () => Promise<void>;
  end: () => Promise<void>;

  addEvent: (e: EventIn) => void;
  addSample: (s: SampleIn) => void;

  flushEvents: () => Promise<void>;
  flushSamples: () => Promise<void>;

  requestAnalysis: () => Promise<void>;
  refreshAnalysis: () => Promise<void>;
  devRunSync: () => Promise<void>;

  setLive: (p: Partial<Metrics>) => void;
};

const defaultMetrics: Metrics = { focus: 0.55, calm: 0.55, fatigue: 0.45, volatility: 0.35, quality: 0.25 };

export const useSessionStore = create<State>((set, get) => ({
  mode: "no_device",
  sportType: "golf",
  sessionId: null,

  simulator: true,
  live: defaultMetrics,
  coachLine: "세션을 시작해 주세요.",
  eventsQueue: [],
  samplesQueue: [],
  analysis: null,

  setMode: (m) => set({ mode: m }),
  setSportType: (s) => set({ sportType: s }),
  setSimulator: (v) => set({ simulator: v }),

  start: async () => {
    const { mode, sportType } = get();
    const source = mode === "device" ? "eeg" : "no_device";
    const out = await startSession({ source, sportType, context: { mode } });
    set({ sessionId: out.id, coachLine: "세션 시작됨. 장비 연결 또는 체크인을 진행하세요." });
  },

  end: async () => {
    const { sessionId } = get();
    if (!sessionId) return;
    await get().flushEvents().catch(() => {});
    await get().flushSamples().catch(() => {});
    await endSession(sessionId);
    set({ coachLine: "세션 종료. 리포트에서 분석 결과를 확인하세요." });
  },

  addEvent: (e) => set((s) => ({ eventsQueue: [...s.eventsQueue, e] })),
  addSample: (smp) => set((s) => ({ samplesQueue: [...s.samplesQueue, smp] })),

  flushEvents: async () => {
    const { sessionId, eventsQueue } = get();
    if (!sessionId || eventsQueue.length === 0) return;
    await uploadEvents(sessionId, eventsQueue);
    set({ eventsQueue: [] });
  },

  flushSamples: async () => {
    const { sessionId, samplesQueue } = get();
    if (!sessionId || samplesQueue.length === 0) return;
    await uploadSamples(sessionId, samplesQueue);
    set({ samplesQueue: [] });
  },

  requestAnalysis: async () => {
    const { sessionId } = get();
    if (!sessionId) return;
    await requestAnalysis(sessionId);
  },

  refreshAnalysis: async () => {
    const { sessionId } = get();
    if (!sessionId) return;
    const a = await getAnalysis(sessionId);
    set({ analysis: a, coachLine: a.advice || "분석 결과 준비 중..." });
    if (a.features) {
      get().setLive({
        focus: clamp01(Number(a.features.focus ?? get().live.focus)),
        calm: clamp01(Number(a.features.calm ?? get().live.calm)),
        fatigue: clamp01(Number(a.features.fatigue ?? get().live.fatigue)),
        volatility: clamp01(Number(a.features.volatility ?? get().live.volatility)),
        quality: clamp01(Number(a.features.quality ?? get().live.quality)),
      });
    }
  },

  devRunSync: async () => {
    const { sessionId } = get();
    if (!sessionId) return;
    const a = await runAnalysisSync(sessionId);
    set({ analysis: a, coachLine: a.advice || "완료" });
  },

  setLive: (p) => set((s) => ({ live: { ...s.live, ...p } })),
}));

function clamp01(x: number) {
  if (Number.isNaN(x)) return 0;
  return x < 0 ? 0 : x > 1 ? 1 : x;
}
