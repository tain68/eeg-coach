import React from "react";
import Card from "../components/Card";
import { useI18n } from "../i18n";

export default function Trends() {
  const { t } = useI18n();
  return (
    <div className="grid gap-6">
      <Card title={t("nav.trends")} subtitle="주간/월간 패턴과 상관관계를 코치 시선으로 정리합니다.">
        <div className="grid gap-3 md:grid-cols-3">
          <Box title="집중 흐름" body="(준비 중) 주간 평균 + 집중이 잘 나오는 시간대." />
          <Box title="긴장/안정" body="(준비 중) 흔들림(변동성)과 안정 지표의 관계." />
          <Box title="수면 & 퍼포먼스" body="(준비 중) 수면과 세션 성과의 상관." />
        </div>
      </Card>
    </div>
  );
}

function Box({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl border bg-white p-4">
      <div className="font-semibold">{title}</div>
      <div className="mt-2 text-sm text-slate-600">{body}</div>
    </div>
  );
}