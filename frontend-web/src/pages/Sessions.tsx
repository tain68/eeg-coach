import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Card from "../components/Card";
import { api } from "../api/client";
import { useI18n } from "../i18n";

type Row = {
  id: string;
  source?: string;
  sport_type?: string | null;
  start_ts?: number;
  end_ts?: number | null;
};

export default function Sessions() {
  const { t } = useI18n();
  const [rows, setRows] = useState<Row[]>([]);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    api.listSessions()
      .then(setRows)
      .catch((e) => setErr(String(e?.message || e)));
  }, []);

  return (
    <div className="grid gap-6">
      <Card title={t("nav.sessions")} subtitle="기록된 세션 목록(기기 연결 + 기기 없이).">
        {err ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            아직 /sessions API가 준비되지 않았어요: {err}
          </div>
        ) : null}

        <div className="mt-4 overflow-hidden rounded-2xl border bg-white">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-600">
              <tr>
                <th className="px-4 py-3">세션</th>
                <th className="px-4 py-3">데이터</th>
                <th className="px-4 py-3">종목</th>
                <th className="px-4 py-3">시작 시간</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {(rows.length ? rows : demoRows).map((r) => (
                <tr key={r.id} className="border-t">
                  <td className="px-4 py-3 font-medium">{r.id.slice(0, 8)}…</td>
                  <td className="px-4 py-3">{r.source ?? "—"}</td>
                  <td className="px-4 py-3">{r.sport_type ?? "—"}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {r.start_ts ? new Date(r.start_ts).toLocaleString() : "—"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to={`/sessions/${r.id}`}
                      className="rounded-xl border px-3 py-2 text-xs hover:bg-slate-50"
                    >
                      자세히
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

const demoRows: Row[] = [
  { id: "demo-001", source: "no_device", sport_type: "work", start_ts: Date.now() - 3600_000 },
  { id: "demo-002", source: "eeg", sport_type: "golf", start_ts: Date.now() - 7200_000 },
];