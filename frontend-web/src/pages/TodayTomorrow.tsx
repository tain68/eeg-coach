import React, { useEffect, useMemo, useState } from "react";
import Card from "../components/Card";
import Stat from "../components/Stat";
import { api } from "../api/client";
import { useI18n } from "../i18n";

type ProxyInputs = {
  sleepHours: number;
  mood: number; // 1..5
  stress: number; // 1..5
  calendarLoad: number; // 0..100
  workoutMin: number;
  note: string;
};

const STORAGE_KEY = "opus_proxy_inputs_v1";

export default function TodayTomorrow() {
  const { t } = useI18n();
  const today = new Date().toISOString().slice(0, 10);

  // --- Daily data (server) ---
  const [loading, setLoading] = useState(false);
  const [daily, setDaily] = useState<any | null>(null);
  const [err, setErr] = useState<string | null>(null);

  // --- Proxy inputs (no_device mode) ---
  const [proxy, setProxy] = useState<ProxyInputs>(() => loadProxy());

  const derived = useMemo(() => {
    // A very simple local heuristic when device is absent (safe, non-medical).
    // 0..1-ish scores
    const energy = clamp01((proxy.sleepHours - 4) / 5) * 0.6 + clamp01((6 - proxy.stress) / 5) * 0.2 + clamp01(proxy.mood / 5) * 0.2;
    const strain = clamp01(proxy.calendarLoad / 100) * 0.5 + clamp01(proxy.stress / 5) * 0.3 + clamp01((60 - proxy.workoutMin) / 60) * 0.2;
    return { energy, strain };
  }, [proxy]);

  async function refresh() {
    setLoading(true);
    setErr(null);
    try {
      const data = await api.getDaily(today);
      setDaily(data);
    } catch (e: any) {
      setErr(e?.message || String(e));
      setDaily(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function saveProxyLocal() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(proxy));
  }

  async function saveProxyAndTryServer() {
    saveProxyLocal();
    try {
      // Optional endpoint (if backend supports it later)
      await api.upsertDailyProxy(today, proxy);
      await refresh();
    } catch (e: any) {
      // Keep UX smooth: server may not support this yet.
      setErr((prev) => prev ?? `일단 기기 없이 기록했어요. (서버 연동 준비 중)\n상세: ${e?.message || e}`);
    }
  }

  const serverSummary = daily?.summary ?? null;
  const serverTomorrow = daily?.tomorrow_prediction ?? null;
  const serverAdvice = daily?.advice_json ?? null;

  return (
    <div className="grid gap-6">
      <Card
        title={t("today.title")}
        subtitle={t("today.subtitle")}
        right={
          <div className="flex items-center gap-2">
            <span className="rounded-xl border bg-white px-3 py-2 text-sm text-slate-700">
              {today}
            </span>
            <button
              className="rounded-xl border bg-white px-3 py-2 text-sm hover:bg-slate-50"
              onClick={refresh}
              disabled={loading}
            >
              {loading ? "새로고침 중…" : "새로고침"}
            </button>
          </div>
        }
      >
        {err ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            {err}
          </div>
        ) : null}

        {/* Top KPIs */}
        <div className="grid gap-3 md:grid-cols-4">
          <Stat label="에너지(추정)" value={derived.energy.toFixed(2)} hint={t("today.section_local")} />
          <Stat label="피로도(추정)" value={derived.strain.toFixed(2)} hint={t("today.section_local")} />
          <Stat label="집중(서버)" value={fmtMaybe(serverSummary?.focus_avg)} hint={t("today.section_server")} />
          <Stat label="안정(서버)" value={fmtMaybe(serverSummary?.calm_avg)} hint={t("today.section_server")} />
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-2">
          <Panel
            title="오늘 요약"
            body={
              serverSummary
                ? <JsonPreview obj={serverSummary} />
                : <Placeholder text="아직 오늘 요약이 없어요. 아래에서 기기 없이 기록을 추가하거나, 라이브/세션을 완료하면 자동으로 요약이 만들어집니다." />
            }
          />
          <Panel
            title="내일 코칭(예측)"
            body={
              serverTomorrow
                ? <JsonPreview obj={serverTomorrow} />
                : <Placeholder text="아직 내일 코칭이 없어요. 선택한 날짜 기준으로 백엔드가 tomorrow_prediction을 반환하도록 연결하면 자동으로 표시됩니다." />
            }
          />
        </div>

        <div className="mt-6 rounded-2xl border p-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="font-semibold">기기 없이도 코칭 가능</div>
              <div className="mt-1 text-sm text-slate-600">
                EEG 기기가 없어도 괜찮아요. 수면/기분/일정/운동 기록만으로도 안전한 루틴 코칭을 제공할 수 있어요.
              </div>
            </div>
            <div className="flex gap-2">
              <button
                className="rounded-xl border bg-white px-3 py-2 text-sm hover:bg-slate-50"
                onClick={() => { setProxy(defaultProxy()); localStorage.removeItem(STORAGE_KEY); }}
              >
                초기화
              </button>
              <button
                className="rounded-xl bg-slate-900 px-3 py-2 text-sm text-white hover:opacity-90"
                onClick={saveProxyAndTryServer}
              >
                저장 (로컬 + 서버 반영 시도)
              </button>
            </div>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <Field label={t("today.sleep")}>
              <input
                type="number"
                min={0}
                max={24}
                step={0.5}
                value={proxy.sleepHours}
                onChange={(e) => setProxy({ ...proxy, sleepHours: Number(e.target.value) })}
                className="w-full rounded-xl border px-3 py-2 text-sm"
              />
            </Field>

            <Field label={t("today.calendar")}>
              <input
                type="number"
                min={0}
                max={100}
                step={5}
                value={proxy.calendarLoad}
                onChange={(e) => setProxy({ ...proxy, calendarLoad: Number(e.target.value) })}
                className="w-full rounded-xl border px-3 py-2 text-sm"
              />
            </Field>

            <Field label="기분 (1~5)">
              <input
                type="range"
                min={1}
                max={5}
                value={proxy.mood}
                onChange={(e) => setProxy({ ...proxy, mood: Number(e.target.value) })}
                className="w-full"
              />
              <div className="mt-1 text-xs text-slate-500">현재 값: {proxy.mood}</div>
            </Field>

            <Field label="스트레스 (1~5)">
              <input
                type="range"
                min={1}
                max={5}
                value={proxy.stress}
                onChange={(e) => setProxy({ ...proxy, stress: Number(e.target.value) })}
                className="w-full"
              />
              <div className="mt-1 text-xs text-slate-500">현재 값: {proxy.stress}</div>
            </Field>

            <Field label="운동 시간(분)">
              <input
                type="number"
                min={0}
                max={600}
                step={5}
                value={proxy.workoutMin}
                onChange={(e) => setProxy({ ...proxy, workoutMin: Number(e.target.value) })}
                className="w-full rounded-xl border px-3 py-2 text-sm"
              />
            </Field>

            <Field label={t("today.note")}>
              <textarea
                value={proxy.note}
                onChange={(e) => setProxy({ ...proxy, note: e.target.value })}
                className="h-24 w-full resize-none rounded-xl border px-3 py-2 text-sm"
                placeholder="예) 내일 큰 일정, 시차, 어깨 통증, 라운드 예정 등"
              />
            </Field>
          </div>

          <div className="mt-5 grid gap-3 md:grid-cols-2">
            <div className="rounded-2xl border bg-white p-4">
              <div className="font-semibold">즉시 코칭 (로컬)</div>
              <div className="mt-2 text-sm text-slate-600">
                {instantCoach(proxy)}
              </div>
            </div>

            <div className="rounded-2xl border bg-white p-4">
              <div className="font-semibold">서버 코칭</div>
              <div className="mt-2 text-sm text-slate-600">
                {serverAdvice ? <JsonPreview obj={serverAdvice} /> : "(준비 중) — /daily 응답의 advice_json을 연결하면 여기에 표시돼요."}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 text-sm text-slate-600">
          사용 API: <code className="rounded bg-slate-100 px-1 py-0.5">GET /daily/&lt;date&gt;</code> (선택:{" "}
          <code className="rounded bg-slate-100 px-1 py-0.5">POST /daily/&lt;date&gt;/proxy</code>).
        </div>
      </Card>
    </div>
  );
}

