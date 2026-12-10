import { normalizePrice, normalizeStop, validateInstrument } from './risk.ts';
import type { Direction, Instrument } from './risk.ts';

export interface TargetInput {
  price: number;
  /** Share of the position closed at this target, 0 to 1. */
  share: number;
}

/**
 * Reward-to-risk for one entry, one stop and up to several partial targets.
 * Net figures charge the round-turn cost once and define 1 net R as the full loss at the stop, costs included.
 */
export function riskReward(input: { instrument: Instrument; direction: Direction; entry: number; stop: number; targets: TargetInput[]; costPerLot: number }) {
  const { instrument: i, direction, costPerLot } = input;
  if (direction !== 'long' && direction !== 'short') throw new Error('Invalid direction');
  validateInstrument(i);
  if (!Number.isFinite(costPerLot) || costPerLot < 0) throw new Error('Invalid costs');
  const entry = normalizePrice(input.entry, i.tickSize);
  const stop = normalizeStop(input.stop, i.tickSize, direction);
  if (direction === 'long' ? stop >= entry : stop <= entry) throw new Error('Invalid stop direction');
  if (input.targets.length < 1 || input.targets.length > 10) throw new Error('Invalid targets');
  const sign = direction === 'long' ? 1 : -1;
  const targets = input.targets.map(t => {
    if (!Number.isFinite(t.share) || t.share <= 0) throw new Error('Invalid target share');
    const price = normalizePrice(t.price, i.tickSize);
    if ((price - entry) * sign <= 0) throw new Error('Invalid target direction');
    return { price, share: t.share, distance: (price - entry) * sign };
  }).sort((a, b) => a.distance - b.distance);
  if (Math.abs(targets.reduce((sum, t) => sum + t.share, 0) - 1) > 1e-9) throw new Error('Target shares must total 100%');
  const risk = Math.abs(entry - stop);
  const value = i.contractSize * i.quoteToAccount;
  const lossPerLot = risk * value + costPerLot;
  const breakeven = (r: number) => (r > 0 ? 1 / (1 + r) : null);
  const detailed = targets.map(t => {
    const grossR = t.distance / risk;
    const netR = (t.distance * value - costPerLot) / lossPerLot;
    return { ...t, grossR, netR, breakevenGross: breakeven(grossR), breakevenNet: breakeven(netR) };
  });
  // Scenario k: the first k targets fill, then the unchanged stop takes out the rest.
  const scenarios = Array.from({ length: targets.length + 1 }, (_, filled) => {
    const gross = targets.reduce((sum, t, index) => sum + t.share * (index < filled ? t.distance : -risk), 0);
    return { filled, grossR: gross / risk, netR: (gross * value - costPerLot) / lossPerLot };
  });
  const all = scenarios[scenarios.length - 1];
  return {
    entry, stop, stopAdjusted: Math.abs(stop - input.stop) > 1e-9, risk, riskPerLot: lossPerLot,
    targets: detailed, scenarios,
    blended: { grossR: all.grossR, netR: all.netR, breakevenGross: breakeven(all.grossR), breakevenNet: breakeven(all.netR) },
  };
}
