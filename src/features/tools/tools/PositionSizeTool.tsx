import { useState } from 'react';
import { normalizePrice, normalizeStop, pipValue, positionRisk, type Direction } from '../../../shared/trading/risk.ts';
import { attempt, fixed, num, useCopy } from '../components/copy';
import { BudgetFields, CostsPanel, InstrumentPanel } from '../components/instrument';
import { exampleFor, useBudget, useCosts, useInstrument } from '../components/state';
import { ToolShell } from '../components/ToolShell';
import { DirectionToggle, FieldGrid, Headline, NumberField, Notice, Panel, Stats, ToolColumns } from '../components/ui';

export default function PositionSizeTool() {
  const { t } = useCopy();
  const [direction, setDirection] = useState<Direction>('long');
  const [entry, setEntry] = useState(() => exampleFor('XAU/USD', 'long').entry);
  const [stop, setStop] = useState(() => exampleFor('XAU/USD', 'long').stop);
  const budget = useBudget();
  const costs = useCosts();
  const instrument = useInstrument(symbol => { const next = exampleFor(symbol, direction); setEntry(next.entry); setStop(next.stop); });
  const { digits, account } = instrument;

  const changeDirection = (next: Direction) => {
    // Swap the example prices only while they are untouched; typed prices are never rewritten.
    const current = exampleFor(instrument.symbol, direction);
    if (entry === current.entry && stop === current.stop) setStop(exampleFor(instrument.symbol, next).stop);
    setDirection(next);
  };

  const outcome = attempt(t, () => {
    const i = instrument.instrument;
    const entryPrice = normalizePrice(num(entry), i.tickSize);
    const stopPrice = normalizeStop(num(stop), i.tickSize, direction);
    const costPerLot = costs.perLot(i);
    const amount = budget.amount();
    const result = positionRisk({ instrument: i, direction, entry: entryPrice, stop: stopPrice, budget: amount, costPerLot });
    return { ...result, amount, costPerLot, entryPrice, stopPrice, stopAdjusted: Math.abs(stopPrice - num(stop)) > 1e-9, pip: pipValue(i, result.volume).pip, units: result.volume * i.contractSize, minRisk: i.minVolume * result.riskPerLot, minVolume: i.minVolume, limited: result.rawVolume > i.maxVolume };
  });
  const r = outcome.value;

  return <ToolShell slug="position-size" assumptions={[
    t('Lots = risk budget ÷ (stop distance × units per lot × conversion rate + costs per lot), rounded down to the lot step.', 'Số lot = ngân sách rủi ro ÷ (khoảng cách dừng lỗ × đơn vị mỗi lot × tỷ giá + chi phí mỗi lot), làm tròn xuống theo bước lot.'),
    t('The stop is rounded to the tick away from the entry, never closer.', 'Điểm dừng được làm tròn theo tick ra xa giá vào, không bao giờ lại gần hơn.'),
    t('The loss shown is a model. Gaps and slippage beyond your allowance can make the real loss larger.', 'Mức lỗ hiển thị là mô hình. Giá nhảy cóc và trượt giá vượt dự phòng có thể làm lỗ thực lớn hơn.'),
    t('Margin is not risk: this sizes the loss at the stop and does not check whether your broker will accept the margin.', 'Ký quỹ không phải rủi ro: công cụ tính mức lỗ tại điểm dừng, không kiểm tra broker có chấp nhận ký quỹ hay không.'),
  ]}>
    <ToolColumns
      inputs={<>
        <InstrumentPanel state={instrument} />
        <Panel title={t('Trade', 'Lệnh')}>
          <div className="grid gap-3">
            <DirectionToggle value={direction} onChange={changeDirection} label={t('Direction', 'Chiều lệnh')} long={t('Long', 'Mua')} short={t('Short', 'Bán')} />
            <FieldGrid>
              <NumberField name="entry" label={t('Entry price', 'Giá vào')} value={entry} onChange={setEntry} hint={t('Example price, not a quote.', 'Giá ví dụ, không phải báo giá.')} />
              <NumberField name="stop" label={t('Stop-loss price', 'Giá dừng lỗ')} value={stop} onChange={setStop} />
              <BudgetFields state={budget} account={account} />
            </FieldGrid>
          </div>
        </Panel>
        <CostsPanel state={costs} account={account} />
      </>}
      results={outcome.error !== undefined || !r ? <Notice tone="error">{outcome.error}</Notice> : <>
        <Headline testId="volume" label={t('Position size', 'Khối lượng vị thế')} value={`${fixed(r.volume)} ${t('lots', 'lot')}`} sub={`${fixed(r.units)} ${t('units', 'đơn vị')}`} />
        {r.volume === 0 && <Notice tone="error">{t(`No trade at this budget: the smallest order, ${r.minVolume} lot, would risk ${fixed(r.minRisk)} ${account}.`, `Không vào lệnh với ngân sách này: lệnh nhỏ nhất ${r.minVolume} lot đã rủi ro ${fixed(r.minRisk)} ${account}.`)}</Notice>}
        {r.limited && <Notice>{t('Capped at the maximum lot per order, so the risk is below your budget.', 'Bị giới hạn bởi lot tối đa mỗi lệnh, nên rủi ro thấp hơn ngân sách.')}</Notice>}
        {r.stopAdjusted && <Notice tone="info">{t(`Stop rounded outward to ${r.stopPrice.toFixed(digits)} to match the tick size.`, `Điểm dừng được làm tròn ra ngoài thành ${r.stopPrice.toFixed(digits)} cho khớp bước giá.`)}</Notice>}
        <Panel>
          <Stats items={[
            { label: t('Risk budget', 'Ngân sách rủi ro'), value: `${fixed(r.amount)} ${account}`, testId: 'budget' },
            { label: t('Modeled loss at the stop', 'Lỗ mô hình tại điểm dừng'), value: `${fixed(r.risk)} ${account}`, testId: 'risk' },
            { label: t('of which costs', 'trong đó chi phí'), value: `${fixed(r.costPerLot * r.volume)} ${account}` },
            { label: t('Unused budget (lot rounding)', 'Ngân sách còn dư (do làm tròn lot)'), value: `${fixed(r.unusedBudget)} ${account}` },
            { label: t('Stop distance', 'Khoảng cách dừng lỗ'), value: `${r.distance.toFixed(digits)} · ${fixed(r.pips, 1)} pip · ${fixed(r.ticks, 0)} tick`, testId: 'distance' },
            { label: t('Value of one pip at this size', 'Giá trị một pip ở khối lượng này'), value: `${fixed(r.pip)} ${account}` },
          ]} />
        </Panel>
        {r.costPerLot === 0 && r.volume > 0 && <Notice tone="info">{t('Costs are set to zero.', 'Chi phí đang để bằng 0.')}</Notice>}
      </>}
    />
  </ToolShell>;
}
