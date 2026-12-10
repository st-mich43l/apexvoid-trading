// Numbers printed in the risk lessons, recomputed with the engine the calculators use.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { entryLadder, expectancy, positionRisk, recovery, requiredWinRate } from '../src/shared/trading/risk.ts';
import { riskReward } from '../src/shared/trading/reward.ts';
import { equityAfterStreak, losingStreakProbability } from '../src/shared/trading/simulate.ts';

const lesson = (slug, lang) => readFileSync(new URL(`../src/features/kb/content/risk-management/${slug}.${lang}.mdx`, import.meta.url), 'utf8');
const gold = { contractSize: 100, pipSize: 0.1, tickSize: 0.01, minVolume: 0.01, maxVolume: 100, volumeStep: 0.01, quoteToAccount: 1 };
const fx = { ...gold, contractSize: 100000, pipSize: 0.0001, tickSize: 0.00001 };
const size = (entry, stop, budget, instrument = gold, costPerLot = 0) => positionRisk({ instrument, direction: stop < entry ? 'long' : 'short', entry, stop, budget, costPerLot });
const lots = result => `${result.volume.toFixed(2)} lot`;
const usd = value => `$${Number(value.toFixed(2)).toLocaleString('en-US')}`;
const pct = (value, digits = 1) => `${(value * 100).toFixed(digits)}%`;
const r = value => `${value >= 0 ? '+' : '−'}${Math.abs(value).toFixed(2)}R`;
const net = (p, win, loss, cost = 0) => expectancy(p, 1 - p, 0, win, loss, cost).net;
const ladder = (direction, entries, stop) => entryLadder({ instrument: gold, direction, entries, stop, budget: 180, costPerLot: 0, allocation: 'equal-volume' });

const expected = {
  'why-risk-is-everything': () => [
    lots(size(2340, 2335, 100)), lots(size(2340, 2344, 100)), lots(size(2340, 2335, 1000)), pct(recovery(0.1)), pct(recovery(0.3)),
    usd(0.2 * 100 * 6.5), `${r(net(0.6, 0.5, 1))}`,
  ],
  'position-sizing': () => [
    lots(size(2340, 2337, 100)), usd(size(2340, 2337, 100).risk),
    lots(size(2340, 2344, 100, gold, (0.2 + 0.1) * 100 + 7)), usd(size(2340, 2344, 100, gold, 37).risk),
    lots(size(1.1, 1.098, 100, fx)), lots(size(150, 149.7, 100, { ...fx, pipSize: 0.01, tickSize: 0.001, quoteToAccount: 1 / 150 })),
    lots(size(2340, 2328, 100)), usd(size(2340, 2328, 100).risk), usd(8 * 100 * 0.33), usd(0.33 * 100 * 2340), usd(0.33 * 100 * 2340 / 500),
  ],
  'scaling-into-a-zone': () => {
    const short = ladder('short', [2660, 2662, 2664], 2668);
    const long = ladder('long', [2344, 2342, 2340], 2336);
    assert.equal(long.totalRisk, 180);
    assert.ok(short.legs.every(leg => leg.volume === 0.1));
    return [...short.legs.map(leg => usd(leg.cumulativeRisk)), usd(0.3 * 100 * 12), usd(0.3 * 100 * 10), '+$400', '−$400', '1.67R', '0.67R'];
  },
  'breakeven-math': () => {
    const long = riskReward({ instrument: gold, direction: 'long', entry: 2340, stop: 2337, targets: [{ price: 2346, share: 1 }], costPerLot: 0 });
    assert.ok(long);
    return [pct(requiredWinRate(0.33, 1), 0).replace('%', '.0%'), pct(requiredWinRate(2, 1)), pct(requiredWinRate(2, 1, 0.1)), pct(requiredWinRate(3, 1, 0.1)), pct(requiredWinRate(1.5, 1, 0.1))];
  },
  'expectancy': () => [r(net(0.4, 2.5, 1)), r(net(0.4, 2.5, 1, 0.1)), r(net(0.25, 4, 1)), r(net(0.7, 0.5, 1.5)), r(net(0.52, 1, 1, 0.1)), r(expectancy(0.4, 0.4, 0.2, 2, 1, 0).net)],
  'drawdown-recovery': () => {
    const seven = 1 - equityAfterStreak(0.01, 7);
    const escalated = 1 - 0.98 ** 3 * 0.9 * 0.66;
    return [pct(seven), pct(recovery(seven)), pct(escalated), pct(recovery(escalated)), pct(recovery(0.15)), pct(recovery(0.3))];
  },
  'risk-of-ruin-and-streaks': () => [
    pct(losingStreakProbability(0.5, 5, 100)), pct(losingStreakProbability(0.6, 5, 100)), pct(losingStreakProbability(0.5, 10, 100)),
    pct(1 - equityAfterStreak(0.05, 10)), pct(1 - equityAfterStreak(0.02, 10)), pct((0.45 / 0.55) ** 10), pct((0.45 / 0.55) ** 25, 2),
  ],
  'trade-management-and-stops': () => [lots(size(2312, 2305, 100)), usd(size(2312, 2305, 100).risk), usd(0.07 * 100 * 7), usd(0.14 * 100 * 11), usd(0.14 * 100 * 2)],
  'the-risk-checklist': () => [lots(size(2312, 2305, 100)), usd(size(2312, 2305, 100).risk), `${(13.7 / 7.3).toFixed(2)}R`],
};

for (const [slug, values] of Object.entries(expected)) {
  test(`${slug} examples match the engine in both languages`, () => {
    for (const value of values()) for (const lang of ['en', 'vi']) assert.ok(lesson(slug, lang).includes(value), `${slug}.${lang} should show ${value}`);
  });
}
