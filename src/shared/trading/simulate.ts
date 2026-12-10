/** Small seeded generator so that a simulation can be reproduced from its seed. */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Exact chance of at least one run of `length` losses in `trades` independent trades with a fixed loss probability. */
export function losingStreakProbability(lossProbability: number, length: number, trades: number): number {
  if (!Number.isFinite(lossProbability) || lossProbability < 0 || lossProbability > 1) throw new Error('Invalid loss probability');
  if (!Number.isInteger(length) || length < 1 || length > 100) throw new Error('Invalid streak length');
  if (!Number.isInteger(trades) || trades < 0 || trades > 100000) throw new Error('Invalid trade count');
  let runs = new Array<number>(length).fill(0);
  runs[0] = 1;
  let hit = 0;
  for (let trade = 0; trade < trades; trade++) {
    const next = new Array<number>(length).fill(0);
    for (let run = 0; run < length; run++) {
      next[0] += runs[run] * (1 - lossProbability);
      if (run + 1 === length) hit += runs[run] * lossProbability;
      else next[run + 1] += runs[run] * lossProbability;
    }
    runs = next;
  }
  return Math.min(1, hit);
}

/** Share of the starting balance left after consecutive losses of a fixed fraction of current equity. */
export function equityAfterStreak(riskFraction: number, losses: number): number {
  if (!Number.isFinite(riskFraction) || riskFraction < 0 || riskFraction >= 1) throw new Error('Invalid risk fraction');
  if (!Number.isInteger(losses) || losses < 0) throw new Error('Invalid streak length');
  return (1 - riskFraction) ** losses;
}

export interface SimulationInput {
  winRate: number;
  breakevenRate?: number;
  averageWinR: number;
  averageLossR: number;
  breakevenR?: number;
  costR?: number;
  /** Fraction of current equity risked per trade (1R). */
  riskFraction: number;
  trades: number;
  paths: number;
  seed: number;
  /** Maximum drawdown level whose exceedance is counted. */
  drawdownThreshold: number;
}

function percentile(sorted: number[], p: number): number {
  const position = (sorted.length - 1) * p;
  const low = Math.floor(position);
  return sorted[low] + (sorted[Math.min(low + 1, sorted.length - 1)] - sorted[low]) * (position - low);
}

/** Monte Carlo paths of a fixed outcome distribution with independent trades. Equity starts at 1. */
export function simulateEquity(input: SimulationInput) {
  const { winRate, breakevenRate = 0, averageWinR, averageLossR, breakevenR = 0, costR = 0, riskFraction, trades, paths, seed, drawdownThreshold } = input;
  const numbers = [winRate, breakevenRate, averageWinR, averageLossR, breakevenR, costR, riskFraction, seed, drawdownThreshold];
  if (numbers.some(v => !Number.isFinite(v)) || winRate < 0 || breakevenRate < 0 || winRate + breakevenRate > 1 + 1e-10 || averageWinR < 0 || averageLossR < 0 || costR < 0) throw new Error('Invalid expectancy inputs');
  if (riskFraction <= 0 || riskFraction * (averageLossR + costR) >= 1 || riskFraction * (costR - breakevenR) >= 1) throw new Error('Invalid risk fraction');
  if (!Number.isInteger(trades) || !Number.isInteger(paths) || trades < 1 || paths < 1 || trades * paths > 5_000_000) throw new Error('Invalid trade count');
  if (drawdownThreshold < 0 || drawdownThreshold > 1) throw new Error('Invalid drawdown');
  const random = seededRandom(seed);
  const finals: number[] = [], drawdowns: number[] = [], samples: number[][] = [];
  for (let path = 0; path < paths; path++) {
    let equity = 1, peak = 1, worst = 0;
    const curve = path < 12 ? [1] : null;
    for (let trade = 0; trade < trades; trade++) {
      const draw = random();
      const outcome = (draw < winRate ? averageWinR : draw < winRate + breakevenRate ? breakevenR : -averageLossR) - costR;
      equity *= 1 + riskFraction * outcome;
      peak = Math.max(peak, equity);
      worst = Math.max(worst, 1 - equity / peak);
      curve?.push(equity);
    }
    finals.push(equity); drawdowns.push(worst);
    if (curve) samples.push(curve);
  }
  const sortedFinals = [...finals].sort((a, b) => a - b), sortedDrawdowns = [...drawdowns].sort((a, b) => a - b);
  return {
    samples,
    final: { p5: percentile(sortedFinals, 0.05), p50: percentile(sortedFinals, 0.5), p95: percentile(sortedFinals, 0.95) },
    maxDrawdown: { p50: percentile(sortedDrawdowns, 0.5), p95: percentile(sortedDrawdowns, 0.95) },
    thresholdShare: drawdowns.filter(d => d >= drawdownThreshold - 1e-12).length / paths,
    losingShare: finals.filter(f => f < 1).length / paths,
  };
}
