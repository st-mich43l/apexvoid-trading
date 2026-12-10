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
  // The relative tolerance keeps an exactly affordable step (computed as 46.99999999999999 instead of 47) from being lost.
  let units = Math.floor((Math.min(raw, max) / step) * (1 + 1e-12) + 1e-9);
  if (!Number.isSafeInteger(units)) throw new Error('Volume precision exceeds supported range');
  while (units > 0 && units * step * perLot > budget * (1 + 1e-9)) units--;
  return roundVolume(units * step);
}

/** Removes binary floating-point noise from a volume built from broker steps. */
export function roundVolume(volume: number): number {
  return Number(volume.toFixed(8));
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

/** Round a structural stop to the tick grid, always away from the entry (down for longs, up for shorts). */
export function normalizeStop(stop: number, tick: number, direction: Direction): number {
  positive(stop, 'stop'); positive(tick, 'tick size');
  const exact = stop / tick;
  const nearest = Math.round(exact);
  const ticks = Math.abs(exact - nearest) < 1e-6 ? nearest : direction === 'long' ? Math.floor(exact) : Math.ceil(exact);
  if (!Number.isSafeInteger(ticks) || ticks <= 0) throw new Error('Price precision exceeds supported range');
  return Number((ticks * tick).toFixed(10));
}

export type Allocation = 'equal-volume' | 'equal-risk' | 'risk-weights' | 'volume-weights';

export interface LadderInput {
  instrument: Instrument;
  direction: Direction;
  entries: number[];
  stop: number;
  budget: number;
  costPerLot: number;
  allocation: Allocation;
  weights?: number[];
  /** Aggregate exposure limit across all legs. The instrument's maxVolume is the per-order limit. */
  maxTotalVolume?: number;
}

export function entryLadder(input: LadderInput) {
  const { instrument: i, direction, stop, budget, costPerLot, allocation } = input;
  if (direction !== 'long' && direction !== 'short') throw new Error('Invalid direction');
  if (!['equal-volume', 'equal-risk', 'risk-weights', 'volume-weights'].includes(allocation)) throw new Error('Invalid allocation');
  validateInstrument(i); positive(stop, 'stop'); positive(budget, 'risk budget');
  if (!Number.isFinite(costPerLot) || costPerLot < 0 || input.entries.length < 1 || input.entries.length > 100) throw new Error('Invalid ladder inputs');
  const maxTotal = input.maxTotalVolume;
  if (maxTotal !== undefined) positive(maxTotal, 'aggregate volume limit');
  const entries = input.entries.map(p => normalizePrice(p, i.tickSize));
  const ticks = entries.map(p => Math.round(p / i.tickSize));
  if (new Set(ticks).size !== ticks.length) throw new Error('Duplicate entry prices');
  if (entries.some(p => direction === 'long' ? p <= stop : p >= stop)) throw new Error('Invalid stop direction');
  const risks = entries.map(p => Math.abs(p - stop) * i.contractSize * i.quoteToAccount + costPerLot);
  risks.forEach(r => positive(r, 'risk per lot'));
  const weighted = allocation === 'risk-weights' || allocation === 'volume-weights';
  const weights = weighted ? input.weights : entries.map(() => 1);
  if (!weights || weights.length !== entries.length || weights.some(w => !Number.isFinite(w) || w <= 0)) throw new Error('Invalid weights');
  const sumWeights = weights.reduce((a, b) => a + b, 0);
  const aggregatePerLot = risks.reduce((a, b) => a + b, 0);
  const commonVolume = allocation === 'equal-volume' ? normalizeVolume(budget / aggregatePerLot, i.volumeStep, i.maxVolume, aggregatePerLot, budget) : 0;
  // Volume weights: one scale factor so that sum(weight x scale x risk per lot) equals the budget.
  const volumeScale = budget / risks.reduce((sum, risk, index) => sum + risk * weights[index], 0);
  const sized = entries.map((_, index) => {
    if (allocation === 'equal-volume') return { raw: budget / aggregatePerLot, volume: commonVolume };
    const raw = allocation === 'volume-weights' ? weights[index] * volumeScale : budget * weights[index] / sumWeights / risks[index];
    return { raw, volume: normalizeVolume(raw, i.volumeStep, i.maxVolume, risks[index], raw * risks[index]) };
  });
  const volumes = sized.map(({ volume }) => (volume + Number.EPSILON * 8 < i.minVolume ? 0 : volume));
  const unlimitedTotal = volumes.reduce((a, b) => a + b, 0);
  const aggregateLimited = maxTotal !== undefined && unlimitedTotal > maxTotal * (1 + 1e-9);
  if (aggregateLimited) {
    const factor = maxTotal / unlimitedTotal;
    volumes.forEach((volume, index) => {
      const scaled = roundVolume(Math.floor((volume * factor / i.volumeStep) * (1 + 1e-12) + 1e-9) * i.volumeStep);
      volumes[index] = scaled + Number.EPSILON * 8 < i.minVolume ? 0 : scaled;
    });
  }
  let cumulativeVolume = 0, cumulativeRisk = 0;
  const legs = entries.map((entry, index) => {
    const volume = volumes[index];
    const risk = volume * risks[index];
    cumulativeVolume = roundVolume(cumulativeVolume + volume); cumulativeRisk += risk;
    return { entry, volume, risk, riskPerLot: risks[index], executable: volume > 0, orderLimited: sized[index].raw > i.maxVolume * (1 + 1e-9), cumulativeVolume, cumulativeRisk };
  });
  const weightedEntry = cumulativeVolume ? legs.reduce((sum, leg) => sum + leg.entry * leg.volume, 0) / cumulativeVolume : null;
  return { legs, totalVolume: cumulativeVolume, totalRisk: cumulativeRisk, weightedEntry, aggregateLimited, executable: legs.every(leg => leg.executable) };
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

/** Money at risk for a percentage of a balance. */
export function riskBudget(balance: number, riskPercent: number): number {
  positive(balance, 'balance'); positive(riskPercent, 'risk percent');
  if (riskPercent > 100) throw new Error('Invalid risk percent');
  return balance * riskPercent / 100;
}

/** Round-turn cost of one lot in account currency: (spread + slippage) in price units, plus commission already in account currency. */
export function costPerLot(i: Instrument, costs: { spread: number; slippage: number; commission: number }): number {
  if (Object.values(costs).some(v => !Number.isFinite(v) || v < 0)) throw new Error('Invalid costs');
  return (costs.spread + costs.slippage) * i.contractSize * i.quoteToAccount + costs.commission;
}

/** Value of one pip and one tick for a volume, in quote and account currency. */
export function pipValue(i: Instrument, volume: number) {
  validateInstrument(i);
  if (!Number.isFinite(volume) || volume < 0) throw new Error('Invalid volume');
  const pipQuote = i.pipSize * i.contractSize * volume;
  const tickQuote = i.tickSize * i.contractSize * volume;
  return { pipQuote, pip: pipQuote * i.quoteToAccount, tickQuote, tick: tickQuote * i.quoteToAccount, units: i.contractSize * volume };
}

/**
 * Win rate at which expectancy is zero, given average win and loss, costs and an optional share of breakeven trades.
 * Returns null when no win rate can reach breakeven.
 */
export function requiredWinRate(averageWin: number, averageLoss: number, costs = 0, breakevenShare = 0, breakevenResult = 0): number | null {
  const values = [averageWin, averageLoss, costs, breakevenShare, breakevenResult];
  if (values.some(v => !Number.isFinite(v)) || averageWin < 0 || averageLoss < 0 || costs < 0 || breakevenShare < 0 || breakevenShare > 1) throw new Error('Invalid expectancy inputs');
  if (averageWin + averageLoss === 0) return null;
  const rate = ((1 - breakevenShare) * averageLoss - breakevenShare * breakevenResult + costs) / (averageWin + averageLoss);
  return rate > 1 - breakevenShare ? null : Math.max(0, rate);
}
