export type ChartStudy = 'structure' | 'gap' | 'zones' | 'liquidity' | 'risk' | 'gold';

const candles = [
  { x: 14, y: 61, h: 28, body: 13, up: true }, { x: 35, y: 48, h: 33, body: 17, up: false },
  { x: 56, y: 54, h: 35, body: 18, up: true }, { x: 77, y: 34, h: 37, body: 18, up: true },
  { x: 98, y: 25, h: 36, body: 15, up: false }, { x: 119, y: 28, h: 38, body: 20, up: true },
  { x: 140, y: 15, h: 36, body: 16, up: true }, { x: 161, y: 9, h: 34, body: 13, up: false },
];

export function MiniChart({ study, className = '' }: { study: ChartStudy; className?: string }) {
  return <svg viewBox="0 0 180 104" aria-hidden="true" className={className}>
    {[25, 50, 75].map((y) => <line key={y} x1="3" y1={y} x2="177" y2={y} stroke="var(--av-chart-grid)" strokeDasharray="3 5" />)}
    {study === 'zones' && <><rect x="4" y="22" width="172" height="20" fill="var(--color-bear)" fillOpacity=".13" rx="4"/><rect x="4" y="68" width="172" height="18" fill="var(--color-bull)" fillOpacity=".14" rx="4"/></>}
    {study === 'gap' && <rect x="91" y="45" width="45" height="20" fill="var(--av-accent)" fillOpacity=".18" stroke="var(--av-accent)" strokeDasharray="3 3" rx="3"/>}
    {study === 'liquidity' && <><line x1="5" y1="23" x2="175" y2="23" stroke="var(--av-sky)" strokeDasharray="5 4"/><line x1="5" y1="81" x2="175" y2="81" stroke="var(--av-sky)" strokeDasharray="5 4"/><path d="M118 28 132 15 139 27" fill="none" stroke="var(--color-bear)" strokeWidth="2"/></>}
    {study === 'risk' && <><rect x="23" y="22" width="135" height="24" fill="var(--color-bull)" fillOpacity=".13" rx="3"/><rect x="23" y="46" width="135" height="38" fill="var(--color-bear)" fillOpacity=".13" rx="3"/><line x1="20" y1="45" x2="165" y2="45" stroke="var(--av-chart-label)" strokeDasharray="4 4"/></>}
    {study === 'gold' && <><path d="M10 31 C35 20 45 39 68 34 S103 19 125 33 S151 36 172 17" fill="none" stroke="var(--color-bull)" strokeWidth="2.2"/><path d="M10 70 C34 62 47 77 68 66 S102 53 125 63 S151 57 172 47" fill="none" stroke="var(--av-accent)" strokeWidth="2.2"/><path d="M10 31 C35 20 45 39 68 34 S103 19 125 33 S151 36 172 17 L172 47 C151 57 148 63 125 63 S89 55 68 66 S34 62 10 70Z" fill="var(--av-accent)" fillOpacity=".06"/></>}
    {study !== 'gold' && candles.map((c) => <g key={c.x} stroke={c.up ? 'var(--color-bull)' : 'var(--color-bear)'}><line x1={c.x + 6} y1={c.y - 5} x2={c.x + 6} y2={c.y + c.h} strokeWidth="1.5"/><rect x={c.x} y={c.y} width="12" height={c.body} rx="1.5" fill={c.up ? 'var(--color-bull)' : 'var(--color-bear)'} fillOpacity=".78" stroke="none"/></g>)}
    {study === 'structure' && <><circle cx="20" cy="89" r="4" fill="var(--av-accent)"/><circle cx="77" cy="34" r="4" fill="var(--av-accent)"/><circle cx="140" cy="15" r="4" fill="var(--av-accent)"/><path d="M20 89 77 34 140 15" fill="none" stroke="var(--av-accent)" strokeWidth="1.5" strokeDasharray="4 4"/></>}
  </svg>;
}
