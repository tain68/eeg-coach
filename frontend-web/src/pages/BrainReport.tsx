import React, { useState } from "react";
import Card from "../components/Card";

export default function BrainReport() {
  const [fileName, setFileName] = useState<string | null>(null);

  return (
    <div className="grid gap-6">
      <Card title="브레인 리포트(PDF)" subtitle="전문 리포트가 있다면 업로드해 ‘기본 성향’ 코칭에 참고할 수 있어요(선택).">
        <div className="rounded-2xl border p-4">
          <div className="text-sm text-slate-600">
            ※ 의료 진단 기능이 아닙니다. 업로드된 리포트는 컨디션/루틴 코칭을 개인화하기 위한 참고 자료로만 사용됩니다.
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <label className="rounded-xl border bg-white px-3 py-2 text-sm hover:bg-slate-50">
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
              />
              PDF 업로드
            </label>
            {fileName ? <span className="text-sm text-slate-700">{fileName}</span> : null}
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-2">
            <div className="rounded-2xl border p-4">
              <div className="font-semibold">자동 요약(준비 중)</div>
              <div className="mt-2 text-sm text-slate-600">
                핵심 성향, 집중/스트레스 균형, 루틴 추천을 코치 톤으로 요약해드릴게요.
              </div>
            </div>
            <div className="rounded-2xl border p-4">
              <div className="font-semibold">개인정보/보관 정책</div>
              <div className="mt-2 text-sm text-slate-600">
                원시 EEG 원본 저장은 기본적으로 꺼져 있습니다. (집중/안정/피로/변동성 등) 지표 중심으로만 활용합니다.
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}