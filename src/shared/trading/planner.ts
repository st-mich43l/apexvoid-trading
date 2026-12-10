import { entryLadder, normalizePrice, normalizeStop } from './risk.ts';
import type { LadderInput } from './risk.ts';

/** Evenly spaced entry prices from the edge price reaches first to the far edge of a zone. */
export function ladderPrices(input: { upper: number; lower: number; count: number; direction: 'long' | 'short'; tickSize: number }): number[] {
  const { upper, lower, count, direction, tickSize } = input;
  if (!Number.isInteger(count) || count < 1 || count > 10) throw new Error('Invalid leg count');
  if (!(upper > lower)) throw new Error('Invalid zone');
  const near = direction === 'long' ? upper : lower;
  const far = direction === 'long' ? lower : upper;
  const prices = Array.from({ length: count }, (_, index) => normalizePrice(count === 1 ? near : near + (far - near) * index / (count - 1), tickSize));
  if (new Set(prices).size !== prices.length) throw new Error('Duplicate entry prices');
  return prices;
}

/**
 * A ladder plan in fill order. The stop is rounded away from the entries, never toward them, and every
 * partial-fill scenario is the first k legs filled with the same stop.
 */
export function planEntryZone(input: LadderInput & { target?: number }) {
  const { instrument, direction, budget, target } = input;
  const stop = normalizeStop(input.stop, instrument.tickSize, direction);
  const sign = direction === 'long' ? 1 : -1;
  const order = input.entries.map((entry, index) => ({ entry, weight: input.weights?.[index] }))
    .sort((a, b) => (b.entry - a.entry) * sign);
  const ladder = entryLadder({
    ...input, stop, entries: order.map(o => o.entry),
    weights: input.weights ? order.map(o => o.weight as number) : undefined,
  });
  if (target !== undefined && ladder.legs.some(leg => (target - leg.entry) * sign <= 0)) throw new Error('Invalid target direction');
  const value = instrument.contractSize * instrument.quoteToAccount;
  let volume = 0, risk = 0, priceVolume = 0;
  const scenarios = ladder.legs.map((leg, index) => {
    volume += leg.volume; risk += leg.risk; priceVolume += leg.entry * leg.volume;
    const weightedEntry = volume ? priceVolume / volume : null;
    const reward = target === undefined || weightedEntry === null ? null : (target - weightedEntry) * sign * value * volume - input.costPerLot * volume;
    return { filledLegs: index + 1, volume: Number(volume.toFixed(8)), weightedEntry, risk, budgetShare: risk / budget, reward, r: reward === null || !risk ? null : reward / risk };
  });
  return {
    ...ladder, stop, stopAdjusted: Math.abs(stop - input.stop) > 1e-9, scenarios,
    totalCost: input.costPerLot * ladder.totalVolume, unusedBudget: budget - ladder.totalRisk,
    shallowEntry: ladder.legs[0].entry,
    stopDistance: Math.abs(ladder.legs[0].entry - stop),
  };
}
