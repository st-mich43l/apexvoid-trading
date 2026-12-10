import { useState, type FC } from 'react';
import { dayRange, killzones, sessions, windowsBetween } from '../../../shared/trading/sessions.ts';

type Season = 'winter' | 'summer';
type Focus = 'all' | 'asia' | 'london' | 'ny';

interface Bar {
  id: Exclude<Focus, 'all'> | 'asiaRange' | 'lclose';
  focus: Exclude<Focus, 'all'>;
  label: string;
  start: number; // UTC hour, decimal
  end: number;
  kind: 'session' | 'killzone' | 'kbRange';
  color: string;
}

// All values are UTC, computed by the same engine as /tools/session-clock from each centre's local clock.
// "winter" = US on EST and UK on GMT; "summer" = US on EDT and UK on BST. Representative dates stand for each season.
// Killzones follow the commonly quoted ICT New York-clock windows; sources differ by about an hour at the edges.
const hhmm = (hours: number) => `${String(Math.floor(hours) % 24).padStart(2, '0')}:${String(Math.round((hours % 1) * 60)).padStart(2, '0')}`;

function utcHours(definition: { zone: string; open: number; close: number; weekdays?: readonly number[] }, date: string) {
  const day = dayRange(date, 'UTC');
  const [window] = windowsBetween(definition, day.start, day.end);
  return { start: (window.open - day.start) / 3600000, end: (window.close - day.start) / 3600000 };
}

function barsFor(date: string): Bar[] {
  const session = (id: Bar['id'], sessionId: 'tokyo' | 'london' | 'newyork', focus: Bar['focus'], name: string, color: string): Bar => {
    const { start, end } = utcHours(sessions.find(s => s.id === sessionId)!, date);
    return { id, focus, label: `${name} ${hhmm(start)}–${hhmm(end)}`, start, end, kind: 'session', color };
  };
  const killzone = (id: Bar['id'], zoneId: (typeof killzones)[number]['id'], focus: Bar['focus'], name: string, color: string): Bar => {
    const { start, end } = utcHours(killzones.find(k => k.id === zoneId)!, date);
    return { id, focus, label: `${name} ${hhmm(start)}–${hhmm(end)}`, start, end, kind: 'killzone', color };
  };
  return [
    session('asia', 'tokyo', 'asia', 'Tokyo hours', 'var(--color-warn)'),
    session('london', 'london', 'london', 'London hours', 'var(--color-accent)'),
    session('ny', 'newyork', 'ny', 'New York hours', 'var(--color-bull)'),
    killzone('asiaRange', 'asia', 'asia', 'ICT Asian range', 'var(--color-warn)'),
    killzone('london', 'london', 'london', 'London killzone', 'var(--color-accent)'),
    killzone('ny', 'newyork', 'ny', 'New York killzone', 'var(--color-bull)'),
    killzone('lclose', 'london-close', 'london', 'London close killzone', 'var(--color-accent)'),
    { id: 'asiaRange', focus: 'asia', label: 'KB Asia range 00:00–07:00', start: 0, end: 7, kind: 'kbRange', color: 'var(--color-warn)' },
  ];
}

const DATA: Record<Season, Bar[]> = { winter: barsFor('2026-01-15'), summer: barsFor('2026-07-15') };

const pct = (h: number) => `${(h / 24) * 100}%`;

