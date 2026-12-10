import { useState, type FC } from 'react';
import { pipValue, positionRisk } from '../../../shared/trading/risk.ts';
import { useLanguage } from '../../../shared/hooks/useLanguage';

const COPY = {
  en: { title: 'Position Size Calculator', lead: 'Choose the amount at risk, then let the stop distance decide the size. Spread, commission and slippage are not included here.', balance: 'Account balance ($)', riskPer: 'Risk per trade', instrument: 'Instrument', gold: 'Gold / XAU-USD (100 oz per lot)', custom: 'Custom (enter value/point)', cv: 'Contract value per 1.00 move ($)', entry: 'Entry price', atrMode: 'ATR Mode (Auto-calculate Stop)', stop: 'Stop-loss price', multiple: 'Multiple', autoStop: 'Auto-Stop', atRisk: 'Amount at risk', distance: 'Price risk (stop distance)', pips: 'Stop in pips (1 pip = $0.10)', size: 'Position size', lots: 'lots', loss: 'Loss at stop, lots rounded down', units: '= units', perPip: 'Value per pip', invalid: '⚠ Check the inputs: prices and account must be above zero, and the stop must differ from the entry.', none: '⚠ The budget is below the 0.01 lot minimum: no trade.', why: 'Why percentage risk', whyBody: 'A fixed percentage makes the money at risk shrink as the account shrinks. It does not cap the loss if the market gaps past the stop.' },
  vi: { title: 'Máy tính khối lượng vị thế', lead: 'Chọn số tiền rủi ro, rồi để khoảng cách stop quyết định khối lượng. Chưa gồm spread, phí và trượt giá.', balance: 'Số dư tài khoản ($)', riskPer: 'Rủi ro mỗi lệnh', instrument: 'Sản phẩm', gold: 'Vàng / XAU-USD (100 oz mỗi lot)', custom: 'Tùy chỉnh (nhập giá trị mỗi điểm)', cv: 'Giá trị hợp đồng khi giá đi 1.00 ($)', entry: 'Giá vào', atrMode: 'Chế độ ATR (tự tính stop)', stop: 'Giá stop-loss', multiple: 'Hệ số', autoStop: 'Stop tự tính', atRisk: 'Số tiền rủi ro', distance: 'Rủi ro giá (khoảng cách stop)', pips: 'Stop theo pip (1 pip = $0.10)', size: 'Khối lượng', lots: 'lot', loss: 'Lỗ tại stop, lot làm tròn xuống', units: '= đơn vị', perPip: 'Giá trị mỗi pip', invalid: '⚠ Kiểm tra số liệu: giá và tài khoản phải lớn hơn 0, và stop phải khác giá vào.', none: '⚠ Ngân sách thấp hơn mức tối thiểu 0.01 lot: không vào lệnh.', why: 'Vì sao dùng phần trăm', whyBody: 'Tỷ lệ cố định khiến số tiền rủi ro giảm theo khi tài khoản giảm. Nó không giới hạn được khoản lỗ nếu giá nhảy qua stop.' },
} as const;

