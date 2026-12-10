const candles = [
  [34, 241, 35, 34, 1], [82, 224, 43, 27, 0], [130, 213, 49, 39, 1], [178, 188, 42, 24, 1],
  [226, 171, 52, 31, 0], [274, 185, 64, 42, 0], [322, 205, 61, 32, 1], [370, 170, 52, 39, 1],
  [418, 146, 53, 26, 0], [466, 158, 62, 42, 1], [514, 126, 48, 32, 1], [562, 111, 57, 38, 0], [610, 74, 63, 43, 1],
] as const;

export function MarketChartIllustration({ vi = false }: { vi?: boolean }) {
  return <div className="hero-chart surface-card relative overflow-hidden p-3 sm:p-5">
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_78%_8%,color-mix(in_srgb,var(--av-accent)_12%,transparent),transparent_48%)]" />
    <div className="relative flex flex-wrap items-center justify-between gap-2 border-b border-border px-1 pb-3">
      <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-bg-elevated text-sm font-semibold text-accent">Au</span><div><p className="m-0 text-sm font-semibold">XAU / USD</p><p className="m-0 text-xs text-text-muted">{vi ? 'Cấu trúc giá · M5' : 'Price structure · M5'}</p></div></div>
      <span className="rounded-md border border-border bg-bg-elevated px-2.5 py-1 font-mono text-[10px] text-text-muted">{vi ? 'DỮ LIỆU MINH HỌA' : 'SYNTHETIC STUDY'}</span>
    </div>
    <div className="relative pt-3">
      <svg viewBox="0 0 720 360" role="img" aria-label={vi ? 'Biểu đồ nến minh họa có vùng cung cầu, điểm phá cấu trúc và đường thanh khoản; dữ liệu tổng hợp' : 'Synthetic candlestick illustration with supply and demand zones, structure break and liquidity reference'} className="block h-auto w-full">
        {[44, 100, 156, 212, 268, 324].map((y) => <line key={y} x1="14" y1={y} x2="690" y2={y} stroke="var(--av-chart-grid)" strokeWidth="1" strokeDasharray="3 7" />)}
        {[100, 220, 340, 460, 580, 680].map((x) => <line key={x} x1={x} y1="20" x2={x} y2="330" stroke="var(--av-chart-grid)" strokeWidth="1" strokeDasharray="3 7" />)}
        <rect x="18" y="77" width="640" height="40" rx="5" fill="var(--color-bear)" fillOpacity=".075" stroke="var(--color-bear)" strokeOpacity=".28" />
        <rect x="18" y="259" width="640" height="42" rx="5" fill="var(--color-bull)" fillOpacity=".09" stroke="var(--color-bull)" strokeOpacity=".3" />
        <line x1="24" y1="143" x2="680" y2="143" stroke="var(--av-sky)" strokeOpacity=".55" strokeDasharray="5 7" />
        <path d="M28 272 C116 266 124 237 199 244 S295 204 364 211 S460 155 526 177 S611 115 659 102" fill="none" stroke="var(--av-accent)" strokeOpacity=".7" strokeWidth="2" />
        {candles.map(([x, y, wick, body, up]) => <g key={x}>
          <line x1={x + 13} y1={y - 12} x2={x + 13} y2={y + wick} stroke={up ? 'var(--color-bull)' : 'var(--color-bear)'} strokeWidth="2" />
          <rect x={x} y={y} width="26" height={body} rx="2" fill={up ? 'var(--color-bull)' : 'var(--color-bear)'} fillOpacity=".86" />
        </g>)}
        <path d="m365 213 11-13 11 13" fill="none" stroke="var(--av-sky)" strokeWidth="2" />
        <path d="M377 205h75" stroke="var(--av-sky)" strokeWidth="1.5" strokeDasharray="4 4" />
        <circle cx="622" cy="98" r="6" fill="var(--av-accent)" stroke="var(--av-bg)" strokeWidth="3" />
        <text x="30" y="96" fill="var(--color-bear)" fontSize="11" fontFamily="var(--font-sans)" fontWeight="600">{vi ? 'VÙNG CUNG' : 'SUPPLY AREA'}</text>
        <text x="30" y="280" fill="var(--color-bull)" fontSize="11" fontFamily="var(--font-sans)" fontWeight="600">{vi ? 'VÙNG CẦU' : 'DEMAND AREA'}</text>
        <text x="390" y="198" fill="var(--av-sky)" fontSize="11" fontFamily="var(--font-sans)" fontWeight="600">BOS</text>
        <text x="665" y="101" fill="var(--av-chart-label)" fontSize="10" fontFamily="var(--font-mono)">2,418</text>
        <text x="665" y="146" fill="var(--av-chart-label)" fontSize="10" fontFamily="var(--font-mono)">2,406</text>
        <text x="665" y="278" fill="var(--av-chart-label)" fontSize="10" fontFamily="var(--font-mono)">2,382</text>
        <text x="30" y="344" fill="var(--av-chart-label)" fontSize="10" fontFamily="var(--font-mono)">09:00</text>
        <text x="251" y="344" fill="var(--av-chart-label)" fontSize="10" fontFamily="var(--font-mono)">10:30</text>
        <text x="484" y="344" fill="var(--av-chart-label)" fontSize="10" fontFamily="var(--font-mono)">12:00</text>
      </svg>
      <div className="mt-2 flex items-center justify-between gap-3 px-1 text-xs text-text-muted"><span>{vi ? 'Minh họa tổng hợp — không phải báo giá trực tiếp' : 'Illustrative data — not live market pricing'}</span><span className="font-mono">M5</span></div>
    </div>
  </div>;
}
