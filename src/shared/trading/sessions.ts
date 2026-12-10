/**
 * Indicative market sessions computed from local office hours in IANA time zones, so each centre follows its own
 * daylight-saving rules. This is not broker trading availability and it ignores public holidays.
 */
export type SessionId = 'sydney' | 'tokyo' | 'london' | 'newyork';

export interface SessionDefinition {
  id: SessionId;
  zone: string;
  /** Minutes after local midnight. A close at or before the open means the window crosses midnight. */
  open: number;
  close: number;
}

export const sessions: readonly SessionDefinition[] = [
  { id: 'sydney', zone: 'Australia/Sydney', open: 7 * 60, close: 16 * 60 },
  { id: 'tokyo', zone: 'Asia/Tokyo', open: 9 * 60, close: 18 * 60 },
  { id: 'london', zone: 'Europe/London', open: 8 * 60, close: 16 * 60 + 30 },
  { id: 'newyork', zone: 'America/New_York', open: 8 * 60, close: 17 * 60 },
];

export type KillzoneId = 'asia' | 'london' | 'newyork' | 'london-close';

/** ICT killzones as commonly quoted on the New York clock. A framework convention; sources differ at the edges. */
export const killzones: readonly { id: KillzoneId; zone: string; open: number; close: number; weekdays: readonly number[] }[] = [
  { id: 'asia', zone: 'America/New_York', open: 20 * 60, close: 24 * 60, weekdays: [0, 1, 2, 3, 4] },
  { id: 'london', zone: 'America/New_York', open: 2 * 60, close: 5 * 60, weekdays: [1, 2, 3, 4, 5] },
  { id: 'newyork', zone: 'America/New_York', open: 7 * 60, close: 10 * 60, weekdays: [1, 2, 3, 4, 5] },
  { id: 'london-close', zone: 'America/New_York', open: 10 * 60, close: 12 * 60, weekdays: [1, 2, 3, 4, 5] },
];

export const displayZones = ['Asia/Ho_Chi_Minh', 'UTC', 'Australia/Sydney', 'Asia/Tokyo', 'Europe/London', 'America/New_York'] as const;

const formatters = new Map<string, Intl.DateTimeFormat>();

function formatter(zone: string): Intl.DateTimeFormat {
  let cached = formatters.get(zone);
  if (!cached) {
    cached = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    formatters.set(zone, cached);
  }
  return cached;
}

export function zonedParts(instant: number, zone: string) {
  const parts = Object.fromEntries(formatter(zone).formatToParts(instant).map(p => [p.type, p.value]));
  const year = Number(parts.year), month = Number(parts.month), day = Number(parts.day), hour = Number(parts.hour) % 24, minute = Number(parts.minute), second = Number(parts.second);
  return { date: `${parts.year}-${parts.month}-${parts.day}`, hour, minute, minutes: hour * 60 + minute, weekday: new Date(Date.UTC(year, month - 1, day)).getUTCDay(), wall: Date.UTC(year, month - 1, day, hour, minute, second) };
}

/** Offset of a zone from UTC at an instant, in minutes. */
export function zoneOffset(instant: number, zone: string): number {
  return Math.round((zonedParts(instant, zone).wall - Math.floor(instant / 1000) * 1000) / 60000);
}

function parseDate(date: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const value = match ? Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : NaN;
  if (!Number.isFinite(value) || new Date(value).toISOString().slice(0, 10) !== date) throw new Error('Invalid date');
  return value;
}

export function addDays(date: string, days: number): string {
  return new Date(parseDate(date) + days * 86400000).toISOString().slice(0, 10);
}

/** The instant of a wall-clock time (minutes after midnight) on a date in a zone. */
export function zonedTime(date: string, minutes: number, zone: string): number {
  const wall = parseDate(date) + minutes * 60000;
  const first = wall - zoneOffset(wall, zone) * 60000;
  return wall - zoneOffset(first, zone) * 60000;
}

/** Start and end of a calendar day as seen in a zone; 23 or 25 hours long on that zone's DST change days. */
export function dayRange(date: string, zone: string) {
  return { start: zonedTime(date, 0, zone), end: zonedTime(addDays(date, 1), 0, zone) };
}

export interface TimeWindow { open: number; close: number; from: number; to: number }

/** Every window of a local-hours definition that overlaps [start, end), clipped to it as from/to. */
export function windowsBetween(definition: { zone: string; open: number; close: number; weekdays?: readonly number[] }, start: number, end: number): TimeWindow[] {
  const weekdays = definition.weekdays ?? [1, 2, 3, 4, 5];
  const result: TimeWindow[] = [];
  const last = addDays(zonedParts(end, definition.zone).date, 1);
  for (let date = addDays(zonedParts(start, definition.zone).date, -1); date <= last; date = addDays(date, 1)) {
    if (!weekdays.includes(new Date(parseDate(date)).getUTCDay())) continue;
    const open = zonedTime(date, definition.open, definition.zone);
    const close = zonedTime(definition.close <= definition.open ? addDays(date, 1) : date, definition.close, definition.zone);
    if (open < end && close > start) result.push({ open, close, from: Math.max(open, start), to: Math.min(close, end) });
  }
  return result;
}

export function isOpen(definition: { zone: string; open: number; close: number; weekdays?: readonly number[] }, instant: number): boolean {
  return windowsBetween(definition, instant, instant + 1).length > 0;
}

/**
 * The commonly quoted retail FX week: Sunday 17:00 to Friday 17:00 New York time.
 * Brokers set their own hours, holidays and daily breaks, so this is only a typical reference.
 */
export function inTypicalFxWeek(instant: number): boolean {
  const { weekday, minutes } = zonedParts(instant, 'America/New_York');
  if (weekday === 6) return false;
  if (weekday === 5) return minutes < 17 * 60;
  if (weekday === 0) return minutes >= 17 * 60;
  return true;
}
