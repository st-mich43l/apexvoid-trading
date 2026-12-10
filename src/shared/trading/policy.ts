/**
 * ApexVoid XAU/USD entry rules, copied from the public bot configuration.
 * They are ApexVoid conventions, not market facts, and they are a dated snapshot: the bot's settings change.
 */
export const policySnapshot = {
  date: '2026-12-10',
  commit: '2f41a089',
  sources: [
    'https://github.com/st-mich43l/apexvoid-trading-bot/blob/2f41a089/config/instruments.yml',
    'https://github.com/st-mich43l/apexvoid-trading-bot/blob/2f41a089/config/execution.yml',
    'https://github.com/st-mich43l/apexvoid-trading-bot/blob/2f41a089/config/auto-algo.yml',
  ],
} as const;

export interface PolicyProfile {
  id: 'xau-standard' | 'xau-m1-scalp';
  symbol: 'XAU/USD';
  pipSize: number;
  /** Stop limits in pips, measured from the shallowest entry (the first to fill) to the stop. */
  maxStopPips: number;
  minStopPips?: number;
  maxLegs?: number;
  minSpacingPips?: number;
  /** Volume split by number of legs, shallowest first. */
  split?: Record<number, number[]>;
}

export const policyProfiles: Record<PolicyProfile['id'], PolicyProfile> = {
  'xau-standard': { id: 'xau-standard', symbol: 'XAU/USD', pipSize: 0.1, maxStopPips: 50, maxLegs: 3, minSpacingPips: 10, split: { 1: [1], 2: [0.6, 0.4], 3: [0.6, 0.2, 0.2] } },
  'xau-m1-scalp': { id: 'xau-m1-scalp', symbol: 'XAU/USD', pipSize: 0.1, maxStopPips: 40, minStopPips: 30 },
};

export type PolicyCheckId = 'max-stop' | 'min-stop' | 'max-legs' | 'spacing' | 'split';
export interface PolicyCheck { id: PolicyCheckId; pass: boolean; actual: string; limit: string }

/** Reports pass or fail only. It never moves a stop, an entry or a volume. */
export function checkPolicy(profile: PolicyProfile, input: { entries: number[]; stop: number; volumes: number[] }): PolicyCheck[] {
  const { entries, stop, volumes } = input;
  const pips = (distance: number) => Number((distance / profile.pipSize).toFixed(1));
  const stopPips = pips(Math.max(...entries.map(entry => Math.abs(entry - stop))));
  const checks: PolicyCheck[] = [{ id: 'max-stop', pass: stopPips <= profile.maxStopPips, actual: `${stopPips}`, limit: `${profile.maxStopPips}` }];
  if (profile.minStopPips !== undefined) checks.push({ id: 'min-stop', pass: stopPips >= profile.minStopPips, actual: `${stopPips}`, limit: `${profile.minStopPips}` });
  if (profile.maxLegs !== undefined) checks.push({ id: 'max-legs', pass: entries.length <= profile.maxLegs, actual: `${entries.length}`, limit: `${profile.maxLegs}` });
  if (profile.minSpacingPips !== undefined && entries.length > 1) {
    const sorted = [...entries].sort((a, b) => a - b);
    const spacing = pips(Math.min(...sorted.slice(1).map((price, index) => price - sorted[index])));
    checks.push({ id: 'spacing', pass: spacing >= profile.minSpacingPips, actual: `${spacing}`, limit: `${profile.minSpacingPips}` });
  }
  const target = profile.split?.[entries.length];
  const total = volumes.reduce((a, b) => a + b, 0);
  if (target && total > 0) {
    const shares = volumes.map(v => v / total);
    // Broker volume steps make an exact split impossible, so allow five percentage points per leg.
    const pass = shares.every((share, index) => Math.abs(share - target[index]) <= 0.05);
    const text = (values: number[]) => values.map(v => Math.round(v * 100)).join('/');
    checks.push({ id: 'split', pass, actual: text(shares), limit: text(target) });
  }
  return checks;
}
