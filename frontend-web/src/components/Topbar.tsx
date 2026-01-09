import React from "react";

export default function Topbar() {
  return (
    <header className="flex items-center justify-between rounded-2xl bg-white px-5 py-4 shadow-sm">
      <div>
        <div className="text-xs font-semibold tracking-wide text-slate-500">오늘의 루틴, 한 타 더 좋아지게</div>
        <div className="text-lg font-semibold">컨디션 코치</div>
      </div>

      <div className="flex items-center gap-2">
        <a
          href="/docs"
          target="_blank"
          rel="noreferrer"
          className="rounded-xl border px-3 py-2 text-sm hover:bg-slate-50"
          title="백엔드 API 문서(스웨거)"
        >
          API 문서
        </a>
        <a
          href="/"
          className="rounded-xl bg-slate-900 px-3 py-2 text-sm text-white hover:opacity-90"
          title="대시보드 새로고침"
        >
          새로고침
        </a>
      </div>
    </header>
  );
}
