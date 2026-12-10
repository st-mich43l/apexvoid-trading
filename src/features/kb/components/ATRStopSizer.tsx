import { useId, useState, type FC } from 'react';
import { positionRisk } from '../../../shared/trading/risk.ts';
import { structuralStop } from '../../../shared/trading/stops.ts';

/**
 * ATR stop sizer (Calculator widget).
 * XAU/USD conventions: 1 pip = $0.10, 1 lot = 100 oz, so $1.00 of price per lot = $100.
 * The stop is the structural distance plus an ATR buffer. If the reward to the target is below
 * the minimum R, the verdict is "skip" - the tool never shrinks the stop.
 */
export const ATRStopSizer: FC = () => {
  const uid = useId();
  const [isLong, setIsLong] = useState(true);
  const [entry, setEntry] = useState(2340.0);
  const [structure, setStructure] = useState(2.0); // $ from entry to the structural invalidation point
  const [atr, setAtr] = useState(2.5); // ATR(14) on the entry timeframe, in $
  const [bufferMult, setBufferMult] = useState(0.5); // buffer as a multiple of ATR
  const [target, setTarget] = useState(8.0); // $ from entry to the target
  const [minR, setMinR] = useState(2.0);
  const [acct, setAcct] = useState(10000);
  const [riskPct, setRiskPct] = useState(1.0);

  // Same engine as /tools/atr-stop: the stop rounds outward and lots round down.
  const riskAmt = acct * (riskPct / 100);
  const instrument = { contractSize: 100, pipSize: 0.1, tickSize: 0.01, minVolume: 0.01, maxVolume: 100, volumeStep: 0.01, quoteToAccount: 1 };
  const direction = isLong ? 'long' : 'short';
  let stopPrice = Number.NaN, stopDist = 0, lots = 0;
  try {
    stopPrice = structuralStop({ direction, structure: isLong ? entry - structure : entry + structure, atr, multiple: bufferMult, tickSize: instrument.tickSize }).stop;
    stopDist = Math.abs(entry - stopPrice);
    lots = positionRisk({ instrument, direction, entry, stop: stopPrice, budget: riskAmt, costPerLot: 0 }).volume;
  } catch {
    lots = 0;
  }
  const targetPrice = isLong ? entry + target : entry - target;
  const rToTarget = stopDist > 0 ? target / stopDist : 0;
  const take = rToTarget >= minR;
  const stopPips = stopDist / 0.1;

  const field = 'w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text font-mono outline-none focus:border-accent';
  const label = 'block text-xs font-mono text-text-muted uppercase mb-1';
  const num = (set: (n: number) => void) => (e: React.ChangeEvent<HTMLInputElement>) => set(Number(e.target.value));

  return (
    <section
      className="w-full bg-bg-elevated/40 border border-border rounded-lg p-6 my-6"
      aria-labelledby={`${uid}-title`}
    >
      <div className="mb-6">
        <h3 id={`${uid}-title`} className="text-lg font-bold text-text m-0">ATR Stop Sizer</h3>
        <p className="text-sm text-text-muted mt-1">
          XAU/USD: $1.00 of price = 10 pips; 1 lot = 100 oz. Stop = structural distance + ATR buffer.
          If the target does not pay your minimum R, the answer is to skip, not to tighten the stop.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        <div className="w-full md:w-1/2 flex flex-col gap-4">
          <div role="group" aria-label="Trade direction" className="flex gap-4 mb-2">
            <button
              type="button"
              aria-pressed={isLong}
              onClick={() => setIsLong(true)}
              className={`flex-1 py-2 rounded text-sm font-mono border ${isLong ? 'bg-bull/20 border-bull text-bull' : 'bg-bg-elevated border-border text-text-muted'}`}
            >LONG</button>
            <button
              type="button"
              aria-pressed={!isLong}
              onClick={() => setIsLong(false)}
              className={`flex-1 py-2 rounded text-sm font-mono border ${!isLong ? 'bg-bear/20 border-bear text-bear' : 'bg-bg-elevated border-border text-text-muted'}`}
            >SHORT</button>
          </div>
          <div>
            <label htmlFor={`${uid}-entry`} className={label}>Entry price ($)</label>
            <input id={`${uid}-entry`} type="number" value={entry} onChange={num(setEntry)} step="0.1" className={field} />
          </div>
          <div className="flex gap-4">
            <div className="flex-1">
              <label htmlFor={`${uid}-structure`} className={label}>Structure distance ($)</label>
              <input id={`${uid}-structure`} type="number" value={structure} min={0} onChange={num(setStructure)} step="0.1" className={field} />
            </div>
            <div className="flex-1">
              <label htmlFor={`${uid}-target`} className={label}>Target distance ($)</label>
              <input id={`${uid}-target`} type="number" value={target} min={0} onChange={num(setTarget)} step="0.1" className={field} />
            </div>
          </div>
          <div className="flex gap-4">
            <div className="flex-1">
              <label htmlFor={`${uid}-atr`} className={label}>ATR(14), entry TF ($)</label>
              <input id={`${uid}-atr`} type="number" value={atr} min={0} onChange={num(setAtr)} step="0.1" className={field} />
            </div>
            <div className="flex-1">
              <label htmlFor={`${uid}-mult`} className={label}>Buffer (× ATR)</label>
              <input id={`${uid}-mult`} type="number" value={bufferMult} min={0} onChange={num(setBufferMult)} step="0.1" className={field} />
            </div>
          </div>
          <div className="flex gap-4">
            <div className="flex-1">
              <label htmlFor={`${uid}-acct`} className={label}>Account ($)</label>
              <input id={`${uid}-acct`} type="number" value={acct} min={0} onChange={num(setAcct)} className={field} />
            </div>
            <div className="flex-1">
              <label htmlFor={`${uid}-risk`} className={label}>Risk (%)</label>
              <input id={`${uid}-risk`} type="number" value={riskPct} min={0} onChange={num(setRiskPct)} step="0.1" className={field} />
            </div>
            <div className="flex-1">
              <label htmlFor={`${uid}-minr`} className={label}>Min R</label>
              <input id={`${uid}-minr`} type="number" value={minR} min={0} onChange={num(setMinR)} step="0.5" className={field} />
            </div>
          </div>
        </div>

        <div
          className="w-full md:w-1/2 bg-bg-elevated border border-border rounded-lg p-5 flex flex-col justify-center gap-4"
          role="status"
          aria-live="polite"
        >
          <div className="flex justify-between items-center pb-3 border-b border-dashed border-border">
            <span className="text-sm text-text-muted">Stop price</span>
            <span className="text-xl font-mono font-bold text-text">{stopPrice.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center pb-3 border-b border-dashed border-border">
            <span className="text-sm text-text-muted">Stop distance</span>
            <span className="text-lg font-mono font-bold text-text">
              ${stopDist.toFixed(2)} ({stopPips.toFixed(0)} pips)
            </span>
          </div>
          <div className="flex justify-between items-center pb-3 border-b border-dashed border-border">
            <span className="text-sm text-text-muted">Target price / R</span>
            <span className="text-lg font-mono font-bold text-text">
              {targetPrice.toFixed(2)} / {rToTarget.toFixed(2)}R
            </span>
          </div>
          <div className="flex justify-between items-center pb-3 border-b border-dashed border-border">
            <span className="text-sm text-text-muted">Risk amount</span>
            <span className="text-lg font-mono font-bold text-text">${riskAmt.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center pb-3 border-b border-dashed border-border">
            <span className="text-sm text-text-muted">Position size (lots)</span>
            <span className="text-2xl font-mono font-bold text-accent">{lots.toFixed(2)}</span>
          </div>
          <p
            className={`text-sm font-mono m-0 ${take ? 'text-text' : 'text-warn'}`}
          >
            {take
              ? `Take: target pays ${rToTarget.toFixed(2)}R, at or above your ${minR}R minimum.`
              : `Skip: target pays only ${rToTarget.toFixed(2)}R, below ${minR}R. Use a farther target or pass; do not tighten the stop.`}
          </p>
        </div>
      </div>
    </section>
  );
};
