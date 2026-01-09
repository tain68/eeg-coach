import React from "react";
import { Link } from "react-router-dom";
import Card from "../components/Card";
import Stat from "../components/Stat";
import { useI18n } from "../i18n";

export default function Home() {
  const { t } = useI18n();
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
        <div className="grid gap-3 md:grid-cols-4">
          <Stat label="집중" value="—" hint="오늘 평균" />
          <Stat label="안정" value="—" hint="오늘 평균" />
          <Stat label="피로" value="—" hint="오늘 평균" />
          <Stat label="변동" value="—" hint="오늘 평균" />
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl border p-4">
            <div className="font-semibold">지금 하면 좋은 한 가지</div>
            <div className="mt-2 text-sm text-slate-600">
              5–10분 짧은 세션으로 워밍업해볼까요? 기기가 없다면 수면/기분을 빠르게 기록해도 코칭 정확도가 올라갑니다.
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
              브레인 리포트(PDF)를 업로드/연동하면 기본 성향(베이스라인)을 잡아 코칭이 더 정교해집니다.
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