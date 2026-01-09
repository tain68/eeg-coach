import React, { useState } from "react";
import Card from "../components/Card";
import { useI18n } from "../i18n";

export default function Settings() {
  const { t } = useI18n();
  const [deviceMode, setDeviceMode] = useState<"eeg" | "no_device" | "mixed">("no_device");

  return (
    <div className="grid gap-6">

      <div className="rounded-2xl border bg-white p-6">
        <div className="text-lg font-semibold">{t("settings.lang")}</div>
        <div className="mt-2 text-sm text-slate-600">
          현재 화면은 <b>한국어</b>로 고정되어 있습니다. (요청하신 대로 버튼/토스트/에러까지 한글화)
        </div>
      </div>

      <Card title={t("settings.title")} subtitle="기기 모드를 선택하고, 캘린더/이메일 같은 데이터 소스를 연결합니다(준비 중).">
        <div className="rounded-2xl border p-4">
          <div className="font-semibold">기기 모드</div>
          <div className="mt-2 text-sm text-slate-600">측정 기기가 없어도 괜찮아요. 수면/기분/스트레스/훈련 시간만 기록하면 ‘컨디션 코치’가 루틴을 추천합니다.</div>

          <div className="mt-4 flex flex-wrap gap-2">
            {(["no_device", "eeg", "mixed"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setDeviceMode(m)}
                className={[
                  "rounded-xl border px-3 py-2 text-sm",
                  deviceMode === m ? "bg-slate-900 text-white" : "bg-white hover:bg-slate-50",
                ].join(" ")}
              >
                {m === "no_device" ? "기기 없이" : m === "eeg" ? "EEG 연결" : "혼합"}
              </button>
            ))}
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-2">
            <div className="rounded-2xl border bg-white p-4">
              <div className="font-semibold">캘린더 연결</div>
              <div className="mt-2 text-sm text-slate-600">(준비 중) 일정 부담도를 분석해서 내일 루틴(연습/휴식) 추천 정확도를 올립니다.</div>
              <div className="mt-4">
                <button className="rounded-xl border px-3 py-2 text-sm hover:bg-slate-50">연결하기</button>
              </div>
            </div>

            <div className="rounded-2xl border bg-white p-4">
              <div className="font-semibold">이메일 연결</div>
              <div className="mt-2 text-sm text-slate-600">(준비 중) 중요한 메일을 요약하고, 업무 부담/스트레스 지표에 반영합니다.</div>
              <div className="mt-4">
                <button className="rounded-xl border px-3 py-2 text-sm hover:bg-slate-50">연결하기</button>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}