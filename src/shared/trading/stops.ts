import { normalizeStop } from './risk.ts';
import type { Direction } from './risk.ts';

/** Structural invalidation plus an ATR buffer, rounded outward to the tick. The distance is never reduced to fit a limit. */
export function structuralStop(input: { direction: Direction; structure: number; atr: number; multiple: number; tickSize: number }) {
  const { direction, structure, atr, multiple, tickSize } = input;
  if (direction !== 'long' && direction !== 'short') throw new Error('Invalid direction');
  if (!Number.isFinite(structure) || structure <= 0) throw new Error('Invalid structure price');
  if (!Number.isFinite(atr) || atr < 0) throw new Error('Invalid ATR');
  if (!Number.isFinite(multiple) || multiple < 0) throw new Error('Invalid ATR multiple');
  const buffer = atr * multiple;
  const unrounded = direction === 'long' ? structure - buffer : structure + buffer;
  return { buffer, unrounded, stop: normalizeStop(unrounded, tickSize, direction) };
}
