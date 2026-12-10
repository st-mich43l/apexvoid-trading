import { useState, useMemo, type FC } from 'react';
import { entryLadder } from '../../../shared/trading/risk.ts';
import { useLanguage } from '../../../shared/hooks/useLanguage';

const COPY = {
  en: { title: 'Laddered Limit Entries Planner', lead: 'Total risk = Σ (lots × distance to stop × contract value). The stop must sit outside the zone. 1 pip = 0.10 (gold convention).', account: 'Account ($)', risk: 'Risk (%)', zone1: 'Zone Bound 1', zone2: 'Zone Bound 2', rungs: 'Rungs (Entries)', stop: 'Stop Loss', cv: 'Contract Value', dist: 'Distribution', equalLots: 'Equal Lots', equalRisk: 'Equal Risk', cap: 'Planned risk cap', direction: 'Direction', avg: 'Weighted Avg Entry', total: 'Total Position Size', lots: 'lots', breakdown: 'Ladder Breakdown', inside: '⚠ Stop loss cannot be inside the entry zone.', invalid: '⚠ Invalid configuration.', price: 'Price', toStop: 'To stop (pips)', lotsCol: 'Lots', riskCol: 'Risk ($)', cumLots: 'Filled to here: lots', cumRisk: 'Filled to here: risk ($)', full: (risk: string, cap: string) => `All rungs filled: planned risk $${risk} of the $${cap} cap (lots round down, before costs and slippage).`, minimum: '⚠ A rung is below the 0.01 lot minimum, so this ladder cannot be placed as planned.', mathTitle: 'Read this before relying on partial fills', stopPath: 'Price must pass every rung to reach a stop beyond them, so a normal stop-out loses the full planned amount (more if the stop slips). The smaller "filled to here" figures apply only if you cancel the unfilled rungs and price then returns to the stop.', lotsNote: 'Equal lots: rungs further from the stop carry more risk.', riskNote: 'Equal risk: lot size grows toward the stop, which concentrates size at the deep end.' },
  vi: { title: 'Công cụ lập bậc thang lệnh limit', lead: 'Tổng rủi ro = Σ (lot × khoảng cách tới stop × giá trị hợp đồng). Stop phải nằm ngoài vùng. 1 pip = 0.10 (quy ước vàng).', account: 'Tài khoản ($)', risk: 'Rủi ro (%)', zone1: 'Mép vùng 1', zone2: 'Mép vùng 2', rungs: 'Số bậc (lệnh)', stop: 'Dừng lỗ', cv: 'Giá trị hợp đồng', dist: 'Cách chia', equalLots: 'Lot bằng nhau', equalRisk: 'Rủi ro bằng nhau', cap: 'Mức rủi ro kế hoạch', direction: 'Chiều lệnh', avg: 'Giá vào trung bình', total: 'Tổng khối lượng', lots: 'lot', breakdown: 'Chi tiết bậc thang', inside: '⚠ Stop không được nằm trong vùng vào lệnh.', invalid: '⚠ Cấu hình không hợp lệ.', price: 'Giá', toStop: 'Tới stop (pip)', lotsCol: 'Lot', riskCol: 'Rủi ro ($)', cumLots: 'Khớp đến đây: lot', cumRisk: 'Khớp đến đây: rủi ro ($)', full: (risk: string, cap: string) => `Khớp đủ mọi bậc: rủi ro kế hoạch $${risk} trên mức tối đa $${cap} (lot làm tròn xuống, chưa gồm chi phí và trượt giá).`, minimum: '⚠ Có bậc dưới mức tối thiểu 0.01 lot nên không thể đặt bậc thang này đúng kế hoạch.', mathTitle: 'Đọc trước khi trông vào khớp một phần', stopPath: 'Giá phải đi qua mọi bậc mới tới được stop nằm phía sau, nên một lần dính stop thông thường lỗ trọn số tiền kế hoạch (nhiều hơn nếu stop bị trượt). Các con số "khớp đến đây" nhỏ hơn chỉ đúng khi bạn đã hủy các bậc chưa khớp rồi giá quay lại stop.', lotsNote: 'Lot bằng nhau: bậc xa stop hơn gánh nhiều rủi ro hơn.', riskNote: 'Rủi ro bằng nhau: khối lượng tăng dần về phía stop, dồn kích thước vào đầu sâu.' },
} as const;

