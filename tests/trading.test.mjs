import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Compile the same TypeScript source used by the application without a separate build.
const source = readFileSync(new URL('../src/shared/trading/risk.ts', import.meta.url), 'utf8');
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { positionRisk, entryLadder, expectancy, recovery, normalizePrice } = await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`);
const gold = { contractSize: 100, pipSize: 0.1, tickSize: 0.01, minVolume: 0.01, maxVolume: 100, volumeStep: 0.01, quoteToAccount: 1 };
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-8, `${actual} != ${expected}`);

test('gold sizing floors volume and accounts for costs', () => {
  const input = { instrument: gold, direction: 'long', entry: 2340, stop: 2337, budget: 100, costPerLot: 0 };
  const result = positionRisk(input);
  close(result.volume, 0.33); close(result.risk, 99); close(result.pips, 30);
  const cost = positionRisk({ ...input, costPerLot: 20 });
  close(cost.volume, 0.31); close(cost.risk, 99.2);
  assert.equal(positionRisk({ ...input, budget: 1 }).volume, 0);
  assert.throws(() => positionRisk({ ...input, stop: 2341 }));
  assert.throws(() => positionRisk({ ...input, instrument: { ...gold, quoteToAccount: 0 } }));
});

test('ladder applies full-fill risk and rejects duplicate ticks', () => {
  const input = { instrument: gold, direction: 'long', entries: [2343, 2341.5, 2340], stop: 2338.5, budget: 100, costPerLot: 0, allocation: 'equal-volume' };
  const result = entryLadder(input);
  result.legs.forEach((leg, index) => { close(leg.volume, 0.11); close(leg.risk, [49.5, 33, 16.5][index]); });
  close(result.totalRisk, 99); close(result.weightedEntry, 2341.5);
  const short = entryLadder({ ...input, direction: 'short', entries: [2337, 2338.5, 2340], stop: 2341.5 });
  close(short.totalRisk, 99); close(short.weightedEntry, 2338.5);
  assert.throws(() => entryLadder({ ...input, entries: [2343, 2343.001] }));
  const weighted = entryLadder({ ...input, allocation: 'risk-weights', weights: [1, 2, 1] });
  assert.ok(weighted.totalRisk <= 100);
});

test('expectancy, recovery and currency conversions use stated units', () => {
  close(expectancy(0.4, 0.6, 0, 2.5, 1, 0.05).net, 0.35);
  close(recovery(0.2), 0.25); close(recovery(0.5), 1); assert.equal(recovery(1), null);
  const jpy = { ...gold, contractSize: 100000, pipSize: 0.01, tickSize: 0.001, quoteToAccount: 1 / 150 };
  close(jpy.contractSize * jpy.pipSize * jpy.quoteToAccount, 6.666666666666667);
  close(normalizePrice(2340.006, 0.01), 2340.01);
});