export const PositionSizer: FC = () => {
  const { lang } = useLanguage();
  const t = COPY[lang];
  const [acct, setAcct] = useState(10000);
  const [riskPct, setRiskPct] = useState(1.0);
  const [inst, setInst] = useState('100');
  const [cv, setCv] = useState(100);
  const [entry, setEntry] = useState(2340.0);
  const [stop, setStop] = useState(2337.0);

  // ATR Mode
  const [atrMode, setAtrMode] = useState(false);
  const [atr, setAtr] = useState(2.5);
  const [atrMult, setAtrMult] = useState(1.5);
  const [isLong, setIsLong] = useState(true);
  const isGold = inst === '100';
  const activeCv = isGold ? 100 : cv;
  const riskAmt = acct * (riskPct / 100);
  const activeStop = atrMode ? (isLong ? entry - (atr * atrMult) : entry + (atr * atrMult)) : stop;
  const pr = Math.abs(entry - activeStop);
  // Same engine as /tools/position-size: lots are rounded down to the 0.01 step so the loss never exceeds the budget.
  const instrument = { contractSize: activeCv, pipSize: 0.1, tickSize: 0.01, minVolume: 0.01, maxVolume: 100, volumeStep: 0.01, quoteToAccount: 1 };
  let sized: ReturnType<typeof positionRisk> | null = null;
  try {
    sized = positionRisk({ instrument, direction: activeStop < entry ? 'long' : 'short', entry, stop: activeStop, budget: riskAmt, costPerLot: 0 });
  } catch {
    sized = null;
  }
  const bad = sized === null;
  const lots = sized?.volume ?? 0;
  const pips = isGold ? pr / 0.10 : 0;
  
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
          <div>
            <label className="block text-xs font-mono text-text-muted uppercase mb-1">{t.balance}</label>
            <input type="number" value={acct} onChange={(e) => setAcct(Number(e.target.value))} step="100" className="w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text font-mono focus:border-accent outline-none" />
          </div>
          <div>
            <label className="block text-xs font-mono text-text-muted uppercase mb-1">{t.riskPer}</label>
            <div className="flex items-center gap-3">
              <input type="range" value={riskPct} onChange={(e) => setRiskPct(Number(e.target.value))} min="0.1" max="3" step="0.1" className="flex-1 accent-accent" />
              <span className="text-sm font-mono text-accent w-12 text-right">{riskPct.toFixed(1)}%</span>
            </div>
          </div>
          <div>
            <label className="block text-xs font-mono text-text-muted uppercase mb-1">{t.instrument}</label>
            <select value={inst} onChange={(e) => setInst(e.target.value)} className="w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text font-mono focus:border-accent outline-none">
              <option value="100">{t.gold}</option>
              <option value="custom">{t.custom}</option>
            </select>
          </div>
          {!isGold && (
            <div>
              <label className="block text-xs font-mono text-text-muted uppercase mb-1">{t.cv}</label>
              <input type="number" value={cv} onChange={(e) => setCv(Number(e.target.value))} step="1" className="w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text font-mono focus:border-accent outline-none" />
            </div>
          )}
          <div>
            <label className="block text-xs font-mono text-text-muted uppercase mb-1">{t.entry}</label>
            <input type="number" value={entry} onChange={(e) => setEntry(Number(e.target.value))} step="0.1" className="w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text font-mono focus:border-accent outline-none" />
          </div>
          
          <div className="flex items-center gap-2 mt-2">
            <input type="checkbox" id="atrMode" checked={atrMode} onChange={e => setAtrMode(e.target.checked)} className="accent-accent" />
            <label htmlFor="atrMode" className="text-xs font-mono text-text-muted uppercase cursor-pointer">{t.atrMode}</label>
          </div>

          {!atrMode ? (
            <div>
              <label className="block text-xs font-mono text-text-muted uppercase mb-1">{t.stop}</label>
              <input type="number" value={stop} onChange={(e) => setStop(Number(e.target.value))} step="0.1" className="w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text font-mono focus:border-accent outline-none" />
            </div>
          ) : (
            <div className="bg-bg-elevated border border-border rounded p-3 flex flex-col gap-3">
              <div className="flex gap-2">
                 <button onClick={() => setIsLong(true)} className={`flex-1 py-1 rounded text-xs font-mono border ${isLong ? 'bg-green-500/20 border-green-500 text-green-400' : 'border-border text-text-muted'}`}>LONG</button>
                 <button onClick={() => setIsLong(false)} className={`flex-1 py-1 rounded text-xs font-mono border ${!isLong ? 'bg-red-500/20 border-red-500 text-red-400' : 'border-border text-text-muted'}`}>SHORT</button>
              </div>
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="block text-xs font-mono text-text-muted uppercase mb-1">ATR</label>
                  <input type="number" value={atr} onChange={e => setAtr(Number(e.target.value))} step="0.1" className="w-full bg-bg-panel border border-border rounded px-2 py-1 text-text font-mono focus:border-accent outline-none" />
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-mono text-text-muted uppercase mb-1">{t.multiple}</label>
                  <input type="number" value={atrMult} onChange={e => setAtrMult(Number(e.target.value))} step="0.1" className="w-full bg-bg-panel border border-border rounded px-2 py-1 text-text font-mono focus:border-accent outline-none" />
                </div>
              </div>
              <div className="text-xs font-mono text-text-muted">
                {t.autoStop}: <span className="text-accent">{activeStop.toFixed(2)}</span>
              </div>
            </div>
          )}
        </div>
        
        <div className="w-full md:w-1/2 flex flex-col justify-between">
          <div className="bg-bg-elevated border border-border rounded-lg p-5">
            <div className="flex justify-between items-baseline py-2 border-b border-dashed border-border">
              <span className="text-xs text-text-muted">{t.atRisk}</span>
              <span className="text-sm font-mono font-bold">${riskAmt.toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</span>
            </div>
            <div className="flex justify-between items-baseline py-2 border-b border-dashed border-border">
              <span className="text-xs text-text-muted">{t.distance}</span>
              <span className="text-sm font-mono font-bold">{pr.toFixed(2)}</span>
            </div>
            {isGold && (
              <div className="flex justify-between items-baseline py-2 border-b border-dashed border-border">
                <span className="text-xs text-text-muted">{t.pips}</span>
                <span className="text-sm font-mono font-bold">{Math.round(pips)}</span>
              </div>
            )}
            <div className="flex justify-between items-baseline py-3 border-b border-dashed border-border">
              <span className="text-xs text-text-muted">{t.size}</span>
              <span className="text-base font-mono font-bold text-accent">{bad ? '—' : `${lots.toFixed(2)} ${t.lots}`}</span>
            </div>
            <div className="flex justify-between items-baseline py-2 border-b border-dashed border-border">
              <span className="text-xs text-text-muted">{t.loss}</span>
              <span className="text-sm font-mono font-bold">{sized ? `$${sized.risk.toFixed(2)}` : '—'}</span>
            </div>
            {isGold && (
              <>
                <div className="flex justify-between items-baseline py-2 border-b border-dashed border-border">
                  <span className="text-xs text-text-muted">{t.units}</span>
                  <span className="text-sm font-mono font-bold">{bad ? '—' : `${(lots * 100).toFixed(1)} oz`}</span>
                </div>
                <div className="flex justify-between items-baseline py-2">
                  <span className="text-xs text-text-muted">{t.perPip}</span>
                  <span className="text-sm font-mono font-bold">{bad ? '—' : `$${pipValue(instrument, lots).pip.toFixed(2)}`}</span>
                </div>
              </>
            )}
          </div>
          {bad && <div className="text-xs font-mono text-warn mt-3">{t.invalid}</div>}
          {!bad && lots === 0 && <div className="text-xs font-mono text-warn mt-3">{t.none}</div>}
          
          <div className="mt-4 border-l-2 border-accent bg-accent/5 p-3 rounded-r text-sm text-text-muted leading-relaxed">
            <b className="text-xs font-mono text-accent uppercase tracking-wider block mb-1">{t.why}</b>
            {t.whyBody}
          </div>
        </div>
      </div>
    </div>
  );
};
