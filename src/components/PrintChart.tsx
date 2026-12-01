import type { StepReading } from "@/lib/geotech";

// Fixed SVG coordinates make printing independent of hidden container measurements.
export function PrintChart({
  dry,
  wet,
  rate,
  title,
  dryLabel,
  wetLabel,
  xLabel,
  yLabel,
  maxYOverride,
  stepCount,
}: {
  dry: StepReading[];
  wet: StepReading[];
  rate?: boolean;
  title: string;
  dryLabel: string;
  wetLabel: string;
  xLabel: string;
  yLabel: string;
  maxYOverride?: number;
  stepCount?: number;
}) {
  const all = [...dry, ...wet];
  const x = (s: StepReading) => (rate ? s.stepNumber : s.cumulativeTimeSec);
  const y = (s: StepReading) => (rate ? s.infiltrationMmh : s.volumeLiters);

  const minX = rate ? 1 : 0;
  const rawMaxX = Math.max(
    rate ? stepCount ?? 1 : 1,
    ...all.map(x)
  );
  const maxX = Math.max(minX + 1, rawMaxX);
  const maxY = Math.max(1, maxYOverride ?? 0, ...all.map(y));

  const plotLeft = 68;
  const plotRight = 535;
  const plotTop = 18;
  const plotBottom = 185;
  const plotWidth = plotRight - plotLeft;
  const plotHeight = plotBottom - plotTop;

  const toSvgX = (val: number) =>
    plotLeft + ((val - minX) / (maxX - minX)) * plotWidth;
  const toSvgY = (val: number) =>
    plotBottom - (val / maxY) * plotHeight;

  const points = (steps: StepReading[]) =>
    steps.map((s) => `${toSvgX(x(s)).toFixed(1)},${toSvgY(y(s)).toFixed(1)}`).join(" ");

  const yFractions = rate ? [0, 0.25, 0.5, 0.75, 1] : [0, 0.2, 0.4, 0.6, 0.8, 1];
  const xTicks = rate
    ? (() => {
        const total = Math.max(2, Math.round(maxX));
        if (total <= 12) {
          return Array.from({ length: total }, (_, i) => i + 1);
        }
        const stride = Math.ceil(total / 10);
        const list: number[] = [];
        for (let s = 1; s <= total; s += stride) list.push(s);
        if (list[list.length - 1] !== total) list.push(total);
        return list;
      })()
    : [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(maxX * f));

  return (
    <figure className="print-chart">
      <figcaption className="font-bold mb-1">{title}</figcaption>
      <svg viewBox="0 0 560 258" role="img" aria-label={title}>
        {/* Y-axis grid and ticks */}
        {yFractions.map((f) => {
          const val = maxY * f;
          const cy = toSvgY(val);
          return (
            <g key={`y-${f}`}>
              <line
                x1={plotLeft}
                x2={plotRight}
                y1={cy}
                y2={cy}
                stroke="#E2E8F0"
              />
              <text
                x={plotLeft - 6}
                y={cy + 3}
                textAnchor="end"
                fontSize="9"
                fill="#334155"
              >
                {val.toFixed(rate ? 0 : 1)}
              </text>
            </g>
          );
        })}

        {/* X-axis ticks */}
        {xTicks.map((tx) => {
          const cx = toSvgX(tx);
          return (
            <g key={`x-${tx}`}>
              <line
                x1={cx}
                x2={cx}
                y1={plotTop}
                y2={plotBottom}
                stroke="#F1F5F9"
              />
              <text
                x={cx}
                y={plotBottom + 14}
                textAnchor="middle"
                fontSize="9"
                fill="#334155"
              >
                {tx}
              </text>
            </g>
          );
        })}

        {/* Axes lines */}
        <line x1={plotLeft} x2={plotLeft} y1={plotTop} y2={plotBottom} stroke="#94A3B8" />
        <line x1={plotLeft} x2={plotRight} y1={plotBottom} y2={plotBottom} stroke="#94A3B8" />

        {/* Data series */}
        <polyline points={points(dry)} fill="none" stroke="#0284C7" strokeWidth="2" />
        <polyline points={points(wet)} fill="none" stroke="#16A34A" strokeWidth="2" />
        {[dry, wet].map((rows, i) =>
          rows.map((s) => (
            <circle
              key={`${i}-${s.stepNumber}`}
              cx={toSvgX(x(s))}
              cy={toSvgY(y(s))}
              r="2.5"
              fill={i ? "#16A34A" : "#0284C7"}
            />
          ))
        )}

        {/* Y-Axis Legend */}
        <text
          x={14}
          y={(plotTop + plotBottom) / 2}
          textAnchor="middle"
          fontSize="10"
          fontWeight="600"
          fill="#0F172A"
          transform={`rotate(-90 14 ${(plotTop + plotBottom) / 2})`}
        >
          {yLabel}
        </text>

        {/* X-Axis Legend */}
        <text
          x={(plotLeft + plotRight) / 2}
          y={plotBottom + 30}
          textAnchor="middle"
          fontSize="10"
          fontWeight="600"
          fill="#0F172A"
        >
          {xLabel}
        </text>

        {/* Series Legend */}
        <g transform={`translate(${plotLeft}, 244)`}>
          <line x1="0" x2="18" y1="-3" y2="-3" stroke="#0284C7" strokeWidth="2.5" />
          <circle cx="9" cy="-3" r="2.5" fill="#0284C7" />
          <text x="24" y="0" fontSize="10" fontWeight="600" fill="#0284C7">
            {dryLabel}
          </text>

          <line x1="170" x2="188" y1="-3" y2="-3" stroke="#16A34A" strokeWidth="2.5" />
          <circle cx="179" cy="-3" r="2.5" fill="#16A34A" />
          <text x="194" y="0" fontSize="10" fontWeight="600" fill="#16A34A">
            {wetLabel}
          </text>
        </g>
      </svg>
    </figure>
  );
}
