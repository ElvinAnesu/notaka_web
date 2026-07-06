"use client";

import { useMemo } from "react";

export function BarChart({ points }: { points: Array<{ label: string; value: number }> }) {
  const max = useMemo(() => Math.max(...points.map((point) => point.value), 1), [points]);

  return (
    <div className="flex items-end gap-3 rounded-2xl border border-slate-200 bg-white p-5">
      {points.map((point) => (
        <div key={point.label} className="flex flex-1 flex-col items-center gap-2">
          <div className="flex h-44 w-full items-end justify-center rounded-xl bg-slate-50 px-2 py-3">
            <div
              className="w-full rounded-t-xl bg-[#0D2131]"
              style={{ height: `${Math.max((point.value / max) * 100, 8)}%` }}
            />
          </div>
          <div className="text-center text-xs text-slate-500">{point.label}</div>
          <div className="text-xs font-semibold text-slate-700">{point.value}</div>
        </div>
      ))}
    </div>
  );
}
