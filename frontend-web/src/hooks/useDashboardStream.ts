import { useEffect, useMemo, useState } from "react";

export type TrendPoint = { t: number; v: number };

export type DashboardData = {
  mode: "demo" | "live";
  updatedAt: number;

  quality: {
    eeg: { connected: boolean; confidence: number; status: "ok" | "noisy" | "low_contact" };
    ecg: { connected: boolean; confidence: number; status: "ok" | "noisy" | "motion" };
  };

  eeg: {
    bands: { delta: number; theta: number; alpha: number; beta: number; gamma: number }; // 0~1
    focusTrend: TrendPoint[];
    calmTrend: TrendPoint[];
  };

  heart: {
    hrTrend: TrendPoint[];
    hrvTrend: TrendPoint[]; // RMSSD ms
    wave: TrendPoint[];     // ECG 데모 파형
  };
};

function clamp01(x: number) {
  return Math.max(0, Math.min(1, x));
}

export function useDashboardStream() {
  const [data, setData] = useState<DashboardData>(() => {
    const now = Date.now();
    const baseTrend = (v: number) =>
      Array.from({ length: 60 }, (_, i) => ({ t: now - (60 - i) * 5000, v }));

    return {
      mode: "demo",
      updatedAt: now,
      quality: {
        eeg: { connected: false, confidence: 0.72, status: "ok" },
        ecg: { connected: false, confidence: 0.78, status: "ok" },
      },
      eeg: {
        bands: { delta: 0.18, theta: 0.22, alpha: 0.25, beta: 0.25, gamma: 0.10 },
        focusTrend: baseTrend(58),
        calmTrend: baseTrend(62),
      },
      heart: {
        hrTrend: baseTrend(72),
        hrvTrend: baseTrend(38),
        wave: Array.from({ length: 300 }, (_, i) => {
          const t = now - (300 - i) * 30;
          const x = i / 12;
          const r = i % 90 === 60 ? 1.6 : 0;
          const v = Math.sin(x) * 0.12 + Math.sin(x * 0.33) * 0.08 + r;
          return { t, v };
        }),
      },
    };
  });

  const tick = useMemo(() => ({ id: 0 }), []);

  useEffect(() => {
    const interval = setInterval(() => {
      setData((prev) => {
        const now = Date.now();

        const lastHR = prev.heart.hrTrend.length
        ? prev.heart.hrTrend[prev.heart.hrTrend.length - 1].v
        : 72;

        const lastHRV = prev.heart.hrvTrend.length
        ? prev.heart.hrvTrend[prev.heart.hrvTrend.length - 1].v
        : 38;
        const hr = Math.round(lastHR + (Math.random() - 0.5) * 2);
        const hrv = Math.round(lastHRV + (Math.random() - 0.5) * 2);

        const hrTrend = [...prev.heart.hrTrend.slice(-59), { t: now, v: hr }];
        const hrvTrend = [...prev.heart.hrvTrend.slice(-59), { t: now, v: hrv }];

        const lastFocus = prev.eeg.focusTrend.length
        ? prev.eeg.focusTrend[prev.eeg.focusTrend.length - 1].v
        : 58;

        const lastCalm = prev.eeg.calmTrend.length
        ? prev.eeg.calmTrend[prev.eeg.calmTrend.length - 1].v
        : 62;
        const focus = Math.round(lastFocus + (Math.random() - 0.5) * 3);
        const calm = Math.round(lastCalm + (Math.random() - 0.5) * 3);

        const focusTrend = [...prev.eeg.focusTrend.slice(-59), { t: now, v: focus }];
        const calmTrend = [...prev.eeg.calmTrend.slice(-59), { t: now, v: calm }];

        const b = prev.eeg.bands;
        let delta = clamp01(b.delta + (Math.random() - 0.5) * 0.02);
        let theta = clamp01(b.theta + (Math.random() - 0.5) * 0.02);
        let alpha = clamp01(b.alpha + (Math.random() - 0.5) * 0.02);
        let beta = clamp01(b.beta + (Math.random() - 0.5) * 0.02);
        let gamma = clamp01(b.gamma + (Math.random() - 0.5) * 0.02);
        const sum = delta + theta + alpha + beta + gamma || 1;
        delta /= sum; theta /= sum; alpha /= sum; beta /= sum; gamma /= sum;

        const wave = Array.from({ length: 300 }, (_, i) => {
          const t = now - (300 - i) * 30;
          const x = (i + tick.id) / 12;
          const r = i % 90 === 60 ? 1.6 : 0;
          const v = Math.sin(x) * 0.12 + Math.sin(x * 0.33) * 0.08 + r;
          return { t, v };
        });
        tick.id += 1;

        return {
          ...prev,
          updatedAt: now,
          eeg: { bands: { delta, theta, alpha, beta, gamma }, focusTrend, calmTrend },
          heart: { hrTrend, hrvTrend, wave },
        };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [tick]);

  return data;
}
