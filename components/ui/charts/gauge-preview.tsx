"use client";

export function GaugePreview({
  title,
  points
}: {
  title: string;
  points: Array<{ label: string; value: number }>;
}) {
  const total = points.reduce((sum, point) => sum + point.value, 0);
  const segments = points.slice(0, 2).map((point) => ({
    ...point,
    percent: total > 0 ? (point.value / total) * 100 : 0
  }));
  const leftColor = "#0D2131";
  const rightColor = "#D1F43b";
  const palette = [leftColor, rightColor, "#94a3b8", "#cbd5e1"];
  const firstPercent = segments[0]?.percent ?? 0;
  const secondPercent = segments[1]?.percent ?? 0;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="mb-4 text-sm font-semibold text-slate-700">{title}</div>
      <div className="flex flex-col gap-4">
        <div className="mx-auto w-full max-w-xs">
          <svg viewBox="0 0 200 110" className="h-auto w-full" role="img" aria-label={`${title} gauge`}>
            <path
              d="M20 94 A80 80 0 0 1 180 94"
              pathLength={100}
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="18"
              strokeLinecap="round"
            />
            <path
              d="M20 94 A80 80 0 0 1 180 94"
              pathLength={100}
              fill="none"
              stroke={leftColor}
              strokeWidth="18"
              strokeLinecap="round"
              strokeDasharray={`${firstPercent} ${100 - firstPercent}`}
            />
            <path
              d="M20 94 A80 80 0 0 1 180 94"
              pathLength={100}
              fill="none"
              stroke={rightColor}
              strokeWidth="18"
              strokeLinecap="round"
              strokeDasharray={`${secondPercent} ${100 - secondPercent}`}
              strokeDashoffset={`-${firstPercent}`}
            />
          </svg>
        </div>

        <div className="grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
          {points.map((point, index) => {
            return (
              <div key={point.label} className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: palette[index % palette.length] }} />
                <span className="flex-1">
                  {point.label}: {point.value}
                </span>
              </div>
            );
          })}
        </div>

        <div className="text-center">
          <div className="text-2xl font-semibold text-slate-900">{points.map((point) => point.value).join(" / ")}</div>
          <div className="mt-1 text-sm text-slate-500">Combined gender split</div>
        </div>
      </div>
    </div>
  );
}