export const ScaleInPlanner: FC = () => {
  const { lang } = useLanguage();
  const t = COPY[lang];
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
        <h3 className="text-lg font-bold text-text m-0">{t.title}</h3>
        <p className="text-sm text-text-muted mt-1">
          {t.lead}
        </p>
      </div>
      
      <div className="flex flex-col md:flex-row gap-6">
        <div className="w-full md:w-1/2 flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-text-muted uppercase mb-1">{t.account}</label>
              <input type="number" value={acct} onChange={(e) => setAcct(Number(e.target.value))} step="100" className="w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text font-mono focus:border-accent outline-none" />
            </div>
            <div>
              <label className="block text-xs font-mono text-text-muted uppercase mb-1">{t.risk}</label>
              <input type="number" value={riskPct} onChange={(e) => setRiskPct(Number(e.target.value))} step="0.1" className="w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text font-mono focus:border-accent outline-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-text-muted uppercase mb-1">{t.zone1}</label>
              <input type="number" value={zoneA} onChange={(e) => setZoneA(Number(e.target.value))} step="0.1" className="w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text font-mono focus:border-accent outline-none" />
            </div>
            <div>
              <label className="block text-xs font-mono text-text-muted uppercase mb-1">{t.zone2}</label>
              <input type="number" value={zoneB} onChange={(e) => setZoneB(Number(e.target.value))} step="0.1" className="w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text font-mono focus:border-accent outline-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-text-muted uppercase mb-1">{t.rungs}</label>
              <input type="number" value={rungs} onChange={(e) => setRungs(Number(e.target.value))} min="2" max="10" step="1" className="w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text font-mono focus:border-accent outline-none" />
            </div>
            <div>
              <label className="block text-xs font-mono text-text-muted uppercase mb-1">{t.stop}</label>
              <input type="number" value={stop} onChange={(e) => setStop(Number(e.target.value))} step="0.1" className="w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text font-mono focus:border-accent outline-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-text-muted uppercase mb-1">{t.cv}</label>
              <input type="number" value={cv} onChange={(e) => setCv(Number(e.target.value))} step="1" className="w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text font-mono focus:border-accent outline-none" />
            </div>
            <div>
              <label className="block text-xs font-mono text-text-muted uppercase mb-1">{t.dist}</label>
              <select value={distMode} onChange={(e) => setDistMode(e.target.value as any)} className="w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text font-mono focus:border-accent outline-none">
                <option value="equal_lots">{t.equalLots}</option>
                <option value="equal_risk">{t.equalRisk}</option>
              </select>
            </div>
          </div>
        </div>
        
        <div className="w-full md:w-1/2 flex flex-col justify-between">
          <div className="bg-bg-elevated border border-border rounded-lg p-5">
            <div className="flex justify-between items-baseline py-2 border-b border-dashed border-border">
              <span className="text-xs text-text-muted">{t.cap} ({riskPct}%)</span>
              <span className="text-sm font-mono font-bold">${riskCap.toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</span>
            </div>
            
            <div className="flex justify-between items-baseline py-2 border-b border-dashed border-border">
              <span className="text-xs text-text-muted">{t.direction}</span>
              <span className="text-sm font-mono font-bold text-accent">{bad ? '—' : (isLong ? 'LONG' : 'SHORT')}</span>
            </div>

            <div className="flex justify-between items-baseline py-2 border-b border-dashed border-border">
              <span className="text-xs text-text-muted">{t.avg}</span>
              <span className="text-sm font-mono font-bold text-accent">{!results || results.weightedEntry === null ? '—' : results.weightedEntry.toFixed(2)}</span>
            </div>
            
            <div className="flex justify-between items-baseline py-3 border-b border-dashed border-border">
              <span className="text-xs text-text-muted">{t.total}</span>
              <span className="text-base font-mono font-bold text-accent">{bad || !results ? '—' : `${results.totalLots.toFixed(2)} ${t.lots}`}</span>
            </div>

            <div className="mt-4">
              <span className="text-xs text-text-muted font-mono uppercase">{t.breakdown}</span>
              <div className="mt-2 text-xs font-mono w-full text-left">
                {bad || !results ? (
                  <div className="text-warn py-2">{isInside ? t.inside : t.invalid}</div>
                ) : (
                  <div className="overflow-x-auto"><table className="w-full whitespace-nowrap">
                    <thead>
                      <tr className="border-b border-border text-text-muted">
                        <th className="font-normal text-left py-1">{t.price}</th>
                        <th className="font-normal text-right py-1">{t.toStop}</th>
                        <th className="font-normal text-right py-1">{t.lotsCol}</th>
                        <th className="font-normal text-right py-1">{t.riskCol}</th>
                        <th className="font-normal text-right py-1">{t.cumLots}</th>
                        <th className="font-normal text-right py-1">{t.cumRisk}</th>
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
                  <p className="mt-2 text-text-muted">{t.full(results.totalRisk.toFixed(2), riskCap.toFixed(2))}</p>
                  {!results.executable && <p className="mt-1 text-warn">{t.minimum}</p>}
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <div className="mt-4 border-l-2 border-accent bg-accent/5 p-3 rounded-r text-sm text-text-muted leading-relaxed">
            <b className="text-xs font-mono text-accent uppercase tracking-wider block mb-1">{t.mathTitle}</b>
            {t.stopPath} {distMode === 'equal_lots' ? t.lotsNote : t.riskNote}
          </div>
        </div>
      </div>
    </div>
  );
};
