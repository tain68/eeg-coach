import React from "react";
import { BandStack, TrendLine, SparkLine } from "./Charts";

function last<T>(arr: T[]): T | undefined {
  return arr.length ? arr[arr.length - 1] : undefined;
}

export function SensorStatusRow({
  mode,
  updatedAt,
  eeg,
  ecg,
}: {
  mode: "demo" | "live";
  updatedAt: number;
  eeg: { connected: boolean; confidence: number; status: string };
  ecg: { connected: boolean; confidence: number; status: string };
}) {
  const fmt = new Date(updatedAt).toLocaleTimeString();
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
      <span className="rounded-full border px-2 py-1">
        모드: {mode === "demo" ? "데모(센서 미연결)" : "라이브"}
      </span>
      <span className="rounded-full border px-2 py-1">업데이트: {fmt}</span>
      <span className="rounded-full border px-2 py-1">
        EEG: {eeg.connected ? "연결됨" : "미연결"} · {(eeg.confidence * 100).toFixed(0)}% · {eeg.status}
      </span>
      <span className="rounded-full border px-2 py-1">
        ECG: {ecg.connected ? "연결됨" : "미연결"} · {(ecg.confidence * 100).toFixed(0)}% · {ecg.status}
      </span>
    </div>
  );
}

export function EEGPanel({
  bands,
  focusTrend,
  calmTrend,
}: {
  bands: any;
  focusTrend: any[];
  calmTrend: any[];
}) {
    const focus = last(focusTrend)?.v ?? "—";
    const calm = last(calmTrend)?.v ?? "—";

  return (
    <div className="rounded-2xl border p-4">
      <div className="flex items-center justify-between">
        <div className="font-semibold">EEG · Brain</div>
        <div className="text-sm text-slate-600">Focus {focus} · Calm {calm}</div>
      </div>

      <div className="mt-3">
        <div className="text-xs text-slate-600">Band Power</div>
        <BandStack bands={bands} />
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div>
          <div className="text-xs text-slate-600">Focus (최근)</div>
          <TrendLine data={focusTrend} />
        </div>
        <div>
          <div className="text-xs text-slate-600">Calm (최근)</div>
          <TrendLine data={calmTrend} />
        </div>
      </div>
    </div>
  );
}

export function ECGPanel({
  hrTrend,
  hrvTrend,
  wave,
}: {
  hrTrend: any[];
  hrvTrend: any[];
  wave: any[];
}) {
    const hr = last(hrTrend)?.v ?? "—";
    const hrv = last(hrvTrend)?.v ?? "—";

  return (
    <div className="rounded-2xl border p-4">
      <div className="flex items-center justify-between">
        <div className="font-semibold">ECG · Heart</div>
        <div className="text-sm text-slate-600">HR {hr} bpm · HRV {hrv} ms</div>
      </div>

      <div className="mt-3">
        <div className="text-xs text-slate-600">ECG Wave (데모)</div>
        <SparkLine data={wave} />
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div>
          <div className="text-xs text-slate-600">HR Trend</div>
          <TrendLine data={hrTrend} />
        </div>
        <div>
          <div className="text-xs text-slate-600">HRV Trend</div>
          <TrendLine data={hrvTrend} />
        </div>
      </div>
    </div>
  );
}
