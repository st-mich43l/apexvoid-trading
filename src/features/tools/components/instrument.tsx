import { useCopy } from './copy';
import { symbols, type useBudget, type useCosts, type useInstrument } from './state';
import { FieldGrid, NumberField, Panel, SelectField } from './ui';

export function InstrumentPanel({ state }: { state: ReturnType<typeof useInstrument> }) {
  const { t } = useCopy();
  const { symbol, account, quote, spec, sameCurrency } = state;
  return <Panel title={t('Instrument', 'Sản phẩm')}>
    <FieldGrid>
      <SelectField name="symbol" label={t('Instrument', 'Sản phẩm')} value={symbol} onChange={state.chooseSymbol} options={symbols.map(value => ({ value, label: value === 'CUSTOM' ? t('Custom', 'Tùy chỉnh') : value }))} />
      <SelectField name="account" label={t('Account currency', 'Tiền tài khoản')} value={account} onChange={state.chooseAccount} options={['USD', 'EUR', 'GBP', 'JPY', 'AUD'].map(value => ({ value, label: value }))} />
      {!sameCurrency && <NumberField name="rate" label={t(`${quote} per 1 ${account}`, `Số ${quote} đổi 1 ${account}`)} value={state.rate} onChange={state.setRate} hint={t('Conversion rate: type the current one from your broker.', 'Tỷ giá quy đổi: nhập tỷ giá hiện tại từ broker.')} />}
    </FieldGrid>
    <details className="mt-3">
      <summary className="cursor-pointer py-2 text-xs font-medium text-accent">{t('Contract specification (check yours)', 'Thông số hợp đồng (hãy kiểm tra của bạn)')}</summary>
      <div className="mt-2">
        <FieldGrid columns={3}>
          <NumberField label={t('Units per lot', 'Đơn vị mỗi lot')} value={spec.contractSize} onChange={v => state.setSpec('contractSize', v)} />
          <NumberField label={t('Pip size', 'Kích thước pip')} value={spec.pipSize} onChange={v => state.setSpec('pipSize', v)} />
          <NumberField label={t('Tick size', 'Kích thước tick')} value={spec.tickSize} onChange={v => state.setSpec('tickSize', v)} />
          <NumberField label={t('Min lot per order', 'Lot tối thiểu mỗi lệnh')} value={spec.minVolume} onChange={v => state.setSpec('minVolume', v)} />
          <NumberField label={t('Max lot per order', 'Lot tối đa mỗi lệnh')} value={spec.maxVolume} onChange={v => state.setSpec('maxVolume', v)} />
          <NumberField label={t('Lot step', 'Bước lot')} value={spec.volumeStep} onChange={v => state.setSpec('volumeStep', v)} />
        </FieldGrid>
      </div>
      <p className="mb-0 mt-2 text-[11px] leading-4 text-text-muted">{t('Preset terms are illustrative. Brokers differ, so confirm them in your platform.', 'Thông số sẵn có chỉ để minh họa. Mỗi broker khác nhau, hãy xác nhận trên nền tảng của bạn.')}</p>
    </details>
  </Panel>;
}

export function BudgetFields({ state, account }: { state: ReturnType<typeof useBudget>; account: string }) {
  const { t } = useCopy();
  return <>
    <NumberField name="balance" label={t(`Account balance (${account})`, `Số dư tài khoản (${account})`)} value={state.balance} onChange={state.setBalance} />
    <NumberField name="riskPercent" label={t('Risk per trade (%)', 'Rủi ro mỗi lệnh (%)')} value={state.riskPercent} onChange={state.setRiskPercent} />
  </>;
}

export function CostsPanel({ state, account }: { state: ReturnType<typeof useCosts>; account: string }) {
  const { t } = useCopy();
  return <Panel title={t('Costs (round trip)', 'Chi phí (cả vòng lệnh)')}>
    <FieldGrid columns={3}>
      <NumberField name="spread" label={t('Spread (price)', 'Spread (theo giá)')} value={state.spread} onChange={state.setSpread} />
      <NumberField name="slippage" label={t('Slippage (price)', 'Trượt giá (theo giá)')} value={state.slippage} onChange={state.setSlippage} />
      <NumberField name="commission" label={t(`Commission per lot (${account})`, `Hoa hồng mỗi lot (${account})`)} value={state.commission} onChange={state.setCommission} />
    </FieldGrid>
    <p className="mb-0 mt-2 text-[11px] leading-4 text-text-muted">{t('Left at zero, the result understates what a stop-out costs. Slippage is an allowance, not a limit: a gap can cost more.', 'Nếu để bằng 0, kết quả thấp hơn chi phí thực khi dừng lỗ. Trượt giá chỉ là khoản dự phòng, không phải giới hạn: giá nhảy cóc có thể làm lỗ nhiều hơn.')}</p>
  </Panel>;
}