function Panel({ title, body }: { title: string; body: React.ReactNode }) {
  return (
    <div className="rounded-2xl border bg-white p-4">
      <div className="font-semibold">{title}</div>
      <div className="mt-2 text-sm text-slate-600">{body}</div>
    </div>
  );
}

function Placeholder({ text }: { text: string }) {
  return <div className="text-sm text-slate-600">{text}</div>;
}

function JsonPreview({ obj }: { obj: any }) {
  return (
    <pre className="max-h-64 overflow-auto rounded-xl bg-slate-50 p-3 text-xs text-slate-800">
      {JSON.stringify(obj, null, 2)}
    </pre>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border bg-white p-4">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="mt-2">{children}</div>
    </div>
  );
}

function fmtMaybe(v: any) {
  if (v === null || v === undefined) return "—";
  const n = typeof v === "number" ? v : Number(v);
  if (Number.isNaN(n)) return "—";
  return n.toFixed(2);
}

function clamp01(x: number) {
  return Math.max(0, Math.min(1, x));
}

function defaultProxy(): ProxyInputs {
  return { sleepHours: 7, mood: 3, stress: 3, calendarLoad: 50, workoutMin: 20, note: "" };
}

function loadProxy(): ProxyInputs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultProxy();
    const p = JSON.parse(raw);
    return { ...defaultProxy(), ...p };
  } catch {
    return defaultProxy();
  }
}

function instantCoach(p: ProxyInputs) {
  // Simple, safe heuristics (not medical).
  if (p.sleepHours < 5) return "수면이 부족해요 → 오전은 가볍게. 물 한 컵 + 햇빛 10분 산책으로 리듬을 세팅해요.";
  if (p.stress >= 4 && p.calendarLoad >= 70) return "스트레스↑ + 일정 과부하예요 → 블록 사이 ‘2분 호흡’(4초 들숨, 6초 날숨)으로 리셋하세요.";
  if (p.mood <= 2) return "기분이 처져 있어요 → 5~10분짜리 ‘확실한 성공’ 하나로 스타트를 끊고 흐름을 이어가요.";
  if (p.workoutMin >= 60 && p.stress <= 2) return "운동량은 충분하고 스트레스가 낮아요 → 오늘은 ‘집중 훈련(퍼팅/루틴)’에 최고 컨디션!";
  return "밸런스가 좋아요 → 25~45분 핵심 1개를 끝내고, 짧은 휴식으로 리듬을 유지해요.";
}
