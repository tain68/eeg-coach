import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Card from "../components/Card";
import Stat from "../components/Stat";
import { api } from "../api/client";

export default function SessionDetail() {
  const { id = "" } = useParams();
  const [data, setData] = useState<any | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    api.getSession(id)
      .then(setData)
      .catch((e) => setErr(String(e?.message || e)));
  }, [id]);

  const demo = {
    id,
    source: "no_device",
    sport_type: "work",
    aggregates: { focus_avg: 0.58, calm_avg: 0.52, fatigue_avg: 0.33, volatility_avg: 0.21 },
  };

  const s = data ?? demo;

  return (
    <div className="grid gap-6">
      <Card title="세션 상세" subtitle={`세션 ID: ${id}`}>
        {err ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            아직 /sessions/{id} API가 준비되지 않았어요: {err}
          </div>
        ) : null}

        <div className="grid gap-3 md:grid-cols-4">
          <Stat label="평균 집중" value={fmt(s?.aggregates?.focus_avg)} />
          <Stat label="평균 안정" value={fmt(s?.aggregates?.calm_avg)} />
          <Stat label="피로 지표" value={fmt(s?.aggregates?.fatigue_avg)} />
          <Stat label="변동성" value={fmt(s?.aggregates?.volatility_avg)} />
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl border p-4">
            <div className="font-semibold">핵심 구간</div>
            <div className="mt-2 text-sm text-slate-600">
              (준비 중) 집중이 최고였던 구간, 변동성이 가장 컸던 순간, 회복에 걸린 시간 등을 보여드립니다.
            </div>
          </div>
          <div className="rounded-2xl border p-4">
            <div className="font-semibold">코치 코멘트</div>
            <div className="mt-2 text-sm text-slate-600">
              (준비 중) 서버가 생성한 요약 + 다음 세션 추천 루틴을 제공합니다.
            </div>
            <div className="mt-4">
              <button className="rounded-xl bg-slate-900 px-3 py-2 text-sm text-white hover:opacity-90">
                상세 분석 요청
              </button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

function fmt(v: any) {
  if (v === null || v === undefined) return "—";
  const n = typeof v === "number" ? v : Number(v);
  if (Number.isNaN(n)) return "—";
  return n.toFixed(2);
}
