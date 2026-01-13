import React from "react";

type Pt = { t: number; v: number };

function normalize(data: Pt[]) {
  if (!data.length) return { min: 0, max: 1 };
  let min = data[0].v, max = data[0].v;
  for (const p of data) {
    if (p.v < min) min = p.v;
    if (p.v > max) max = p.v;
  }
  if (min === max) { min -= 1; max += 1; }
  return { min, max };
}

function buildPath(data: Pt[], w: number, h: number, pad = 6) {
  if (data.length < 2) return "";
  const { min, max } = normalize(data);
  const x0 = pad, y0 = pad, x1 = w - pad, y1 = h - pad;

  const n = data.length - 1;
  const sx = (x1 - x0) / n;
  const sy = (y1 - y0) / (max - min);

  let d = "";
  for (let i = 0; i < data.length; i++) {
    const x = x0 + sx * i;
    const y = y1 - (data[i].v - min) * sy;
    d += (i === 0 ? "M" : "L") + x.toFixed(2) + " " + y.toFixed(2) + " ";
  }
  return d.trim();
}

function SparkLine({ data }: { data: Pt[] }) {
  const d = buildPath(data, 300, 80);
  return (
    <svg viewBox="0 0 300 80" className="h-24 w-full">
      {/* 배경이 투명이라 안보일 수 있어 배경/테두리 추가 */}
      <rect x="0" y="0" width="300" height="80" fill="#ffffff" />
      <rect x="0.5" y="0.5" width="299" height="79" fill="none" stroke="#e5e7eb" />
      {/* path가 실제로 생성됐는지 확인용 */}
      {d ? (
        <path d={d} fill="none" stroke="#0f172a" strokeWidth="2" />
      ) : (
        <text x="10" y="40" fontSize="12" fill="#ef4444">NO PATH</text>
      )}
    </svg>
  );
}

export function TrendLine({ data }: { data: Pt[] }) {
  const w = 640, h = 112;
  const path = buildPath(data, w, h);
  return (
    <div className="h-28 w-full">
      <svg viewBox={`0 0 ${w} ${h}`} className="h-full w-full">
        <path d={path} fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
    </div>
  );
}

export function BandStack({
  bands,
}: {
  bands: { delta: number; theta: number; alpha: number; beta: number; gamma: number };
}) {
  // 합이 1이 아니어도 동작하도록 normalize
  const keys: Array<keyof typeof bands> = ["delta", "theta", "alpha", "beta", "gamma"];
  const raw = keys.map((k) => Math.max(0, bands[k] ?? 0));
  const sum = raw.reduce((a, x) => a + x, 0) || 1;
  const vals = raw.map((x) => x / sum);

  // 단색(테마 따라가게)으로만 구분선 표시 (색 지정 X)
  const w = 640, h = 40;
  const pad = 6;
  const x0 = pad, x1 = w - pad;
  let cur = x0;

  // 구분선/블록은 stroke로만 구분 (색 없이도 보기 좋게)
  return (
    <div className="h-20 w-full">
      <svg viewBox={`0 0 ${w} ${h}`} className="h-full w-full">
        <rect x={x0} y={pad} width={x1 - x0} height={h - pad * 2} fill="none" stroke="currentColor" strokeWidth="1" opacity="0.35" />
        {vals.map((v, i) => {
          const ww = (x1 - x0) * v;
          const x = cur;
          cur += ww;
          return (
            <rect
              key={i}
              x={x}
              y={pad}
              width={ww}
              height={h - pad * 2}
              fill="currentColor"
              opacity={0.10 + i * 0.06} // 색 지정 없이 단계만
            />
          );
        })}
        {/* 경계선 */}
        {(() => {
          let c = x0;
          return vals.slice(0, -1).map((v, i) => {
            c += (x1 - x0) * v;
            return <line key={i} x1={c} x2={c} y1={pad} y2={h - pad} stroke="currentColor" strokeWidth="1" opacity="0.25" />;
          });
        })()}
      </svg>
    </div>
  );
}
