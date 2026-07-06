export function LineChart({
  categories,
  series
}: {
  categories: string[];
  series: Array<{
    label: string;
    values: number[];
    color: string;
  }>;
}) {
  const chartWidth = 1000;
  const chartHeight = 240;
  const padding = { top: 18, right: 18, bottom: 38, left: 26 };
  const innerWidth = chartWidth - padding.left - padding.right;
  const innerHeight = chartHeight - padding.top - padding.bottom;
  const maxValue = Math.max(...series.flatMap((item) => item.values), 1);
  const xStep = categories.length > 1 ? innerWidth / (categories.length - 1) : innerWidth;

  const pointsForSeries = series.map((item) =>
    item.values.map((value, index) => {
      const x = padding.left + index * xStep;
      const y = padding.top + innerHeight - (value / maxValue) * innerHeight;
      return { x, y };
    })
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="rounded-2xl bg-slate-50 p-4">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="block h-72 w-full"
          preserveAspectRatio="none"
          role="img"
          aria-label="Age distribution by gender"
        >
          {[0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = padding.top + innerHeight - innerHeight * ratio;
            return (
              <line
                key={ratio}
                x1={padding.left}
                y1={y}
                x2={chartWidth - padding.right}
                y2={y}
                stroke="#e2e8f0"
                strokeWidth="1"
              />
            );
          })}

          {series.map((item, seriesIndex) => {
            const pointString = pointsForSeries[seriesIndex].map((point) => `${point.x},${point.y}`).join(" ");
            return (
              <g key={item.label}>
                <polyline
                  points={pointString}
                  fill="none"
                  stroke={item.color}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {pointsForSeries[seriesIndex].map((point, index) => (
                  <circle key={`${item.label}-${categories[index]}`} cx={point.x} cy={point.y} r="4.5" fill={item.color} />
                ))}
              </g>
            );
          })}

          {categories.map((label, index) => (
            <text
              key={label}
              x={padding.left + index * xStep}
              y={chartHeight - 10}
              textAnchor="middle"
              className="fill-slate-500 text-[10px] font-medium"
            >
              {label}
            </text>
          ))}
        </svg>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {series.map((item) => (
          <div key={item.label} className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-600">
            <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
            <span className="flex-1">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
