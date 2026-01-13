import React from "react";
import { Link } from "react-router-dom";
import Card from "../components/Card";
import Stat from "../components/Stat";
import { useI18n } from "../i18n";

/* ======================
   간단 SVG 차트 유틸
====================== */

type Pt = { t: number; v: number };

function buildPath(data: Pt[], w: number, h: number, pad = 6) {
  if (data.length < 2) return "";
  let min = data[0].v, max = data[0].v;
  for (const p of data) {
    if (p.v < min) min = p.v;
    if (p.v > max) max = p.v;
  }
  if (min === max) { min -= 1; max += 1; }

  const x0 = pad, x1 = w - pad;
  const y0 = pad, y1 = h - pad;
  const sx = (x1 - x0) / (data.length - 1);
  const sy = (y1 - y0) / (max - min);

  let d = "";
  data.forEach((p, i) => {
    const x = x0 + sx * i;
    const y = y1 - (p.v - min) * sy;
    d += (i === 0 ? "M" : "L") + x + " " + y + " ";
  });
  return d;
}

function SparkLine({ data }: { data: Pt[] }) {
  return (
    <svg viewBox="0 0 300 80" className="h-24 w-full">
      <path d={buildPath(data, 300, 80)} fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function BandBar({ bands }: { bands: number[] }) {
  const sum = bands.reduce((a, b) => a + b, 0) || 1;
  let acc = 0;
  return (
    <svg viewBox="0 0 300 40" className="h-16 w-full">
      {bands.map((v, i) => {
        const w = (v / sum) * 300;
        const x = acc;
        acc += w;
        return (
          <rect
            key={i}
            x={x}
            y={4}
            width={w}
            height={32}
            fill="currentColor"
            opacity={0.15 + i * 0.1}
          />
        );
      })}
    </svg>
  );
}

/* ======================
   Home
====================== */

export default function Home() {
  const { t } = useI18n();

  // 🔹 데모 데이터 (나중에 센서 값으로 교체)
  const now = Date.now();
  const trend = (base: number) =>
    Array.from({ length: 30 }, (_, i) => ({
      t: now - (30 - i) * 2000,
      v: base + Math.sin(i / 4) * 5,
    }));

  const focus = 62;
  const calm = 58;
  const fatigue = 41;
  const variability = 36;

  return (
    <div className="grid gap-6">
      <Card
        title={t("nav.home")}
        subtitle="오늘 컨디션 · 세션 · 리포트를 한 번에 확인하세요."
        right={
          <Link
            to="/today"
            className="rounded-xl bg-slate-900 px-3 py-2 text-sm text-white hover:opacity-90"
          >
            오늘/내일 보기
          </Link>
        }
      >
        {/* ===== Stat ===== */}
        <div className="grid gap-3 md:grid-cols-4">
        <Stat label="집중" value={`${focus}`} hint="오늘 평균" />
        <Stat label="안정" value={`${calm}`} hint="오늘 평균" />
        <Stat label="피로" value={`${fatigue}`} hint="오늘 평균" />
        <Stat label="변동" value={`${variability}`} hint="오늘 평균" />
        </div>

        {/* ===== 그래픽 대시보드 ===== */}
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {/* EEG */}
          <div className="rounded-2xl border p-4">
            <div className="flex justify-between items-center">
              <div className="font-semibold">EEG · Brain</div>
              <div className="text-sm text-slate-600">
                Focus {focus} · Calm {calm}
              </div>
            </div>

            <div className="mt-3 text-xs text-slate-600">Band Power</div>
            <BandBar bands={[0.18, 0.22, 0.25, 0.23, 0.12]} />

            <div className="mt-4">
              <div className="text-xs text-slate-600">Focus Trend</div>
              <SparkLine data={trend(focus)} />
            </div>
          </div>

          {/* ECG */}
          <div className="rounded-2xl border p-4">
            <div className="flex justify-between items-center">
              <div className="font-semibold">ECG · Heart</div>
              <div className="text-sm text-slate-600">
                HR 72 bpm · HRV 38 ms
              </div>
            </div>

            <div className="mt-3 text-xs text-slate-600">Heart Rate Trend</div>
            <SparkLine data={trend(72)} />

            <div className="mt-4 text-xs text-slate-600">HRV Trend</div>
            <SparkLine data={trend(38)} />
          </div>
        </div>

        {/* ===== 기존 하단 영역 유지 ===== */}
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl border p-4">
            <div className="font-semibold">지금 하면 좋은 한 가지</div>
            <div className="mt-2 text-sm text-slate-600">
              5–10분 짧은 세션으로 워밍업해볼까요? 기기가 없다면 수면/기분을 빠르게
              기록해도 코칭 정확도가 올라갑니다.
            </div>
            <div className="mt-4 flex gap-2">
              <Link className="rounded-xl border px-3 py-2 text-sm hover:bg-slate-50" to="/live">
                라이브 세션
              </Link>
              <Link className="rounded-xl border px-3 py-2 text-sm hover:bg-slate-50" to="/settings">
                데이터/기기 설정
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border p-4">
            <div className="font-semibold">리포트</div>
            <div className="mt-2 text-sm text-slate-600">
              브레인 리포트(PDF)를 업로드/연동하면 기본 성향(베이스라인)을 잡아 코칭이
              더 정교해집니다.
            </div>
            <div className="mt-4">
              <Link className="rounded-xl border px-3 py-2 text-sm hover:bg-slate-50" to="/brain-report">
                브레인 리포트
              </Link>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
