import { useState, useMemo, type FC } from 'react';
import { entryLadder } from '../../../shared/trading/risk.ts';

export const ScaleInPlanner: FC = () => {
  const [acct, setAcct] = useState(10000);
  const [riskPct, setRiskPct] = useState(1.0);
  const [zoneA, setZoneA] = useState(2350.0);
  const [zoneB, setZoneB] = useState(2340.0);
  const [rungs, setRungs] = useState(4);
  const [stop, setStop] = useState(2335.0);
  const [cv, setCv] = useState(100);
  const [distMode, setDistMode] = useState<'equal_lots' | 'equal_risk'>('equal_lots');

  const riskCap = acct * (riskPct / 100);
  
  const top = Math.max(zoneA, zoneB);
  const bottom = Math.min(zoneA, zoneB);
  
  const isInside = stop >= bottom && stop <= top;
  const isLong = stop < bottom;
  
  const invalid = isInside || !Number.isInteger(rungs) || rungs < 2 || rungs > 10 || cv <= 0 || zoneA === zoneB;

  // Same engine as /tools/entry-zone: each rung rounds down to the 0.01 lot step.
  const results = useMemo(() => {
    if (invalid) return null;

    const entries = [];
    const step = (top - bottom) / (rungs - 1);
    
    // Sort entries depending on long/short
    // For long, we enter as price drops from top to bottom
    // For short, we enter as price rises from bottom to top
    for (let i = 0; i < rungs; i++) {
      const p = isLong ? top - (step * i) : bottom + (step * i);
      entries.push(p);
    }

    try {
      const ladder = entryLadder({
        instrument: { contractSize: cv, pipSize: 0.1, tickSize: 0.01, minVolume: 0.01, maxVolume: 100, volumeStep: 0.01, quoteToAccount: 1 },
        direction: isLong ? 'long' : 'short', entries, stop, budget: riskCap, costPerLot: 0,
        allocation: distMode === 'equal_lots' ? 'equal-volume' : 'equal-risk',
      });
      return {
        rungsData: ladder.legs.map(leg => ({ price: leg.entry, lots: leg.volume, risk: leg.risk, cumLots: leg.cumulativeVolume, cumRisk: leg.cumulativeRisk, pips: Math.abs(leg.entry - stop) * 10 })),
        totalLots: ladder.totalVolume,
        totalRisk: ladder.totalRisk,
        weightedEntry: ladder.weightedEntry,
        executable: ladder.executable,
      };
    } catch {
      return null;
    }
  }, [top, bottom, rungs, stop, cv, riskCap, distMode, invalid, isLong]);

  const bad = results === null;

  return (
    <div className="w-full bg-bg-surface border border-border rounded-lg p-6 my-6">
      <div className="mb-6">
        <h3 className="text-lg font-bold text-text m-0">Laddered Limit Entries Planner</h3>
        <p className="text-sm text-text-muted mt-1">
          Total risk = Σ (lots × distance to stop × contract value), counting every rung that fills. Refuse setups where the stop is inside the zone. Distances use the KB gold convention (1 pip = 0.10).
        </p>
      </div>
      
      <div className="flex flex-col md:flex-row gap-6">
        <div className="w-full md:w-1/2 flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-text-muted uppercase mb-1">Account ($)</label>
              <input type="number" value={acct} onChange={(e) => setAcct(Number(e.target.value))} step="100" className="w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text font-mono focus:border-accent outline-none" />
            </div>
            <div>
              <label className="block text-xs font-mono text-text-muted uppercase mb-1">Risk (%)</label>
              <input type="number" value={riskPct} onChange={(e) => setRiskPct(Number(e.target.value))} step="0.1" className="w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text font-mono focus:border-accent outline-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-text-muted uppercase mb-1">Zone Bound 1</label>
              <input type="number" value={zoneA} onChange={(e) => setZoneA(Number(e.target.value))} step="0.1" className="w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text font-mono focus:border-accent outline-none" />
            </div>
            <div>
              <label className="block text-xs font-mono text-text-muted uppercase mb-1">Zone Bound 2</label>
              <input type="number" value={zoneB} onChange={(e) => setZoneB(Number(e.target.value))} step="0.1" className="w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text font-mono focus:border-accent outline-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-text-muted uppercase mb-1">Rungs (Entries)</label>
              <input type="number" value={rungs} onChange={(e) => setRungs(Number(e.target.value))} min="2" max="10" step="1" className="w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text font-mono focus:border-accent outline-none" />
            </div>
            <div>
              <label className="block text-xs font-mono text-text-muted uppercase mb-1">Stop Loss</label>
              <input type="number" value={stop} onChange={(e) => setStop(Number(e.target.value))} step="0.1" className="w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text font-mono focus:border-accent outline-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-text-muted uppercase mb-1">Contract Value</label>
              <input type="number" value={cv} onChange={(e) => setCv(Number(e.target.value))} step="1" className="w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text font-mono focus:border-accent outline-none" />
            </div>
            <div>
              <label className="block text-xs font-mono text-text-muted uppercase mb-1">Distribution</label>
              <select value={distMode} onChange={(e) => setDistMode(e.target.value as any)} className="w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text font-mono focus:border-accent outline-none">
                <option value="equal_lots">Equal Lots</option>
                <option value="equal_risk">Equal Risk</option>
              </select>
            </div>
          </div>
        </div>
        
        <div className="w-full md:w-1/2 flex flex-col justify-between">
          <div className="bg-bg-elevated border border-border rounded-lg p-5">
            <div className="flex justify-between items-baseline py-2 border-b border-dashed border-border">
              <span className="text-xs text-text-muted">Risk Cap ({riskPct}%)</span>
              <span className="text-sm font-mono font-bold">${riskCap.toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</span>
            </div>
            
            <div className="flex justify-between items-baseline py-2 border-b border-dashed border-border">
              <span className="text-xs text-text-muted">Direction</span>
              <span className="text-sm font-mono font-bold text-accent">{bad ? '—' : (isLong ? 'LONG' : 'SHORT')}</span>
            </div>

            <div className="flex justify-between items-baseline py-2 border-b border-dashed border-border">
              <span className="text-xs text-text-muted">Weighted Avg Entry</span>
              <span className="text-sm font-mono font-bold text-accent">{!results || results.weightedEntry === null ? '—' : results.weightedEntry.toFixed(2)}</span>
            </div>
            
            <div className="flex justify-between items-baseline py-3 border-b border-dashed border-border">
              <span className="text-xs text-text-muted">Total Position Size</span>
              <span className="text-base font-mono font-bold text-accent">{bad || !results ? '—' : `${results.totalLots.toFixed(2)} lots`}</span>
            </div>

            <div className="mt-4">
              <span className="text-xs text-text-muted font-mono uppercase">Ladder Breakdown</span>
              <div className="mt-2 text-xs font-mono w-full text-left">
                {bad || !results ? (
                  <div className="text-warn py-2">{isInside ? '⚠ Stop loss cannot be inside the entry zone.' : '⚠ Invalid configuration.'}</div>
                ) : (
                  <div className="overflow-x-auto"><table className="w-full whitespace-nowrap">
                    <thead>
                      <tr className="border-b border-border text-text-muted">
                        <th className="font-normal text-left py-1">Price</th>
                        <th className="font-normal text-right py-1">To stop (pips)</th>
                        <th className="font-normal text-right py-1">Lots</th>
                        <th className="font-normal text-right py-1">Risk ($)</th>
                        <th className="font-normal text-right py-1">Filled to here: lots</th>
                        <th className="font-normal text-right py-1">Filled to here: risk ($)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.rungsData.map((r, idx) => (
                        <tr key={idx} className="border-b border-dashed border-border/50">
                          <td className="py-1">{r.price.toFixed(2)}</td>
                          <td className="text-right py-1">{r.pips.toFixed(0)}</td>
                          <td className="text-right py-1">{r.lots.toFixed(2)}</td>
                          <td className="text-right py-1">{r.risk.toFixed(2)}</td>
                          <td className="text-right py-1">{r.cumLots.toFixed(2)}</td>
                          <td className="text-right py-1">{r.cumRisk.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="mt-2 text-text-muted">All rungs filled: risk ${results.totalRisk.toFixed(2)} of the ${riskCap.toFixed(2)} cap (lots round down).</p>
                  {!results.executable && <p className="mt-1 text-warn">⚠ A rung is below the 0.01 lot minimum, so this ladder cannot be placed as planned.</p>}
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <div className="mt-4 border-l-2 border-accent bg-accent/5 p-3 rounded-r text-sm text-text-muted leading-relaxed">
            <b className="text-xs font-mono text-accent uppercase tracking-wider block mb-1">Ladder Math</b>
            {distMode === 'equal_lots' 
              ? "Equal lots on every rung. Rungs further from the stop carry more risk. If only the front rung fills, your realised position is one rung of the plan and your realised risk is that rung's risk, not the full cap."
              : "Equal risk per rung. Lot size grows toward the stop, which lowers the weighted average entry but concentrates size at the deep end. If price reverses after the first rung only, you hold a small position."}
          </div>
        </div>
      </div>
    </div>
  );
};
