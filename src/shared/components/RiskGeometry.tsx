import { useLanguage } from '../hooks/useLanguage';

export interface RiskLevel {
  kind: 'entry' | 'stop' | 'target';
  price: number;
  /** Short note shown beside the price, for example the lot size of a leg. */
  note?: { en: string; vi: string };
}

const KINDS = {
  entry: { en: 'Entry', vi: 'Vào lệnh', color: 'var(--color-accent)', dash: undefined },
  stop: { en: 'Stop', vi: 'Dừng lỗ', color: 'var(--color-bear)', dash: '8 4' },
  target: { en: 'Target', vi: 'Mục tiêu', color: 'var(--color-ok)', dash: '2 4' },
} as const;

/**
 * Price ladder drawn to scale from the prices given. Line style and label identify each level,
 * so the diagram does not depend on color. Prices are synthetic examples.
 */
export function RiskGeometry({ title, levels, digits = 2 }: { title: { en: string; vi: string }; levels: RiskLevel[]; digits?: number }) {
  const { lang } = useLanguage();
  const prices = levels.map(level => level.price);
  const high = Math.max(...prices), low = Math.min(...prices);
  const width = 340, height = 260, pad = 24;
  const y = (price: number) => pad + ((high - price) / (high - low || 1)) * (height - 2 * pad);
  const caption = lang === 'vi' ? 'Sơ đồ minh họa theo tỷ lệ giá, không phải dữ liệu thị trường.' : 'Schematic drawn to price scale. Synthetic prices, not market data.';

  return (
    <figure className="my-6 rounded-lg border border-border bg-bg-surface p-4">
      <figcaption className="mb-2 text-sm font-semibold text-text">{title[lang]}</figcaption>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${title[lang]}: ${levels.map(level => `${KINDS[level.kind][lang]} ${level.price.toFixed(digits)}`).join(', ')}`} className="mx-auto block w-full max-w-md!">
        {levels.map(level => {
          const kind = KINDS[level.kind];
          const yy = y(level.price);
          return (
            <g key={`${level.kind}-${level.price}`}>
              <line x1="0" x2={width} y1={yy} y2={yy} stroke={kind.color} strokeWidth="2" strokeDasharray={kind.dash} />
              <text x="4" y={yy - 5} fontSize="12" fontFamily="monospace" fill="var(--color-text)">{kind[lang]} {level.price.toFixed(digits)}</text>
              {level.note && <text x={width - 4} y={yy - 5} textAnchor="end" fontSize="12" fontFamily="monospace" fill="var(--color-text-muted)">{level.note[lang]}</text>}
            </g>
          );
        })}
      </svg>
      <p className="m-0 mt-2 text-xs text-text-muted">{caption}</p>
    </figure>
  );
}
