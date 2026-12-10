/** Linear instrument values are expressed in quote currency per base unit. */
export interface Instrument {
  contractSize: number;
  pipSize: number;
  tickSize: number;
  minVolume: number;
  maxVolume: number;
  volumeStep: number;
  /** Account currency received for one unit of quote currency. */
  quoteToAccount: number;
}

export type Direction = 'long' | 'short';

function positive(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0) throw new Error(`Invalid ${name}`);
}

export function validateInstrument(i: Instrument): void {
  for (const name of ['contractSize', 'pipSize', 'tickSize', 'minVolume', 'maxVolume', 'volumeStep', 'quoteToAccount'] as const) positive(i[name], name);
  if (i.minVolume > i.maxVolume || i.volumeStep > i.maxVolume) throw new Error('Invalid volume limits');
}

/** Floors volume to the broker step, then verifies its modeled cost against budget. */
export function normalizeVolume(raw: number, step: number, max: number, perLot: number, budget: number): number {
  positive(step, 'volume step'); positive(max, 'maximum volume'); positive(perLot, 'risk per lot'); positive(budget, 'risk budget');
  if (!Number.isFinite(raw) || raw < 0) throw new Error('Invalid raw volume');
  let units = Math.floor(Math.min(raw, max) / step + Number.EPSILON * 8);
  if (!Number.isSafeInteger(units)) throw new Error('Volume precision exceeds supported range');
  while (units > 0 && units * step * perLot > budget * (1 + Number.EPSILON * 8)) units--;
  return units * step;
}

export function positionRisk(input: { instrument: Instrument; direction: Direction; entry: number; stop: number; budget: number; costPerLot: number }) {
  const { instrument: i, direction, entry, stop, budget, costPerLot } = input;
  if (direction !== 'long' && direction !== 'short') throw new Error('Invalid direction');
  validateInstrument(i); positive(entry, 'entry'); positive(stop, 'stop'); positive(budget, 'risk budget');
  if (!Number.isFinite(costPerLot) || costPerLot < 0) throw new Error('Invalid costs');
  if (direction === 'long' ? stop >= entry : stop <= entry) throw new Error('Invalid stop direction');
  const distance = Math.abs(entry - stop);
  const riskPerLot = distance * i.contractSize * i.quoteToAccount + costPerLot;
  positive(riskPerLot, 'risk per lot');
  const rawVolume = budget / riskPerLot;
  let volume = normalizeVolume(rawVolume, i.volumeStep, i.maxVolume, riskPerLot, budget);
  if (volume + Number.EPSILON * 8 < i.minVolume) volume = 0;
  const risk = volume * riskPerLot;
  return { distance, pips: distance / i.pipSize, ticks: distance / i.tickSize, riskPerLot, rawVolume, volume, risk, unusedBudget: budget - risk };
}

/** Round a price to the nearest broker tick. */
export function normalizePrice(price: number, tick: number): number {
  positive(price, 'price'); positive(tick, 'tick size');
  const ticks = Math.round(price / tick);
  if (!Number.isSafeInteger(ticks) || ticks <= 0) throw new Error('Price precision exceeds supported range');
  return ticks * tick;
}

export function entryLadder(input: { instrument: Instrument; direction: Direction; entries: number[]; stop: number; budget: number; costPerLot: number; allocation: 'equal-volume' | 'equal-risk' | 'risk-weights'; weights?: number[] }) {
  const { instrument: i, direction, stop, budget, costPerLot, allocation } = input;
  if (direction !== 'long' && direction !== 'short') throw new Error('Invalid direction');
  if (!['equal-volume', 'equal-risk', 'risk-weights'].includes(allocation)) throw new Error('Invalid allocation');
  validateInstrument(i); positive(stop, 'stop'); positive(budget, 'risk budget');
  if (!Number.isFinite(costPerLot) || costPerLot < 0 || input.entries.length < 1 || input.entries.length > 100) throw new Error('Invalid ladder inputs');
  const entries = input.entries.map(p => normalizePrice(p, i.tickSize));
  const ticks = entries.map(p => Math.round(p / i.tickSize));
  if (new Set(ticks).size !== ticks.length) throw new Error('Duplicate entry prices');
  if (entries.some(p => direction === 'long' ? p <= stop : p >= stop)) throw new Error('Invalid stop direction');
  const risks = entries.map(p => Math.abs(p - stop) * i.contractSize * i.quoteToAccount + costPerLot);
  risks.forEach(r => positive(r, 'risk per lot'));
  const weights = allocation === 'risk-weights' ? input.weights : entries.map(() => 1);
  if (!weights || weights.length !== entries.length || weights.some(w => !Number.isFinite(w) || w <= 0)) throw new Error('Invalid weights');
  const sumWeights = weights.reduce((a, b) => a + b, 0);
  const aggregatePerLot = risks.reduce((a, b) => a + b, 0);
  const commonVolume = allocation === 'equal-volume' ? normalizeVolume(budget / aggregatePerLot, i.volumeStep, i.maxVolume, aggregatePerLot, budget) : 0;
  let cumulativeVolume = 0, cumulativeRisk = 0;
  const legs = entries.map((entry, index) => {
    const share = budget * weights[index] / sumWeights;
    let volume = allocation === 'equal-volume' ? commonVolume : normalizeVolume(share / risks[index], i.volumeStep, i.maxVolume, risks[index], share);
    if (volume + Number.EPSILON * 8 < i.minVolume) volume = 0;
    const risk = volume * risks[index];
    cumulativeVolume += volume; cumulativeRisk += risk;
    return { entry, volume, risk, cumulativeVolume, cumulativeRisk };
  });
  const weightedEntry = cumulativeVolume ? legs.reduce((sum, leg) => sum + leg.entry * leg.volume, 0) / cumulativeVolume : null;
  return { legs, totalVolume: cumulativeVolume, totalRisk: cumulativeRisk, weightedEntry };
}

export function expectancy(win: number, loss: number, breakeven: number, averageWin: number, averageLoss: number, costs: number, breakevenResult = 0) {
  const values = [win, loss, breakeven, averageWin, averageLoss, costs, breakevenResult];
  if (values.some(v => !Number.isFinite(v)) || win < 0 || loss < 0 || breakeven < 0 || Math.abs(win + loss + breakeven - 1) > 1e-10 || averageWin < 0 || averageLoss < 0 || costs < 0) throw new Error('Invalid expectancy inputs');
  const gross = win * averageWin - loss * averageLoss + breakeven * breakevenResult;
  return { gross, net: gross - costs };
}

export function recovery(drawdown: number): number | null {
  if (!Number.isFinite(drawdown) || drawdown < 0 || drawdown > 1) throw new Error('Invalid drawdown');
  return drawdown === 1 ? null : drawdown / (1 - drawdown);
}
