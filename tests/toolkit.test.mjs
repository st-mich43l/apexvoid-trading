import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { entryLadder, positionRisk, normalizeStop, costPerLot, pipValue, requiredWinRate, riskBudget } from '../src/shared/trading/risk.ts';
import { structuralStop } from '../src/shared/trading/stops.ts';
import { riskReward } from '../src/shared/trading/reward.ts';
import { ladderPrices, planEntryZone } from '../src/shared/trading/planner.ts';
import { checkPolicy, policyProfiles } from '../src/shared/trading/policy.ts';
import { sessions, killzones, dayRange, windowsBetween, isOpen, inTypicalFxWeek, zonedParts, zonedTime } from '../src/shared/trading/sessions.ts';
import { losingStreakProbability, equityAfterStreak, simulateEquity } from '../src/shared/trading/simulate.ts';

const gold = { contractSize: 100, pipSize: 0.1, tickSize: 0.01, minVolume: 0.01, maxVolume: 100, volumeStep: 0.01, quoteToAccount: 1 };
const close = (actual, expected, tolerance = 1e-8) => assert.ok(Math.abs(actual - expected) < tolerance, `${actual} != ${expected}`);
const utc = (instant) => new Date(instant).toISOString().slice(0, 16);

test('an exactly affordable volume step is not lost to floating point', () => {
  for (let steps = 1; steps <= 500; steps++) {
    const result = positionRisk({ instrument: gold, direction: 'long', entry: 2340, stop: 2337, budget: Number((steps * 3).toFixed(2)), costPerLot: 0 });
    assert.equal(result.volume, steps / 100, `budget ${steps * 3}`);
  }
});

test('stops round away from the entry and never toward it', () => {
  assert.equal(normalizeStop(2336.757, 0.01, 'long'), 2336.75);
  assert.equal(normalizeStop(2343.251, 0.01, 'short'), 2343.26);
  assert.equal(normalizeStop(2336.75, 0.01, 'long'), 2336.75);
  assert.equal(structuralStop({ direction: 'long', structure: 2338, atr: 2.5, multiple: 0.5, tickSize: 0.01 }).stop, 2336.75);
  assert.equal(structuralStop({ direction: 'short', structure: 2342, atr: 2.5, multiple: 0.5, tickSize: 0.01 }).stop, 2343.25);
});

test('costs, pip value and budgets use stated units', () => {
  close(costPerLot(gold, { spread: 0.2, slippage: 0.1, commission: 7 }), 37);
  close(pipValue(gold, 0.33).pip, 3.3);
  close(pipValue(gold, 1).tick, 1);
  close(pipValue({ ...gold, contractSize: 100000, pipSize: 0.0001, tickSize: 0.00001 }, 1).pip, 10);
  close(pipValue({ ...gold, contractSize: 100000, pipSize: 0.01, tickSize: 0.001, quoteToAccount: 1 / 150 }, 1).pip, 6.666666666666667);
  close(riskBudget(10000, 1), 100);
  assert.throws(() => riskBudget(10000, 101));
  close(requiredWinRate(2, 1), 1 / 3);
  close(requiredWinRate(2, 1, 0.05), 0.35);
  close(requiredWinRate(2, 1, 0, 0.2), 0.8 / 3);
  assert.equal(requiredWinRate(0.5, 1, 1), null);
});

test('ladder legs below the broker minimum are not executable and limits are separate', () => {
  const input = { instrument: gold, direction: 'long', entries: [2343, 2341.5, 2340], stop: 2338.5, costPerLot: 0, allocation: 'equal-risk' };
  const small = entryLadder({ ...input, budget: 6 });
  assert.equal(small.executable, false);
  assert.deepEqual(small.legs.map((leg) => leg.executable), [false, false, true]);
  const perOrder = entryLadder({ ...input, instrument: { ...gold, maxVolume: 0.1 }, budget: 100 });
  assert.ok(perOrder.legs.every((leg) => leg.volume <= 0.1));
  assert.equal(perOrder.aggregateLimited, false);
  assert.ok(perOrder.legs.some((leg) => leg.orderLimited));
  const aggregate = entryLadder({ ...input, budget: 100, maxTotalVolume: 0.2 });
  assert.equal(aggregate.aggregateLimited, true);
  assert.ok(aggregate.totalVolume <= 0.2);
  const split = entryLadder({ ...input, budget: 100, allocation: 'volume-weights', weights: [60, 20, 20] });
  assert.ok(split.totalRisk <= 100);
  assert.ok(split.legs[0].volume > split.legs[1].volume * 2.5);
});

