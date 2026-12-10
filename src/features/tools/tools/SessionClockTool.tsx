import { useEffect, useState } from 'react';
import { dayRange, displayZones, inTypicalFxWeek, isOpen, killzones, sessions, windowsBetween, zonedParts, type KillzoneId, type SessionId } from '../../../shared/trading/sessions.ts';
import { attempt, useCopy } from '../components/copy';
import { ToolShell } from '../components/ToolShell';
import { DataTable, FieldGrid, Notice, Panel, SelectField, SmallButton, Stats } from '../components/ui';

const sessionName: Record<SessionId, string> = { sydney: 'Sydney', tokyo: 'Tokyo', london: 'London', newyork: 'New York' };
const sessionColor: Record<SessionId, string> = { sydney: 'var(--color-ok)', tokyo: 'var(--color-warn)', london: 'var(--av-accent)', newyork: 'var(--color-bull)' };
const killzoneColor: Record<KillzoneId, string> = { asia: 'var(--color-warn)', london: 'var(--av-accent)', newyork: 'var(--color-bull)', 'london-close': 'var(--color-bear)' };
const clock = (minutes: number) => `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}

export default function SessionClockTool() {
  const { lang, t, vi } = useCopy();
  const now = useNow();
  const [zone, setZone] = useState<string>(() => {
    const local = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if ((displayZones as readonly string[]).includes(local)) return local;
    return local === 'Asia/Saigon' || lang === 'vi' ? 'Asia/Ho_Chi_Minh' : 'UTC';
  });
  const [chosen, setChosen] = useState('');
  const [showKillzones, setShowKillzones] = useState(false);
  const date = chosen || zonedParts(now, zone).date;

  const killzoneName: Record<KillzoneId, string> = {
    asia: t('ICT Asian range', 'Biên độ Á (ICT)'), london: t('London killzone', 'Killzone London'),
    newyork: t('New York killzone', 'Killzone New York'), 'london-close': t('London close killzone', 'Killzone đóng cửa London'),
  };
  const zoneName = (id: string) => (id === 'UTC' ? 'UTC' : id.split('/')[1].replace(/_/g, ' '));
  const time = (instant: number, base: string) => {
    const part = zonedParts(instant, zone);
    const dayShift = part.date === base ? '' : part.date < base ? ' (−1)' : ' (+1)';
    return `${clock(part.minutes)}${dayShift}`;
  };

  const outcome = attempt(t, () => {
    const range = dayRange(date, zone);
    const span = range.end - range.start;
    const at = (instant: number) => ((instant - range.start) / span) * 100;
    const rows = sessions.map(session => ({ session, windows: windowsBetween(session, range.start, range.end) }));
    const zones = killzones.map(zoneDefinition => ({ zone: zoneDefinition, windows: windowsBetween(zoneDefinition, range.start, range.end) }));
    const london = rows.find(row => row.session.id === 'london')!.windows, newYork = rows.find(row => row.session.id === 'newyork')!.windows;
    const overlaps = london.flatMap(a => newYork.map(b => ({ from: Math.max(a.from, b.from), to: Math.min(a.to, b.to) }))).filter(w => w.to > w.from);
    const ticks = Array.from({ length: Math.round(span / 3600000) + 1 }, (_, hour) => range.start + hour * 3600000).filter(instant => zonedParts(instant, zone).hour % 3 === 0 && instant < range.end);
    return { range, at, rows, zones, overlaps, ticks };
  });
  const r = outcome.value;
  const today = r ? now >= r.range.start && now < r.range.end : false;
  const open = sessions.filter(session => isOpen(session, now));
  const nowParts = zonedParts(now, zone);

  const row = (key: string, name: string, color: string, windows: { from: number; to: number; open: number; close: number }[], solid: boolean) => <div key={key} className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-2 sm:grid-cols-[11rem_minmax(0,1fr)]">
    <span className="text-xs leading-4 text-text-muted">{name}</span>
    <div className="relative h-7 rounded bg-bg-elevated">
      {r!.ticks.map(tick => <span key={tick} aria-hidden="true" className="absolute inset-y-0 w-px bg-border" style={{ left: `${r!.at(tick)}%` }} />)}
      {windows.map(window => <span key={window.open} data-testid={`bar-${key}`} title={`${time(window.open, date)} – ${time(window.close, date)}`} className="absolute inset-y-1 rounded" style={{ left: `${r!.at(window.from)}%`, width: `${r!.at(window.to) - r!.at(window.from)}%`, background: solid ? color : `color-mix(in srgb, ${color} 28%, transparent)`, border: `1px ${solid ? 'solid' : 'dashed'} ${color}` }} />)}
      {today && <span aria-hidden="true" className="absolute inset-y-0 w-0.5 bg-text" style={{ left: `${r!.at(now)}%` }} />}
    </div>
  </div>;

  return <ToolShell slug="session-clock" assumptions={[
    t('Sessions are local office hours: Sydney 07:00–16:00, Tokyo 09:00–18:00, London 08:00–16:30, New York 08:00–17:00, Monday to Friday.', 'Phiên là giờ làm việc địa phương: Sydney 07:00–16:00, Tokyo 09:00–18:00, London 08:00–16:30, New York 08:00–17:00, thứ Hai đến thứ Sáu.'),
    t('Each centre follows its own time zone and daylight-saving dates from your device’s time zone database.', 'Mỗi trung tâm dùng múi giờ và ngày đổi giờ riêng, lấy từ cơ sở dữ liệu múi giờ của thiết bị.'),
    t('There is no holiday calendar, and these are not your broker’s trading hours or an indication that a market is liquid.', 'Không có lịch nghỉ lễ, và đây không phải giờ giao dịch của broker hay dấu hiệu thị trường đang thanh khoản.'),
    t('Killzones are an ICT framework convention on the New York clock. Educators disagree about their edges.', 'Killzone là quy ước của khung ICT theo giờ New York. Các nguồn dạy khác nhau về mốc bắt đầu và kết thúc.'),
  ]}>
    <div className="grid gap-4" data-testid="results">
      <Panel>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end">
          <div>
            <p className="m-0 text-xs text-text-muted">{t('Now in', 'Hiện tại ở')} {zoneName(zone)} · {nowParts.date}</p>
            <p className="m-0 font-mono text-4xl font-semibold text-accent" data-testid="now">{clock(nowParts.minutes)}</p>
            <p className="m-0 mt-1 text-sm text-text">{open.length ? t(`Office hours: ${open.map(s => sessionName[s.id]).join(', ')}`, `Đang trong giờ làm việc: ${open.map(s => sessionName[s.id]).join(', ')}`) : t('No session is in office hours.', 'Không phiên nào đang trong giờ làm việc.')}</p>
          </div>
          <FieldGrid columns={3}>
            <SelectField name="zone" label={t('Show times in', 'Hiển thị theo giờ')} value={zone} onChange={setZone} options={displayZones.map(value => ({ value, label: zoneName(value) }))} />
            <div className="min-w-0"><label htmlFor="session-date" className="mb-1 block text-xs font-medium text-text-muted">{t('Date', 'Ngày')}</label><input id="session-date" type="date" value={date} onChange={event => setChosen(event.target.value)} className="min-h-11 w-full min-w-0 rounded-lg border border-border bg-bg-elevated px-2 py-2 font-mono text-sm text-text" /></div>
            <div className="flex items-end"><SmallButton onClick={() => setChosen('')}>{t('Today', 'Hôm nay')}</SmallButton></div>
          </FieldGrid>
        </div>
      </Panel>

      {outcome.error !== undefined || !r ? <Notice tone="error">{outcome.error}</Notice> : <>
        <Panel title={t(`Timeline for ${date}, ${zoneName(zone)} time`, `Dòng thời gian ngày ${date}, giờ ${zoneName(zone)}`)}>
          <div className="grid gap-2">
            <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-2 sm:grid-cols-[11rem_minmax(0,1fr)]" aria-hidden="true">
              <span />
              <div className="relative h-4 font-mono text-[10px] text-text-muted">{r.ticks.map((tick, index) => <span key={tick} className={`absolute ${index === 0 ? '' : '-translate-x-1/2'} ${index % 2 ? 'hidden sm:inline' : ''}`} style={{ left: `${r.at(tick)}%` }}>{String(zonedParts(tick, zone).hour).padStart(2, '0')}</span>)}</div>
            </div>
            {r.rows.map(({ session, windows }) => row(session.id, sessionName[session.id], sessionColor[session.id], windows, true))}
            {showKillzones && r.zones.map(({ zone: killzone, windows }) => row(`kz-${killzone.id}`, killzoneName[killzone.id], killzoneColor[killzone.id], windows, false))}
          </div>
          <label className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm text-text"><input type="checkbox" checked={showKillzones} onChange={event => setShowKillzones(event.target.checked)} className="h-4 w-4 accent-accent" />{t('Show ICT killzones (dashed, a framework convention)', 'Hiện killzone ICT (nét đứt, quy ước của khung ICT)')}</label>
          {r.rows.every(entry => entry.windows.length === 0) && <Notice tone="info">{t('Weekend: no session windows on this date.', 'Cuối tuần: không có phiên nào trong ngày này.')}</Notice>}
        </Panel>
        <Panel title={t('Session times', 'Giờ các phiên')}>
          <div data-testid="session-table">
            <DataTable caption={t('Session times on the selected date', 'Giờ phiên trong ngày đã chọn')} headers={[t('Session (local hours)', 'Phiên (giờ địa phương)'), t(`In ${zoneName(zone)}`, `Theo giờ ${zoneName(zone)}`)]}
              rows={r.rows.map(({ session, windows }) => [
                <span key="name">{sessionName[session.id]}<span className="block text-[11px] text-text-muted">{clock(session.open)}–{clock(session.close)}</span></span>,
                windows.length ? windows.map(w => <span key={w.open} className="block">{time(w.open, date)}–{time(w.close, date)}</span>) : t('closed', 'nghỉ'),
              ])} />
          </div>
          <p className="mb-0 mt-2 text-[11px] text-text-muted">{t('(−1) and (+1) mark a time on the previous or next day.', '(−1) và (+1) là giờ thuộc ngày trước hoặc ngày sau.')}</p>
          <Stats items={[{ label: t('London and New York overlap', 'London và New York trùng giờ'), value: r.overlaps.length ? r.overlaps.map(w => `${time(w.from, date)}–${time(w.to, date)}`).join(', ') : t('none', 'không có') }]} />
        </Panel>
        <Panel title={t('Broker availability is a separate question', 'Broker có giao dịch được hay không là chuyện khác')}>
          <p className="m-0 text-sm leading-6 text-text-muted">{vi
            ? <>Nhiều broker bán lẻ mở FX từ khoảng 17:00 Chủ nhật đến 17:00 thứ Sáu giờ New York; vàng thường nghỉ thêm một lúc mỗi ngày. Theo mốc thông dụng đó, thị trường hiện <strong className="text-text">{inTypicalFxWeek(now) ? 'đang trong tuần giao dịch' : 'đang nghỉ cuối tuần'}</strong>. Hãy xem lịch của từng sản phẩm trên broker của bạn, kể cả ngày lễ.</>
            : <>Many retail brokers quote FX from about 17:00 Sunday to 17:00 Friday New York time, and gold usually has a daily break as well. By that common reference the market is currently <strong className="text-text">{inTypicalFxWeek(now) ? 'inside the trading week' : 'in the weekend close'}</strong>. Check your broker’s schedule for each symbol, including holidays.</>}</p>
        </Panel>
      </>}
    </div>
  </ToolShell>;
}
