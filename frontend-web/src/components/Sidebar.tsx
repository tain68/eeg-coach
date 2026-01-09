import React from "react";
import { NavLink } from "react-router-dom";

const nav = [
  { to: "/", label: "홈" },
  { to: "/today", label: "오늘/내일" },
  { to: "/live", label: "라이브 세션" },
  { to: "/sessions", label: "세션" },
  { to: "/report", label: "브레인 리포트" },
  { to: "/trends", label: "트렌드" },
  { to: "/settings", label: "설정/데이터" },
];

export default function Sidebar() {
  return (
    <aside className="w-56 rounded-2xl bg-white p-3 shadow-sm">
      <div className="mb-3">
        <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          내일을 보다 · 코치
        </div>
        <div className="text-base font-semibold">컨디션 코칭 대시보드</div>
      </div>

      <nav className="grid gap-1">
        {nav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              [
                "rounded-xl px-3 py-2 text-sm",
                isActive ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-50",
              ].join(" ")
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-4 rounded-xl border p-3">
        <div className="text-sm font-semibold">빠른 안내</div>
        <div className="mt-1 text-xs leading-relaxed text-slate-600">
          측정 장치가 없으면 <span className="font-semibold">오늘/내일</span>에서 수면·기분·일정을 입력해도
          코칭이 가능합니다.
        </div>
      </div>
    </aside>
  );
}
