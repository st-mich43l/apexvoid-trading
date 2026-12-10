import { useState } from 'react';
import { instrumentPresets, jpyPreset, type InstrumentPreset } from '../../../shared/trading/instruments.ts';
import { costPerLot, riskBudget, type Direction, type Instrument } from '../../../shared/trading/risk.ts';
import { num } from './copy';

const presets: Record<string, InstrumentPreset> = Object.fromEntries(
  [...instrumentPresets, jpyPreset('USD', 1 / 150), jpyPreset('GBP', 1 / 150)].map(preset => [preset.symbol, preset]),
);
export const symbols = [...Object.keys(presets), 'CUSTOM'];

/** Idealized example prices for a long; they are not market quotes. */
const longExamples: Record<string, { entry: number; stop: number; target: number; atr: number }> = {
  'XAU/USD': { entry: 2340, stop: 2337, target: 2346, atr: 2.5 },
  'EUR/USD': { entry: 1.085, stop: 1.083, target: 1.089, atr: 0.0012 },
  'GBP/USD': { entry: 1.27, stop: 1.2675, target: 1.275, atr: 0.0015 },
  'USD/JPY': { entry: 150, stop: 149.7, target: 150.6, atr: 0.18 },
  'GBP/JPY': { entry: 190, stop: 189.5, target: 191, atr: 0.3 },
  CUSTOM: { entry: 100, stop: 99, target: 102, atr: 0.5 },
};

export const digitsFor = (symbol: string) => presets[symbol]?.pricePrecision ?? 2;

export function exampleFor(symbol: string, direction: Direction) {
  const base = longExamples[symbol] ?? longExamples.CUSTOM;
  const digits = digitsFor(symbol);
  const mirror = (price: number) => (direction === 'long' ? price : 2 * base.entry - price);
  const text = (price: number) => price.toFixed(Math.min(digits, 4));
  return { entry: text(base.entry), stop: text(mirror(base.stop)), target: text(mirror(base.target)), atr: String(base.atr) };
}

const specOf = (preset: InstrumentPreset | undefined) => ({
  contractSize: String(preset?.contractSize ?? 100), pipSize: String(preset?.pipSize ?? 0.1), tickSize: String(preset?.tickSize ?? 0.01),
  minVolume: String(preset?.minVolume ?? 0.01), maxVolume: String(preset?.maxVolume ?? 100), volumeStep: String(preset?.volumeStep ?? 0.01),
});

export function useInstrument(onSymbol?: (symbol: string) => void) {
  const [symbol, setSymbol] = useState('XAU/USD');
  const [account, setAccount] = useState('USD');
  const [rate, setRate] = useState('');
  const [spec, setSpec] = useState(() => specOf(presets['XAU/USD']));
  const quote = presets[symbol]?.quoteCurrency ?? 'USD';
  const sameCurrency = quote === account;
  // Rate = quote units per 1 account unit, the way USD/JPY is quoted for a USD account.
  const defaultRate = quote === 'JPY' && account === 'USD' ? '150' : '';
  const effectiveRate = rate === '' ? defaultRate : rate;
  const instrument: Instrument = {
    contractSize: num(spec.contractSize), pipSize: num(spec.pipSize), tickSize: num(spec.tickSize),
    minVolume: num(spec.minVolume), maxVolume: num(spec.maxVolume), volumeStep: num(spec.volumeStep),
    quoteToAccount: sameCurrency ? 1 : 1 / num(effectiveRate),
  };
  return {
    symbol, account, quote, instrument, digits: digitsFor(symbol), spec, rate: effectiveRate, sameCurrency,
    chooseSymbol(next: string) { setSymbol(next); setSpec(specOf(presets[next])); setRate(''); onSymbol?.(next); },
    chooseAccount(next: string) { setAccount(next); setRate(''); },
    setRate,
    setSpec(key: keyof ReturnType<typeof specOf>, value: string) { setSpec(current => ({ ...current, [key]: value })); },
  };
}

export function useBudget() {
  const [balance, setBalance] = useState('10000');
  const [riskPercent, setRiskPercent] = useState('1');
  return { balance, riskPercent, setBalance, setRiskPercent, amount: () => riskBudget(num(balance), num(riskPercent)) };
}

export function useCosts() {
  const [spread, setSpread] = useState('0');
  const [slippage, setSlippage] = useState('0');
  const [commission, setCommission] = useState('0');
  return {
    spread, slippage, commission, setSpread, setSlippage, setCommission,
    perLot: (instrument: Instrument) => costPerLot(instrument, { spread: num(spread), slippage: num(slippage), commission: num(commission) }),
  };
}
