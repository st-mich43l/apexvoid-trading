import { useState } from 'react';
import { normalizePrice, positionRisk, type Direction } from '../../../shared/trading/risk.ts';
import { riskReward } from '../../../shared/trading/reward.ts';
import { structuralStop } from '../../../shared/trading/stops.ts';
import { attempt, fixed, num, optional, useCopy } from '../components/copy';
import { BudgetFields, CostsPanel, InstrumentPanel } from '../components/instrument';
import { exampleFor, useBudget, useCosts, useInstrument } from '../components/state';
import { ToolShell } from '../components/ToolShell';
import { DirectionToggle, FieldGrid, Headline, NumberField, Notice, Panel, Stats, ToolColumns } from '../components/ui';

function example(symbol: string, direction: Direction) {
  const base = exampleFor(symbol, direction);
  const entry = Number(base.entry), sign = direction === 'long' ? 1 : -1, atr = Number(base.atr);
  const digits = base.entry.split('.')[1]?.length ?? 0;
  const price = (value: number) => value.toFixed(digits);
  return { entry: base.entry, structure: price(entry - sign * 0.8 * atr), target: price(entry + sign * 3.2 * atr), atr: base.atr };
}

export default function AtrStopTool() {
  const { t } = useCopy();
  const [direction, setDirection] = useState<Direction>('long');
  const [fields, setFields] = useState(() => ({ ...example('XAU/USD', 'long'), multiple: '0.5', minR: '2', maxPips: '' }));
  const set = (key: keyof typeof fields) => (value: string) => setFields(current => ({ ...current, [key]: value }));
  const budget = useBudget();
  const costs = useCosts();
  const instrument = useInstrument(symbol => setFields(current => ({ ...current, ...example(symbol, direction), maxPips: '' })));
  const { digits, account } = instrument;

  const changeDirection = (next: Direction) => {
    const current = example(instrument.symbol, direction);
    if (fields.entry === current.entry && fields.structure === current.structure && fields.target === current.target) setFields(value => ({ ...value, ...example(instrument.symbol, next) }));
    setDirection(next);
  };

  const outcome = attempt(t, () => {
    const i = instrument.instrument;
    const costPerLot = costs.perLot(i);
    const entry = normalizePrice(num(fields.entry), i.tickSize);
    const { buffer, stop } = structuralStop({ direction, structure: num(fields.structure), atr: num(fields.atr), multiple: num(fields.multiple), tickSize: i.tickSize });
    const amount = budget.amount();
    const size = positionRisk({ instrument: i, direction, entry, stop, budget: amount, costPerLot });
    const target = optional(fields.target);
    const reward = target === undefined ? undefined : riskReward({ instrument: i, direction, entry, stop, costPerLot, targets: [{ price: target, share: 1 }] }).blended;
    const atr = num(fields.atr);
    const maxPips = optional(fields.maxPips);
    const minR = optional(fields.minR);
    if (maxPips !== undefined && !(maxPips > 0)) throw new Error('Invalid stop limit');
    const failures: string[] = [];
    if (size.volume === 0) failures.push(t('The smallest order is larger than the risk budget.', 'Lệnh nhỏ nhất đã vượt ngân sách rủi ro.'));
    if (maxPips !== undefined && size.pips > maxPips + 1e-9) failures.push(t(`The structural stop is ${fixed(size.pips, 1)} pips, wider than your ${maxPips}-pip limit.`, `Điểm dừng cấu trúc rộng ${fixed(size.pips, 1)} pip, vượt giới hạn ${maxPips} pip của bạn.`));
    if (reward && minR !== undefined && reward.netR < minR - 1e-9) failures.push(t(`The target pays ${fixed(reward.netR)} net R, below your ${minR} minimum.`, `Mục tiêu chỉ trả ${fixed(reward.netR)} R sau chi phí, thấp hơn mức tối thiểu ${minR}.`));
    return { buffer, stop, size, reward, failures, atrMultiple: atr > 0 ? size.distance / atr : null, amount };
  });
  const r = outcome.value;

  return <ToolShell slug="atr-stop" assumptions={[
    t('Stop = structural invalidation price, moved further out by ATR × your multiple, then rounded outward to the tick.', 'Điểm dừng = giá vô hiệu theo cấu trúc, dời xa thêm ATR × hệ số, rồi làm tròn ra ngoài theo tick.'),
    t('You supply the ATR from your own chart, on the entry timeframe. ATR measures recent range; it does not predict the next one.', 'Bạn tự nhập ATR từ biểu đồ của mình, trên khung vào lệnh. ATR đo biên độ gần đây, không dự đoán biên độ kế tiếp.'),
    t('A failed check means skip or find a different setup. The tool never tightens the stop to make a trade pass.', 'Không đạt điều kiện nghĩa là bỏ qua hoặc tìm thiết lập khác. Công cụ không bao giờ siết điểm dừng để lệnh được thông qua.'),
  ]}>
    <ToolColumns
      inputs={<>
        <InstrumentPanel state={instrument} />
        <Panel title={t('Structure and volatility', 'Cấu trúc và biến động')}>
          <div className="grid gap-3">
            <DirectionToggle value={direction} onChange={changeDirection} label={t('Direction', 'Chiều lệnh')} long={t('Long', 'Mua')} short={t('Short', 'Bán')} />
            <FieldGrid>
              <NumberField name="entry" label={t('Entry price', 'Giá vào')} value={fields.entry} onChange={set('entry')} hint={t('Example price, not a quote.', 'Giá ví dụ, không phải báo giá.')} />
              <NumberField name="structure" label={t('Structural invalidation price', 'Giá vô hiệu theo cấu trúc')} value={fields.structure} onChange={set('structure')} />
              <NumberField name="atr" label={t('ATR (price)', 'ATR (theo giá)')} value={fields.atr} onChange={set('atr')} />
              <NumberField name="multiple" label={t('Buffer (× ATR)', 'Đệm (× ATR)')} value={fields.multiple} onChange={set('multiple')} />
              <NumberField name="target" label={t('Target price (optional)', 'Giá mục tiêu (không bắt buộc)')} value={fields.target} onChange={set('target')} />
              <NumberField name="minR" label={t('Minimum net R', 'R tối thiểu sau chi phí')} value={fields.minR} onChange={set('minR')} />
              <NumberField name="maxPips" label={t('Widest stop allowed, pips (optional)', 'Dừng lỗ rộng nhất, pip (không bắt buộc)')} value={fields.maxPips} onChange={set('maxPips')} />
              <BudgetFields state={budget} account={account} />
            </FieldGrid>
          </div>
        </Panel>
        <CostsPanel state={costs} account={account} />
      </>}
      results={outcome.error !== undefined || !r ? <Notice tone="error">{outcome.error}</Notice> : <>
        <Headline testId="stop-price" label={t('Stop price', 'Giá dừng lỗ')} value={r.stop.toFixed(digits)} sub={`${t('ATR buffer', 'Đệm ATR')}: ${r.buffer.toFixed(digits)}`} />
        {r.failures.length === 0
          ? <Notice tone="ok">{t('Passes your checks. That is not a prediction that the trade will work.', 'Đạt các điều kiện bạn đặt. Điều đó không có nghĩa là lệnh sẽ thắng.')}</Notice>
          : <Notice><strong>{t('Skip as planned.', 'Bỏ qua theo kế hoạch.')}</strong><ul className="m-0 list-disc pl-5">{r.failures.map(item => <li key={item}>{item}</li>)}</ul></Notice>}
        <Panel>
          <Stats items={[
            { label: t('Stop distance', 'Khoảng cách dừng lỗ'), value: `${r.size.distance.toFixed(digits)} · ${fixed(r.size.pips, 1)} pip`, testId: 'distance' },
            { label: t('Stop in ATR', 'Dừng lỗ tính theo ATR'), value: r.atrMultiple === null ? '—' : `${fixed(r.atrMultiple)} × ATR` },
            { label: t('Position size', 'Khối lượng vị thế'), value: `${fixed(r.size.volume)} ${t('lots', 'lot')}`, testId: 'volume' },
            { label: t('Modeled loss / budget', 'Lỗ mô hình / ngân sách'), value: `${fixed(r.size.risk)} / ${fixed(r.amount)} ${account}` },
            ...(r.reward ? [
              { label: t('Reward to risk, gross', 'Lợi nhuận / rủi ro, trước phí'), value: `${fixed(r.reward.grossR)}R` },
              { label: t('Reward to risk, net', 'Lợi nhuận / rủi ro, sau phí'), value: `${fixed(r.reward.netR)}R`, testId: 'net-r' },
            ] : []),
          ]} />
        </Panel>
      </>}
    />
  </ToolShell>;
}
