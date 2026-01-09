import React, { createContext, useContext, useMemo } from "react";

/**
 * ✅ 100% 한글 UI
 * - 언어 토글 제거, 한국어 고정
 * - 화면에서 t("...")를 사용하는 키만 최소로 유지
 */

type Dict = Record<string, string>;

const ko: Dict = {
  "app.title": "컨디션 코치",

  // Navigation
  "nav.home": "홈",
  "nav.today": "오늘 / 내일",
  "nav.live": "라이브 세션",
  "nav.sessions": "세션",
  "nav.brain_report": "브레인 리포트",
  "nav.trends": "트렌드",
  "nav.settings": "설정/데이터",

  // Common
  "common.save": "저장",

  // Settings
  "settings.title": "설정",
  "settings.lang": "언어",
  "settings.device_mode": "기기 모드",

  // Today/Tomorrow
  "today.title": "오늘 / 내일",
  "today.subtitle": "오늘 컨디션 요약과 내일 루틴을 코치처럼 정리해드려요.",
  "today.section_local": "기기 없이 입력(프록시)",
  "today.section_server": "서버 분석(EEG/세션 기반)",
  "today.sleep": "수면",
  "today.calendar": "일정",
  "today.note": "코치 메모",
};

type I18nCtx = {
  t: (key: string) => string;
};

const Ctx = createContext<I18nCtx | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const value = useMemo<I18nCtx>(() => {
    return {
      t: (key: string) => ko[key] ?? key,
    };
  }, []);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