test('entry zone plan orders legs by fill, keeps the stop outward and reports partial fills', () => {
  assert.deepEqual(ladderPrices({ upper: 2343, lower: 2340, count: 3, direction: 'long', tickSize: 0.01 }), [2343, 2341.5, 2340]);
  assert.deepEqual(ladderPrices({ upper: 2340, lower: 2337, count: 3, direction: 'short', tickSize: 0.01 }), [2337, 2338.5, 2340]);
  const plan = planEntryZone({ instrument: gold, direction: 'long', entries: [2340, 2343, 2341.5], stop: 2338.504, budget: 100, costPerLot: 0, allocation: 'equal-volume', target: 2349 });
  assert.equal(plan.stop, 2338.5);
  assert.equal(plan.stopAdjusted, true);
  assert.deepEqual(plan.legs.map((leg) => leg.entry), [2343, 2341.5, 2340]);
  plan.scenarios.forEach((scenario, index) => close(scenario.risk, [49.5, 82.5, 99][index]));
  close(plan.scenarios[0].r, 6 / 4.5);
  close(plan.scenarios[2].weightedEntry, 2341.5);
  close(plan.scenarios[2].r, 7.5 / 3);
  assert.throws(() => planEntryZone({ instrument: gold, direction: 'long', entries: [2343, 2338], stop: 2338.5, budget: 100, costPerLot: 0, allocation: 'equal-risk' }), /stop direction/);
});

test('ApexVoid profile reports violations without changing the plan', () => {
  const standard = policyProfiles['xau-standard'];
  const ok = checkPolicy(standard, { entries: [2343, 2342, 2341], stop: 2338, volumes: [0.12, 0.04, 0.04] });
  assert.ok(ok.every((check) => check.pass), JSON.stringify(ok));
  const bad = checkPolicy(standard, { entries: [2343, 2342.5, 2341, 2340], stop: 2335, volumes: [0.1, 0.1, 0.1, 0.1] });
  assert.deepEqual(bad.filter((check) => !check.pass).map((check) => check.id), ['max-stop', 'max-legs', 'spacing']);
  const scalp = checkPolicy(policyProfiles['xau-m1-scalp'], { entries: [2340], stop: 2338, volumes: [0.1] });
  assert.deepEqual(scalp.filter((check) => !check.pass).map((check) => check.id), ['min-stop']);
});

test('risk-reward states gross, net and partial-target outcomes', () => {
  const base = { instrument: gold, direction: 'long', entry: 2340, stop: 2337, costPerLot: 0, targets: [{ price: 2346, share: 1 }] };
  const simple = riskReward(base);
  close(simple.blended.grossR, 2);
  close(simple.blended.breakevenGross, 1 / 3);
  const costed = riskReward({ ...base, costPerLot: 30 });
  close(costed.blended.netR, 570 / 330);
  const partial = riskReward({ ...base, targets: [{ price: 2349, share: 0.5 }, { price: 2343, share: 0.5 }] });
  assert.deepEqual(partial.targets.map((t) => t.price), [2343, 2349]);
  assert.deepEqual(partial.scenarios.map((s) => Number(s.grossR.toFixed(4))), [-1, 0, 2]);
  const short = riskReward({ ...base, direction: 'short', stop: 2343, targets: [{ price: 2334, share: 1 }] });
  close(short.blended.grossR, 2);
  assert.throws(() => riskReward({ ...base, targets: [{ price: 2330, share: 1 }] }), /target direction/);
  assert.throws(() => riskReward({ ...base, targets: [{ price: 2346, share: 0.6 }] }), /100%/);
});

test('sessions follow each centre through daylight saving, midnight and weekends', () => {
  const by = Object.fromEntries(sessions.map((s) => [s.id, s]));
  const day = (id, date) => windowsBetween(by[id], dayRange(date, 'UTC').start, dayRange(date, 'UTC').end).map((w) => [utc(w.open), utc(w.close)]);
  assert.deepEqual(day('london', '2026-01-15'), [['2026-01-15T08:00', '2026-01-15T16:30']]);
  assert.deepEqual(day('london', '2026-07-15'), [['2026-07-15T07:00', '2026-07-15T15:30']]);
  assert.deepEqual(day('newyork', '2026-01-15'), [['2026-01-15T13:00', '2026-01-15T22:00']]);
  assert.deepEqual(day('tokyo', '2026-07-15'), [['2026-07-15T00:00', '2026-07-15T09:00']]);
  // 10 March 2026: the US has changed clocks, the UK has not.
  assert.deepEqual(day('newyork', '2026-03-10'), [['2026-03-10T12:00', '2026-03-10T21:00']]);
  assert.deepEqual(day('london', '2026-03-10'), [['2026-03-10T08:00', '2026-03-10T16:30']]);
  // Sydney crosses UTC midnight, and its Monday opens on Sunday in UTC.
  assert.deepEqual(day('sydney', '2026-01-11'), [['2026-01-11T20:00', '2026-01-12T05:00']]);
  assert.deepEqual(day('sydney', '2026-07-15'), [['2026-07-14T21:00', '2026-07-15T06:00'], ['2026-07-15T21:00', '2026-07-16T06:00']]);
  assert.deepEqual(day('london', '2026-01-17'), []);
  assert.equal(isOpen(by.london, Date.parse('2026-01-15T08:00Z')), true);
  assert.equal(isOpen(by.london, Date.parse('2026-01-15T16:30Z')), false);
  const dstDay = dayRange('2026-03-08', 'America/New_York');
  assert.equal((dstDay.end - dstDay.start) / 3600000, 23);
  assert.equal(utc(zonedTime('2026-01-15', 0, 'Asia/Ho_Chi_Minh')), '2026-01-14T17:00');
  assert.equal(zonedParts(Date.parse('2026-01-15T08:00Z'), 'Asia/Ho_Chi_Minh').hour, 15);
  assert.throws(() => zonedTime('2026-02-30', 0, 'UTC'));
});

