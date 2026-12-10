import { useState } from 'react';
import { positionRisk, type Direction } from '../../../shared/trading/risk.ts';
import { riskReward } from '../../../shared/trading/reward.ts';
import { attempt, fixed, num, percent, signed, useCopy } from '../components/copy';
import { BudgetFields, CostsPanel, InstrumentPanel } from '../components/instrument';
import { exampleFor, useBudget, useCosts, useInstrument } from '../components/state';
import { ToolShell } from '../components/ToolShell';
import { DataTable, DirectionToggle, FieldGrid, Headline, NumberField, Notice, Panel, SmallButton, ToolColumns } from '../components/ui';

function example(symbol: string, direction: Direction) {
  const base = exampleFor(symbol, direction);
  const entry = Number(base.entry), step = entry - Number(base.stop);
  const digits = base.entry.split('.')[1]?.length ?? 0;
  const price = (r: number) => (entry + r * step).toFixed(digits);
  return { entry: base.entry, stop: base.stop, targets: [{ price: price(1), share: '50' }, { price: price(3), share: '50' }] };
}

export default function RiskRewardTool() {
  const { t } = useCopy();
  const [direction, setDirection] = useState<Direction>('long');
  const [fields, setFields] = useState(() => example('XAU/USD', 'long'));
  const budget = useBudget();
  const costs = useCosts();
  const instrument = useInstrument(symbol => setFields(example(symbol, direction)));
  const { digits, account } = instrument;
  const setTarget = (index: number, key: 'price' | 'share', value: string) => setFields(current => ({ ...current, targets: current.targets.map((target, i) => (i === index ? { ...target, [key]: value } : target)) }));

  const changeDirection = (next: Direction) => {
    if (JSON.stringify(fields) === JSON.stringify(example(instrument.symbol, direction))) setFields(example(instrument.symbol, next));
    setDirection(next);
  };

  const outcome = attempt(t, () => {
    const i = instrument.instrument;
    const costPerLot = costs.perLot(i);
    const plan = riskReward({ instrument: i, direction, entry: num(fields.entry), stop: num(fields.stop), costPerLot, targets: fields.targets.map(target => ({ price: num(target.price), share: num(target.share) / 100 })) });
    const amount = budget.amount();
    const size = positionRisk({ instrument: i, direction, entry: plan.entry, stop: plan.stop, budget: amount, costPerLot });
    return { plan, size };
  });
  const r = outcome.value;
  const outcomeName = (filled: number, total: number) => filled === 0 ? t('Stopped before any target', 'Dừng lỗ trước mọi mục tiêu') : filled === total ? t('Every target fills', 'Mọi mục tiêu đều khớp') : t(`${filled} target(s), then stopped`, `${filled} mục tiêu, rồi dừng lỗ`);

  return <ToolShell slug="risk-reward" assumptions={[
    t('Gross R = distance to target ÷ distance to stop.', 'R trước phí = khoảng cách tới mục tiêu ÷ khoảng cách tới điểm dừng.'),
    t('Net R charges spread, slippage and commission once, and counts 1R as the full loss at the stop including those costs.', 'R sau phí tính spread, trượt giá và hoa hồng một lần, và coi 1R là toàn bộ khoản lỗ tại điểm dừng gồm cả các chi phí đó.'),
    t('Partial scenarios assume the stop is not moved after a target fills.', 'Các kịch bản chốt một phần giả định không dời điểm dừng sau khi mục tiêu khớp.'),
    t('The breakeven win rate treats each trade as either every target or the full stop. Reaching it is arithmetic, not evidence that a setup has that win rate.', 'Tỷ lệ thắng hòa vốn coi mỗi lệnh hoặc đạt mọi mục tiêu hoặc chạm dừng lỗ. Đó chỉ là phép tính, không chứng minh thiết lập đạt được tỷ lệ đó.'),
  ]}>
    <ToolColumns
      inputs={<>
        <InstrumentPanel state={instrument} />
        <Panel title={t('Entry, stop and targets', 'Giá vào, dừng lỗ và mục tiêu')}>
          <div className="grid gap-3">
            <DirectionToggle value={direction} onChange={changeDirection} label={t('Direction', 'Chiều lệnh')} long={t('Long', 'Mua')} short={t('Short', 'Bán')} />
            <FieldGrid>
              <NumberField name="entry" label={t('Entry price', 'Giá vào')} value={fields.entry} onChange={v => setFields(c => ({ ...c, entry: v }))} hint={t('Example price, not a quote.', 'Giá ví dụ, không phải báo giá.')} />
              <NumberField name="stop" label={t('Stop-loss price', 'Giá dừng lỗ')} value={fields.stop} onChange={v => setFields(c => ({ ...c, stop: v }))} />
            </FieldGrid>
            {fields.targets.map((target, index) => <div key={index} className="grid grid-cols-[minmax(0,1fr)_minmax(0,.7fr)_auto] items-end gap-2">
              <NumberField name={`target-${index}`} label={t(`Target ${index + 1} price`, `Giá mục tiêu ${index + 1}`)} value={target.price} onChange={v => setTarget(index, 'price', v)} />
              <NumberField name={`share-${index}`} label={t('Close (%)', 'Chốt (%)')} value={target.share} onChange={v => setTarget(index, 'share', v)} />
              <SmallButton label={t(`Remove target ${index + 1}`, `Xóa mục tiêu ${index + 1}`)} disabled={fields.targets.length === 1} onClick={() => setFields(c => ({ ...c, targets: c.targets.filter((_, i) => i !== index) }))}>✕</SmallButton>
            </div>)}
            <SmallButton disabled={fields.targets.length >= 4} onClick={() => setFields(c => ({ ...c, targets: [...c.targets, { price: '', share: '' }] }))}>+ {t('Add target', 'Thêm mục tiêu')}</SmallButton>
          </div>
        </Panel>
        <CostsPanel state={costs} account={account} />
        <Panel title={t('Size, for money figures', 'Khối lượng, để quy ra tiền')}><FieldGrid><BudgetFields state={budget} account={account} /></FieldGrid></Panel>
      </>}
      results={outcome.error !== undefined || !r ? <Notice tone="error">{outcome.error}</Notice> : <>
        <Headline testId="net-r" label={t('Net reward to risk if every target fills', 'Lợi nhuận / rủi ro sau phí nếu mọi mục tiêu khớp')} value={`${fixed(r.plan.blended.netR)}R`}
          sub={`${t('Gross', 'Trước phí')} ${fixed(r.plan.blended.grossR)}R · ${r.plan.blended.breakevenNet === null ? t('cannot break even after costs', 'không thể hòa vốn sau phí') : `${t('breakeven win rate', 'tỷ lệ thắng hòa vốn')} ${percent(r.plan.blended.breakevenNet)}`}`} />
        {r.plan.stopAdjusted && <Notice tone="info">{t(`Stop rounded outward to ${r.plan.stop.toFixed(digits)}.`, `Điểm dừng được làm tròn ra ngoài thành ${r.plan.stop.toFixed(digits)}.`)}</Notice>}
        <Panel title={t('Geometry', 'Hình học lệnh')}>
          <div className="flex h-8 w-full overflow-hidden rounded-lg font-mono text-[11px] font-semibold" role="img" aria-label={t(`Risk 1 to reward ${fixed(r.plan.blended.grossR)}`, `Rủi ro 1, lợi nhuận ${fixed(r.plan.blended.grossR)}`)}>
            <span className="grid min-w-10 place-items-center bg-bear/25 text-bear" style={{ flexGrow: 1, flexBasis: 0 }}>1R</span>
            <span className="grid min-w-10 place-items-center bg-bull/25 text-bull" style={{ flexGrow: Math.max(r.plan.blended.grossR, 0), flexBasis: 0 }}>{fixed(r.plan.blended.grossR, 1)}R</span>
          </div>
          <p className="mb-0 mt-2 text-[11px] text-text-muted">{t('Left: risk to the stop. Right: blended reward.', 'Trái: rủi ro tới điểm dừng. Phải: lợi nhuận trung bình theo tỷ trọng.')}</p>
        </Panel>
        <Panel title={t('Each target', 'Từng mục tiêu')}>
          <DataTable caption={t('Reward to risk for each target', 'Lợi nhuận / rủi ro từng mục tiêu')} headers={[t('Price', 'Giá'), t('Close', 'Chốt'), t('Gross R', 'R trước phí'), t('Net R', 'R sau phí'), t('Breakeven', 'Hòa vốn')]}
            rows={r.plan.targets.map(target => [target.price.toFixed(digits), percent(target.share, 0), fixed(target.grossR), fixed(target.netR), target.breakevenNet === null ? '—' : percent(target.breakevenNet)])} />
        </Panel>
        <Panel title={t('What can happen with an unchanged stop', 'Các kết cục khi giữ nguyên điểm dừng')}>
          <DataTable caption={t('Outcomes by number of targets filled', 'Kết cục theo số mục tiêu khớp')} headers={[t('Outcome', 'Kết cục'), t('Net R', 'R sau phí'), t(`Result (${account})`, `Kết quả (${account})`)]}
            rows={r.plan.scenarios.map(s => [outcomeName(s.filled, r.plan.targets.length), signed(s.netR), signed(s.netR * r.size.risk)])} />
          <p className="mb-0 mt-2 text-[11px] text-text-muted">{t(`Money figures use ${fixed(r.size.volume)} lots. Closing part of that size may not be possible in your broker's lot steps.`, `Số tiền tính với ${fixed(r.size.volume)} lot. Broker có thể không cho chốt một phần đúng tỷ trọng do bước lot.`)}</p>
        </Panel>
      </>}
    />
  </ToolShell>;
}
