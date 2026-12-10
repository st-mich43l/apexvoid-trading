import { useState } from 'react';
import { pipValue } from '../../../shared/trading/risk.ts';
import { attempt, fixed, num, signed, useCopy } from '../components/copy';
import { InstrumentPanel } from '../components/instrument';
import { useInstrument } from '../components/state';
import { ToolShell } from '../components/ToolShell';
import { DataTable, FieldGrid, Headline, NumberField, Notice, Panel, Stats, ToolColumns } from '../components/ui';

export default function PipValueTool() {
  const { t } = useCopy();
  const [volume, setVolume] = useState('1');
  const [pips, setPips] = useState('30');
  const instrument = useInstrument();
  const { account, quote } = instrument;
  const outcome = attempt(t, () => {
    const i = instrument.instrument;
    const lots = num(volume), move = num(pips);
    if (!Number.isFinite(move)) throw new Error('Invalid price');
    const value = pipValue(i, lots);
    return { ...value, move, pipsPerTick: i.tickSize / i.pipSize, price: move * i.pipSize, table: [0.01, 0.1, 1].map(size => ({ size, ...pipValue(i, size) })) };
  });
  const r = outcome.value;

  return <ToolShell slug="pip-value" assumptions={[
    t('Pip value = pip size × units per lot × lots, then converted to your account currency.', 'Giá trị pip = kích thước pip × đơn vị mỗi lot × số lot, rồi đổi sang tiền tài khoản.'),
    t('This site writes XAU/USD with 1 pip = 0.10. Other brokers and educators use 0.01 or 1.00, so compare in price terms.', 'Trang này quy ước XAU/USD 1 pip = 0.10. Broker và người dạy khác có thể dùng 0.01 hoặc 1.00, nên hãy so sánh theo giá.'),
    t('The conversion rate is the one you type. It changes while a position is open.', 'Tỷ giá quy đổi là số bạn nhập. Nó thay đổi trong lúc lệnh đang mở.'),
  ]}>
    <ToolColumns
      inputs={<>
        <InstrumentPanel state={instrument} />
        <Panel title={t('Size and move', 'Khối lượng và biến động')}>
          <FieldGrid>
            <NumberField name="volume" label={t('Lots', 'Số lot')} value={volume} onChange={setVolume} />
            <NumberField name="move" label={t('Price move (pips, may be negative)', 'Giá thay đổi (pip, có thể âm)')} value={pips} onChange={setPips} min={-100000} />
          </FieldGrid>
        </Panel>
      </>}
      results={outcome.error !== undefined || !r ? <Notice tone="error">{outcome.error}</Notice> : <>
        <Headline testId="pip-value" label={t('Value of one pip', 'Giá trị một pip')} value={`${fixed(r.pip)} ${account}`} sub={`${fixed(r.units, 0)} ${t('units', 'đơn vị')}`} />
        <Panel>
          <Stats items={[
            { label: t('Value of one tick', 'Giá trị một tick'), value: `${fixed(r.tick, 4)} ${account}`, testId: 'tick-value' },
            ...(instrument.sameCurrency ? [] : [{ label: t(`One pip in ${quote}`, `Một pip tính bằng ${quote}`), value: `${fixed(r.pipQuote)} ${quote}` }]),
            { label: t(`Result of ${r.move} pips (long)`, `Kết quả của ${r.move} pip (lệnh mua)`), value: `${signed(r.pip * r.move)} ${account}`, testId: 'move-value' },
            { label: t('The same move in price', 'Cùng biến động tính theo giá'), value: signed(r.price, instrument.digits) },
          ]} />
        </Panel>
        <Panel title={t('By lot size', 'Theo khối lượng')}>
          <DataTable caption={t('Pip and tick value by lot size', 'Giá trị pip và tick theo lot')} headers={[t('Lots', 'Lot'), t(`1 pip (${account})`, `1 pip (${account})`), t(`1 tick (${account})`, `1 tick (${account})`)]} rows={r.table.map(row => [row.size, fixed(row.pip), fixed(row.tick, 4)])} />
        </Panel>
      </>}
    />
  </ToolShell>;
}
