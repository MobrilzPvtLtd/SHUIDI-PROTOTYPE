import type { StepReading } from '@/lib/geotech';
// Fixed SVG coordinates make printing independent of hidden container measurements.
export function PrintChart({ dry, wet, rate, title, dryLabel, wetLabel }: { dry: StepReading[]; wet: StepReading[]; rate?: boolean; title: string; dryLabel: string; wetLabel: string }) {
  const all = [...dry, ...wet];
  const x = (s: StepReading) => rate ? s.stepNumber : s.cumulativeTimeSec;
  const y = (s: StepReading) => rate ? s.infiltrationMmh : s.volumeLiters;
  const maxX = Math.max(1, ...all.map(x)), maxY = Math.max(1, ...all.map(y));
  const points = (steps: StepReading[]) => steps.map(s => `${50 + x(s) / maxX * 480},${190 - y(s) / maxY * 140}`).join(' ');
  return <figure className="print-chart"><figcaption className="font-bold">{title}</figcaption><svg viewBox="0 0 560 240" role="img" aria-label={title}>
    {[0, 0.25, 0.5, 0.75, 1].map(f => <g key={f}><line x1="50" x2="530" y1={190-f*140} y2={190-f*140} stroke="#ddd"/><text x="45" y={194-f*140} textAnchor="end" fontSize="9">{(maxY*f).toFixed(rate ? 0 : 1)}</text><text x={50+f*480} y="207" textAnchor="middle" fontSize="9">{(maxX*f).toFixed(0)}</text></g>)}
    <polyline points={points(dry)} fill="none" stroke="#0284C7" strokeWidth="2"/>
    <polyline points={points(wet)} fill="none" stroke="#16A34A" strokeWidth="2"/>
    {[dry,wet].map((rows,i) => rows.map(s => <circle key={`${i}-${s.stepNumber}`} cx={50+x(s)/maxX*480} cy={190-y(s)/maxY*140} r="2.5" fill={i ? '#16A34A' : '#0284C7'}/>))}
    <text x="50" y="225" fontSize="10" fill="#0284C7">{dryLabel}</text><text x="290" y="225" fontSize="10" fill="#16A34A">{wetLabel}</text>
  </svg></figure>;
}
