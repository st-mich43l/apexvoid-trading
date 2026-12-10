import type { Instrument } from './risk';

/** Illustrative contract terms: users must verify and edit them for their broker. */
export interface InstrumentPreset extends Instrument {
  symbol: string;
  baseCurrency: string;
  quoteCurrency: string;
  pricePrecision: number;
}

export const instrumentPresets: readonly InstrumentPreset[] = [
  { symbol: 'XAU/USD', baseCurrency: 'XAU', quoteCurrency: 'USD', contractSize: 100, pipSize: 0.1, tickSize: 0.01, pricePrecision: 2, minVolume: 0.01, maxVolume: 100, volumeStep: 0.01, quoteToAccount: 1 },
  ...(['EUR', 'GBP'] as const).map(baseCurrency => ({ symbol: `${baseCurrency}/USD`, baseCurrency, quoteCurrency: 'USD', contractSize: 100000, pipSize: 0.0001, tickSize: 0.00001, pricePrecision: 5, minVolume: 0.01, maxVolume: 100, volumeStep: 0.01, quoteToAccount: 1 })),
];

/** JPY pairs need an explicit quote-to-account conversion unless the account is in JPY. */
export function jpyPreset(baseCurrency: 'USD' | 'GBP', quoteToAccount: number): InstrumentPreset {
  return { symbol: `${baseCurrency}/JPY`, baseCurrency, quoteCurrency: 'JPY', contractSize: 100000, pipSize: 0.01, tickSize: 0.001, pricePrecision: 3, minVolume: 0.01, maxVolume: 100, volumeStep: 0.01, quoteToAccount };
}