test('killzones and the typical FX week stay on the New York clock', () => {
  const window = (id, date) => {
    const zone = killzones.find((k) => k.id === id);
    const [first] = windowsBetween(zone, dayRange(date, 'UTC').start, dayRange(date, 'UTC').end);
    return [utc(first.open).slice(11), utc(first.close).slice(11)];
  };
  assert.deepEqual(window('london', '2026-01-15'), ['07:00', '10:00']);
  assert.deepEqual(window('london', '2026-07-15'), ['06:00', '09:00']);
  assert.deepEqual(window('asia', '2026-01-15'), ['01:00', '05:00']);
  assert.equal(inTypicalFxWeek(Date.parse('2026-01-16T21:59Z')), true);
  assert.equal(inTypicalFxWeek(Date.parse('2026-01-16T22:00Z')), false);
  assert.equal(inTypicalFxWeek(Date.parse('2026-01-18T22:00Z')), true);
});

test('streak probabilities match the table published in the risk-of-ruin lesson', () => {
  const percent = (rate, length, trades) => Number((losingStreakProbability(1 - rate, length, trades) * 100).toFixed(1));
  assert.equal(percent(0.5, 5, 100), 81.0);
  assert.equal(percent(0.5, 7, 100), 31.8);
  assert.equal(percent(0.5, 10, 500), 21.5);
  assert.equal(percent(0.4, 7, 100), 68.9);
  assert.equal(percent(0.4, 10, 500), 70.5);
  close(equityAfterStreak(0.02, 10), 0.98 ** 10);
});

test('simulation is reproducible and respects degenerate cases', () => {
  const input = { winRate: 0.45, averageWinR: 2, averageLossR: 1, riskFraction: 0.01, trades: 100, paths: 500, seed: 7, drawdownThreshold: 0.2 };
  assert.deepEqual(simulateEquity(input), simulateEquity(input));
  assert.notDeepEqual(simulateEquity(input).final, simulateEquity({ ...input, seed: 8 }).final);
  const allLose = simulateEquity({ ...input, winRate: 0, trades: 10, paths: 3 });
  close(allLose.final.p50, 0.99 ** 10);
  close(allLose.maxDrawdown.p95, 1 - 0.99 ** 10);
  assert.equal(allLose.losingShare, 1);
  assert.throws(() => simulateEquity({ ...input, riskFraction: 1 }));
});

test('every tool has a route, a page, a sitemap entry and links only to registered lessons', () => {
  const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
  const catalog = read('src/features/tools/catalog.ts');
  const slugs = [...catalog.matchAll(/path: '\/tools\/([a-z-]+)'/g)].map((m) => m[1]);
  assert.equal(slugs.length, 8);
  const page = read('src/features/tools/pages/ToolPage.tsx');
  const sitemap = read('public/sitemap.xml');
  for (const slug of slugs) {
    assert.match(page, new RegExp(`'?${slug}'?: lazy`), `${slug} has no page`);
    assert.ok(sitemap.includes(`<loc>https://trading.apexvoid.net/tools/${slug}</loc>`), `${slug} missing from sitemap`);
  }
  assert.ok(sitemap.includes('<loc>https://trading.apexvoid.net/tools</loc>'));
  const nav = read('src/features/kb/content/nav.ts');
  const lessons = [...catalog.matchAll(/lessons: \[([^\]]*)\]/g)].flatMap((m) => [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]));
  assert.ok(lessons.length > 20);
  for (const lesson of lessons) assert.ok(nav.includes(`path: '/knowledge-base/${lesson}'`), `unknown lesson ${lesson}`);
});

test('lesson calculators use the shared engine instead of their own formulas', () => {
  const widgets = ['PositionSizer', 'ATRStopSizer', 'ScaleInPlanner', 'ExpectancyLab', 'BreakevenCurve', 'DrawdownAsymmetry', 'KillzoneClock'];
  for (const widget of widgets) {
    assert.match(readFileSync(new URL(`../src/features/kb/components/${widget}.tsx`, import.meta.url), 'utf8'), /shared\/trading\//, widget);
  }
});
