/** Simulated equity paths. Labels live in HTML so nothing is clipped on a narrow screen. */
export function PathsChart({ samples, label, top, bottom, start }: { samples: number[][]; label: string; top: string; bottom: string; start: number }) {
  const all = samples.flat();
  const low = Math.min(...all, start), high = Math.max(...all, start), span = high - low || 1;
  const steps = Math.max(1, (samples[0]?.length ?? 2) - 1);
  const y = (value: number) => 96 - ((value - low) / span) * 92;
  return <figure className="m-0">
    <div className="mb-1 font-mono text-[11px] text-text-muted">{top}</div>
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label={label} className="h-48 w-full rounded-lg bg-bg-elevated sm:h-56">
      <line x1="0" x2="100" y1={y(start)} y2={y(start)} stroke="var(--av-muted)" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
      {samples.map((path, index) => <polyline key={index} fill="none" stroke={path[path.length - 1] >= start ? 'var(--color-bull)' : 'var(--color-bear)'} strokeWidth="1.3" strokeOpacity=".75" strokeDasharray={path[path.length - 1] >= start ? undefined : '5 3'} vectorEffect="non-scaling-stroke"
        points={path.map((value, step) => `${(step / steps) * 100},${y(value)}`).join(' ')} />)}
    </svg>
    <div className="mt-1 font-mono text-[11px] text-text-muted">{bottom}</div>
  </figure>;
}
