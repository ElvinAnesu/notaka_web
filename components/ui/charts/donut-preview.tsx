"use client";

export function DonutPreview({ points }: { points: Array<{ label: string; value: number }> }) {
  const total = points.reduce((sum, point) => sum + point.value, 0);
  let current = 0;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="mb-4 text-sm font-semibold text-slate-700">Distribution</div>
      <div className="flex items-center gap-6">
        <div
          className="h-36 w-36 rounded-full"
          style={{
            background: `conic-gradient(${points
              .map((point, index) => {
                const start = (current / total) * 100;
                current += point.value;
                const end = (current / total) * 100;
                const palette = ["#0D2131", "#D1F43b", "#94a3b8", "#cbd5e1"];
                return `${palette[index % palette.length]} ${start}% ${end}%`;
              })
              .join(", ")})`
          }}
        />
        <div className="space-y-2 text-sm text-slate-600">
          {points.map((point, index) => {
            const palette = ["#0D2131", "#D1F43b", "#94a3b8", "#cbd5e1"];
            return (
              <div key={point.label} className="flex items-center gap-3">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: palette[index % palette.length] }} />
                <span>
                  {point.label}: {point.value}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