export const KillzoneClock: FC = () => {
  const [focus, setFocus] = useState<Focus>('all');
  const [season, setSeason] = useState<Season>('winter');
  const bars = DATA[season];

  const btn = (active: boolean) =>
    `px-3 py-1 text-xs font-mono rounded border ${
      active ? 'bg-text text-bg-base border-text' : 'bg-bg-elevated text-text-muted border-border hover:border-text-muted'
    }`;

  return (
    <div className="w-full bg-bg-surface border border-border rounded-lg p-6 my-6">
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6">
        <div>
          <h3 className="text-lg font-bold text-text m-0">The Daily Clock (UTC)</h3>
          <p className="text-sm text-text-muted mt-1">
            ICT killzones are defined on the New York clock, so their UTC position moves by one hour with US daylight saving.
          </p>
        </div>
        <div className="flex flex-col gap-2 items-start sm:items-end">
          <div className="flex gap-2" role="group" aria-label="Season">
            <button type="button" aria-pressed={season === 'winter'} onClick={() => setSeason('winter')} className={btn(season === 'winter')}>
              US EST · UK GMT
            </button>
            <button type="button" aria-pressed={season === 'summer'} onClick={() => setSeason('summer')} className={btn(season === 'summer')}>
              US EDT · UK BST
            </button>
          </div>
          <div className="flex gap-2" role="group" aria-label="Session focus">
            {(['all', 'asia', 'london', 'ny'] as Focus[]).map((f) => (
              <button key={f} type="button" aria-pressed={focus === f} onClick={() => setFocus(f)} className={btn(focus === f)}>
                {f === 'all' ? 'ALL' : f === 'ny' ? 'NY' : f.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="relative w-full rounded border border-border bg-bg-elevated px-4 pt-8 pb-4 overflow-hidden" aria-hidden="true">
        <div className="absolute top-0 left-4 right-4 h-6 text-[10px] text-text-muted font-mono border-b border-border">
          {[0, 3, 6, 9, 12, 15, 18, 21, 24].map((h) => (
            <span key={h} className="absolute -translate-x-1/2 top-1" style={{ left: pct(h) }}>
              {String(h % 24).padStart(2, '0')}
            </span>
          ))}
        </div>
        <div className="relative w-full" style={{ height: `${bars.length * 28}px` }}>
          {[3, 6, 9, 12, 15, 18, 21].map((h) => (
            <div key={h} className="absolute top-0 bottom-0 w-px bg-border/50" style={{ left: pct(h) }} />
          ))}
          {bars.map((b, i) => {
            const on = focus === 'all' || focus === b.focus;
            const solid = b.kind === 'killzone';
            return (
              <div
                key={`${b.id}-${b.kind}`}
                className={`absolute h-6 rounded text-[10px] font-mono leading-6 px-1 whitespace-nowrap overflow-hidden transition-opacity ${on ? 'opacity-100' : 'opacity-15'}`}
                style={{
                  top: `${i * 28}px`,
                  left: pct(b.start),
                  width: `${((b.end - b.start) / 24) * 100}%`,
                  backgroundColor: solid ? b.color : `color-mix(in srgb, ${b.color} 20%, transparent)`,
                  border: `1px ${b.kind === 'kbRange' ? 'dashed' : 'solid'} ${b.color}`,
                  color: solid ? '#0b0b0b' : b.color,
                }}
                title={b.label}
              >
                {b.label}
              </div>
            );
          })}
        </div>
      </div>

      {/* Static, no-JS-friendly reading of the same data */}
      <table className="w-full mt-4 text-xs font-mono text-text-muted">
        <caption className="text-left text-text mb-1">
          {season === 'winter' ? 'US on EST (UTC−5), UK on GMT (UTC+0)' : 'US on EDT (UTC−4), UK on BST (UTC+1)'}
        </caption>
        <tbody>
          {bars.map((b) => (
            <tr key={`${b.id}-${b.kind}-row`} className="border-t border-border/50">
              <td className="py-1 pr-2">{b.label}</td>
              <td className="py-1 text-right">{b.kind === 'session' ? 'session' : b.kind === 'kbRange' ? 'KB convention' : 'ICT killzone'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-xs text-text-muted mt-3 mb-0">
        The US and UK change clocks on different dates, so for about three weeks in spring and one week in autumn London and New York are 4 hours apart instead of 5. Killzone edges differ by roughly an hour between ICT sources.
      </p>
    </div>
  );
};
