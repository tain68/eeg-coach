import React, { useMemo, useState } from "react";
import Card from "../components/Card";
import Stat from "../components/Stat";
import { useI18n } from "../i18n";

export default function LiveSession() {
  const { t } = useI18n();
  const [mode, setMode] = useState<"device" | "no_device">("no_device");
  const [running, setRunning] = useState(false);

  const stats = useMemo(() => {
    if (!running) return { focus: "—", calm: "—", fatigue: "—", volatility: "—" };
    return { focus: "0.62", calm: "0.55", fatigue: "0.31", volatility: "0.18" };
  }, [running]);

  return (
    <div className="grid gap-6">
      <Card
        title={t("nav.live")}
        subtitle="실시간 코칭(룰 기반) — 기기 연결 또는 ‘기기 없이’ 기록으로도 동작합니다."
        right={
          <div className="flex gap-2">
            <button
              className={[
                "rounded-xl border px-3 py-2 text-sm",
                mode === "no_device" ? "bg-slate-900 text-white" : "bg-white hover:bg-slate-50",
              ].join(" ")}
              onClick={() => setMode("no_device")}
            >
              기기 없이
            </button>
            <button
              className={[
                "rounded-xl border px-3 py-2 text-sm",
                mode === "device" ? "bg-slate-900 text-white" : "bg-white hover:bg-slate-50",
              ].join(" ")}
              onClick={() => setMode("device")}
            >
              EEG 기기
            </button>
          </div>
        }
      >
        <div className="grid gap-3 md:grid-cols-4">
          <Stat label="집중" value={stats.focus} />
          <Stat label="안정" value={stats.calm} />
          <Stat label="피로" value={stats.fatigue} />
          <Stat label="변동" value={stats.volatility} />
        </div>

        <div className="mt-6 rounded-2xl border p-4">
          <div className="font-semibold">즉시 코칭</div>
          <div className="mt-2 text-sm text-slate-600">
            {running
              ? "긴장 신호가 살짝 보여요 → 2번만 천천히 호흡(4초 들이마시고, 6초 내쉬기). 그립과 어깨 힘도 10%만 풀어볼까요?"
              : "세션을 시작하면 실시간 코칭이 바로 나옵니다."}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              className="rounded-xl bg-slate-900 px-3 py-2 text-sm text-white hover:opacity-90"
              onClick={() => setRunning(true)}
              disabled={running}
            >
              시작
            </button>
            <button
              className="rounded-xl border px-3 py-2 text-sm hover:bg-slate-50"
              onClick={() => setRunning(false)}
              disabled={!running}
            >
              종료
            </button>
            {mode === "device" ? (
              <button className="rounded-xl border px-3 py-2 text-sm hover:bg-slate-50">
                BLE 연결
              </button>
            ) : (
              <button className="rounded-xl border px-3 py-2 text-sm hover:bg-slate-50">
                기기 없이 기록
              </button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}