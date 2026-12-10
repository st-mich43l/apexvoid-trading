import { useState } from 'react';
import type { Allocation, Direction } from '../../../shared/trading/risk.ts';
import { ladderPrices, planEntryZone } from '../../../shared/trading/planner.ts';
import { checkPolicy, policyProfiles, policySnapshot, type PolicyCheckId, type PolicyProfile } from '../../../shared/trading/policy.ts';
import { attempt, fixed, num, optional, percent, signed, useCopy } from '../components/copy';
import { BudgetFields, CostsPanel, InstrumentPanel } from '../components/instrument';
import { digitsFor, exampleFor, useBudget, useCosts, useInstrument } from '../components/state';
import { ToolShell } from '../components/ToolShell';
import { DataTable, DirectionToggle, FieldGrid, Headline, NumberField, Notice, Panel, SelectField, SmallButton, Stats, ToolColumns } from '../components/ui';

interface Leg { price: string; weight: string }

function example(symbol: string, direction: Direction) {
  const base = exampleFor(symbol, direction);
  const entry = Number(base.entry), risk = Math.abs(entry - Number(base.stop)), sign = direction === 'long' ? 1 : -1;
  const digits = Math.min(digitsFor(symbol), 4);
  // For XAU/USD this is the ladder 2343 / 2341.50 / 2340 with its stop at 2338.50 and target at 2349.
  const near = entry + sign * risk, far = entry, stop = entry - sign * risk / 2, target = entry + sign * risk * 3;
  const price = (value: number) => value.toFixed(digits);
  return {
    upper: price(Math.max(near, far)), lower: price(Math.min(near, far)), count: '3', stop: price(stop), target: price(target),
    legs: [near, (near + far) / 2, far].map(value => ({ price: price(value), weight: '1' })),
  };
}

function PriceLadder({ prices, stop, target, direction, digits, labels }: { prices: number[]; stop: number; target?: number; direction: Direction; digits: number; labels: { entry: string; stop: string; target: string; chart: string } }) {
  const rows = [
    ...prices.map((price, index) => ({ price, label: `${labels.entry} ${index + 1}`, tone: direction === 'long' ? 'bg-bull' : 'bg-bear' })),
    { price: stop, label: labels.stop, tone: 'bg-warn' },
    ...(target === undefined ? [] : [{ price: target, label: labels.target, tone: 'bg-ok' }]),
  ].sort((a, b) => b.price - a.price);
  const low = rows[rows.length - 1].price, span = rows[0].price - low || 1;
  return <figure className="m-0" aria-label={labels.chart}>
    <div className="relative h-3 w-full rounded-full bg-bg-elevated" aria-hidden="true">
      {rows.map((row, index) => <span key={index} className={`absolute top-0 h-3 w-1.5 -translate-x-1/2 rounded-full ${row.tone}`} style={{ left: `${1 + ((row.price - low) / span) * 98}%` }} />)}
    </div>
    <ul className="m-0 mt-3 list-none space-y-1 p-0 font-mono text-xs">
      {rows.map((row, index) => <li key={index} className="flex items-center gap-2"><span aria-hidden="true" className={`h-2.5 w-2.5 shrink-0 rounded-full ${row.tone}`} /><span className="text-text-muted">{row.label}</span><span className="ml-auto text-text">{row.price.toFixed(digits)}</span></li>)}
    </ul>
  </figure>;
}

export default function EntryZoneTool() {
  const { t } = useCopy();
  const [direction, setDirection] = useState<Direction>('long');
  const [fields, setFields] = useState(() => example('XAU/USD', 'long'));
  const [allocation, setAllocation] = useState<Allocation>('equal-volume');
  const [profileId, setProfileId] = useState<PolicyProfile['id'] | 'none'>('none');
  const [maxTotal, setMaxTotal] = useState('');
  const budget = useBudget();
  const costs = useCosts();
  const instrument = useInstrument(symbol => { setFields(example(symbol, direction)); if (symbol !== 'XAU/USD') setProfileId('none'); });
  const { digits, account, symbol } = instrument;
  const profile = profileId === 'none' || symbol !== 'XAU/USD' ? undefined : policyProfiles[profileId];
  const weighted = allocation === 'risk-weights' || allocation === 'volume-weights';
  const setLeg = (index: number, key: keyof Leg, value: string) => setFields(c => ({ ...c, legs: c.legs.map((leg, i) => (i === index ? { ...leg, [key]: value } : leg)) }));

  const changeDirection = (next: Direction) => {
    if (JSON.stringify(fields) === JSON.stringify(example(symbol, direction))) setFields(example(symbol, next));
    setDirection(next);
  };
  const generated = attempt(t, () => ladderPrices({ upper: num(fields.upper), lower: num(fields.lower), count: num(fields.count), direction, tickSize: instrument.instrument.tickSize }));
  const generate = () => { if (generated.value) setFields(c => ({ ...c, legs: generated.value.map(price => ({ price: price.toFixed(Math.min(digits, 4)), weight: '1' })) })); };

  const applyProfileSplit = () => {
    const split = profile?.split?.[fields.legs.length];
    if (!split) return;
    // Weights follow fill order: the first price to be reached gets the first share.
    const order = fields.legs.map((leg, index) => ({ index, price: num(leg.price) })).sort((a, b) => (b.price - a.price) * (direction === 'long' ? 1 : -1));
    setAllocation('volume-weights');
    setFields(c => ({ ...c, legs: c.legs.map((leg, index) => ({ ...leg, weight: String(Math.round(split[order.findIndex(o => o.index === index)] * 100)) })) }));
  };

  const outcome = attempt(t, () => {
    const i = instrument.instrument;
    const target = optional(fields.target);
    const entries = fields.legs.map(leg => num(leg.price));
    if (entries.some(price => !(price > 0))) throw new Error('Invalid price');
    const plan = planEntryZone({
      instrument: i, direction, entries, stop: num(fields.stop), target, budget: budget.amount(), costPerLot: costs.perLot(i), allocation,
      weights: weighted ? fields.legs.map(leg => num(leg.weight)) : undefined, maxTotalVolume: optional(maxTotal),
    });
    const checks = profile ? checkPolicy(profile, { entries: plan.legs.map(leg => leg.entry), stop: plan.stop, volumes: plan.legs.map(leg => leg.volume) }) : [];
    return { plan, checks, target, amount: budget.amount() };
  });
  const r = outcome.value;
  const dead = r?.plan.legs.map((leg, index) => (leg.executable ? 0 : index + 1)).filter(Boolean) ?? [];

  const checkName: Record<PolicyCheckId, string> = {
    'max-stop': t('Stop from the shallowest entry, at most (pips)', 'Dừng lỗ tính từ giá vào nông nhất, tối đa (pip)'),
    'min-stop': t('Stop from the shallowest entry, at least (pips)', 'Dừng lỗ tính từ giá vào nông nhất, tối thiểu (pip)'),
    'max-legs': t('Number of entry prices, at most', 'Số giá vào, tối đa'),
    spacing: t('Spacing between entries, at least (pips)', 'Khoảng cách giữa các giá vào, tối thiểu (pip)'),
    split: t('Volume split, shallowest first (%)', 'Tỷ trọng khối lượng, từ nông đến sâu (%)'),
  };

  return <ToolShell slug="entry-zone" assumptions={[
    t('Every leg shares one stop and the budget is sized on the full fill. Price must pass every leg to reach a stop beyond them, so a normal stop-out is the full-fill loss. A partial row applies only if you cancel the unfilled legs.', 'Mọi lệnh dùng chung một điểm dừng và ngân sách tính theo khớp toàn bộ. Giá phải đi qua mọi lệnh mới tới được điểm dừng phía sau, nên dính stop thông thường là lỗ khớp đủ. Dòng khớp một phần chỉ đúng khi bạn hủy các lệnh chưa khớp.'),
    t('Legs are filled in the order price reaches them. Each lot size is rounded down to the broker step.', 'Lệnh khớp theo thứ tự giá chạm tới. Khối lượng mỗi lệnh làm tròn xuống theo bước lot của broker.'),
    t('The per-order maximum limits one leg; the aggregate limit caps all legs together and scales them down.', 'Lot tối đa mỗi lệnh giới hạn từng lệnh; giới hạn tổng áp cho tất cả và thu nhỏ đồng đều.'),
    t('The stop is only ever rounded away from the entries. A rule that fails is reported, not fixed for you.', 'Điểm dừng chỉ được làm tròn ra xa giá vào. Quy tắc không đạt sẽ được báo, công cụ không tự sửa.'),
    t('Resting orders may fill partially, at a worse price, or not at all.', 'Lệnh chờ có thể khớp một phần, khớp giá xấu hơn, hoặc không khớp.'),
  ]}>
    <ToolColumns
      inputs={<>
        <InstrumentPanel state={instrument} />
        <Panel title={t('Zone and legs', 'Vùng và các lệnh')}>
          <div className="grid gap-3">
            <DirectionToggle value={direction} onChange={changeDirection} label={t('Direction', 'Chiều lệnh')} long={t('Long', 'Mua')} short={t('Short', 'Bán')} />
            <FieldGrid columns={3}>
              <NumberField name="upper" label={t('Zone upper', 'Cận trên vùng')} value={fields.upper} onChange={v => setFields(c => ({ ...c, upper: v }))} />
              <NumberField name="lower" label={t('Zone lower', 'Cận dưới vùng')} value={fields.lower} onChange={v => setFields(c => ({ ...c, lower: v }))} />
              <NumberField name="count" label={t('Legs', 'Số lệnh')} value={fields.count} onChange={v => setFields(c => ({ ...c, count: v }))} />
            </FieldGrid>
            <SmallButton onClick={generate} disabled={!generated.value}>{t('Fill evenly spaced prices from the zone', 'Tạo giá cách đều từ vùng')}</SmallButton>
            {generated.error !== undefined && <p className="m-0 text-xs text-warn">{generated.error}</p>}
            <SelectField name="allocation" label={t('Allocation', 'Cách phân bổ')} value={allocation} onChange={value => setAllocation(value as Allocation)} options={[
              { value: 'equal-volume', label: t('Equal volume', 'Khối lượng bằng nhau') },
              { value: 'equal-risk', label: t('Equal risk', 'Rủi ro bằng nhau') },
              { value: 'volume-weights', label: t('Custom volume weights', 'Trọng số khối lượng tùy chỉnh') },
              { value: 'risk-weights', label: t('Custom risk weights', 'Trọng số rủi ro tùy chỉnh') },
            ]} />
            {fields.legs.map((leg, index) => <div key={index} className={`grid items-end gap-2 ${weighted ? 'grid-cols-[minmax(0,1fr)_minmax(0,.6fr)_auto]' : 'grid-cols-[minmax(0,1fr)_auto]'}`}>
              <NumberField name={`leg-${index}`} label={t(`Entry price ${index + 1}`, `Giá vào ${index + 1}`)} value={leg.price} onChange={v => setLeg(index, 'price', v)} />
              {weighted && <NumberField name={`weight-${index}`} label={t('Weight', 'Trọng số')} value={leg.weight} onChange={v => setLeg(index, 'weight', v)} />}
              <SmallButton label={t(`Remove entry ${index + 1}`, `Xóa giá vào ${index + 1}`)} disabled={fields.legs.length === 1} onClick={() => setFields(c => ({ ...c, legs: c.legs.filter((_, i) => i !== index) }))}>✕</SmallButton>
            </div>)}
            <SmallButton disabled={fields.legs.length >= 10} onClick={() => setFields(c => ({ ...c, legs: [...c.legs, { price: '', weight: '1' }] }))}>+ {t('Add entry price', 'Thêm giá vào')}</SmallButton>
            <FieldGrid>
              <NumberField name="stop" label={t('Structural stop price', 'Giá dừng lỗ theo cấu trúc')} value={fields.stop} onChange={v => setFields(c => ({ ...c, stop: v }))} />
              <NumberField name="target" label={t('Target price (optional)', 'Giá mục tiêu (không bắt buộc)')} value={fields.target} onChange={v => setFields(c => ({ ...c, target: v }))} />
              <BudgetFields state={budget} account={account} />
              <NumberField name="maxTotal" label={t('Max lots in total (optional)', 'Tổng lot tối đa (không bắt buộc)')} value={maxTotal} onChange={setMaxTotal} />
            </FieldGrid>
          </div>
        </Panel>
        <CostsPanel state={costs} account={account} />
        <Panel title={t('ApexVoid policy profile (optional)', 'Bộ quy tắc ApexVoid (không bắt buộc)')}>
          {symbol !== 'XAU/USD' ? <p className="m-0 text-xs text-text-muted">{t('Profiles exist for XAU/USD only.', 'Chỉ có bộ quy tắc cho XAU/USD.')}</p> : <div className="grid gap-3">
            <SelectField name="profile" label={t('Profile', 'Bộ quy tắc')} value={profileId} onChange={value => setProfileId(value as PolicyProfile['id'] | 'none')} options={[
              { value: 'none', label: t('None', 'Không dùng') },
              { value: 'xau-standard', label: t('XAU/USD standard zone', 'XAU/USD vùng tiêu chuẩn') },
              { value: 'xau-m1-scalp', label: 'XAU/USD M1 scalp' },
            ]} />
            {profile?.split?.[fields.legs.length] && <SmallButton onClick={applyProfileSplit}>{t('Apply the profile volume split', 'Áp dụng tỷ trọng của bộ quy tắc')}</SmallButton>}
            <p className="m-0 text-[11px] leading-4 text-text-muted">{t(`ApexVoid conventions copied from the public bot configuration on ${policySnapshot.date}, not market rules. The bot's separate fixed-lot risk leg is not modeled.`, `Quy ước của ApexVoid chép từ cấu hình bot công khai ngày ${policySnapshot.date}, không phải quy luật thị trường. Công cụ không mô phỏng lệnh rủi ro lot cố định riêng của bot.`)} <a className="text-accent" href={policySnapshot.sources[0]} target="_blank" rel="noreferrer">{t('Source', 'Nguồn')} ↗</a></p>
          </div>}
        </Panel>
      </>}
      results={outcome.error !== undefined || !r ? <Notice tone="error">{outcome.error}</Notice> : <>
        <Headline testId="total-volume" label={t('Total size if every leg fills', 'Tổng khối lượng nếu khớp hết')} value={`${fixed(r.plan.totalVolume)} ${t('lots', 'lot')}`}
          sub={`${t('Modeled risk', 'Rủi ro mô hình')} ${fixed(r.plan.totalRisk)} / ${fixed(r.amount)} ${account}`} />
        {dead.length > 0
          ? <Notice tone="error">{t(`Not executable as planned: leg ${dead.join(', ')} is below the broker minimum. Use fewer legs, a bigger budget or another setup.`, `Kế hoạch không thực thi được: lệnh ${dead.join(', ')} thấp hơn mức tối thiểu của broker. Hãy giảm số lệnh, tăng ngân sách hoặc chọn thiết lập khác.`)}</Notice>
          : <Notice tone="ok">{t('Every leg meets the broker minimum.', 'Mọi lệnh đều đạt mức tối thiểu của broker.')}</Notice>}
        {r.plan.stopAdjusted && <Notice tone="info">{t(`Stop rounded outward to ${r.plan.stop.toFixed(digits)}; all risk figures use that price.`, `Điểm dừng làm tròn ra ngoài thành ${r.plan.stop.toFixed(digits)}; mọi con số rủi ro dùng giá này.`)}</Notice>}
        {r.plan.aggregateLimited && <Notice>{t('The aggregate lot limit applies, so every leg was scaled down.', 'Giới hạn tổng lot đã áp dụng nên mọi lệnh được thu nhỏ.')}</Notice>}
        {r.plan.legs.some(leg => leg.orderLimited) && <Notice>{t('At least one leg is capped at the per-order maximum.', 'Ít nhất một lệnh bị chặn bởi lot tối đa mỗi lệnh.')}</Notice>}
        <Panel>
          <Stats items={[
            { label: t('Weighted average entry (full fill)', 'Giá vào trung bình (khớp hết)'), value: r.plan.weightedEntry === null ? '—' : r.plan.weightedEntry.toFixed(digits), testId: 'weighted-entry' },
            { label: t('Stop used', 'Điểm dừng sử dụng'), value: r.plan.stop.toFixed(digits) },
            { label: t('Stop from the shallowest entry', 'Dừng lỗ tính từ giá vào nông nhất'), value: `${r.plan.stopDistance.toFixed(digits)} · ${fixed(r.plan.stopDistance / instrument.instrument.pipSize, 1)} pip` },
            { label: t('Estimated costs (full fill)', 'Chi phí ước tính (khớp hết)'), value: `${fixed(r.plan.totalCost)} ${account}` },
            { label: t('Unused budget', 'Ngân sách còn dư'), value: `${fixed(r.plan.unusedBudget)} ${account}` },
          ]} />
        </Panel>
        {profile && <Panel title={t('Profile checks', 'Kiểm tra theo bộ quy tắc')}>
          <div data-testid="policy">
            <DataTable caption={t('ApexVoid profile checks', 'Kiểm tra theo ApexVoid')} headers={[t('Rule', 'Quy tắc'), t('Plan', 'Kế hoạch'), t('Rule value', 'Mức quy định'), t('Result', 'Kết quả')]}
              rows={r.checks.map(check => [<span key="rule" className="whitespace-normal">{checkName[check.id]}</span>, check.actual, check.limit, check.pass ? <span key="pass" className="text-ok">✓ {t('Pass', 'Đạt')}</span> : <span key="fail" className="text-warn">⚠ {t('Fail', 'Không đạt')}</span>])} />
          </div>
        </Panel>}
        <Panel title={t('Legs', 'Các lệnh')}>
          <DataTable caption={t('Size and risk of each leg', 'Khối lượng và rủi ro từng lệnh')} headers={[t('Leg', 'Lệnh'), t('Entry', 'Giá vào'), t('Lots', 'Lot'), t(`Risk (${account})`, `Rủi ro (${account})`)]}
            rows={r.plan.legs.map((leg, index) => [index + 1, leg.entry.toFixed(digits), leg.executable ? fixed(leg.volume) : <span key="low" className="text-bear">{t('below min', 'dưới mức tối thiểu')}</span>, fixed(leg.risk)])} />
        </Panel>
        <Panel title={t('Partial fills: price turns after leg…', 'Khớp một phần: giá quay đầu sau lệnh…')}>
          <div data-testid="scenarios">
            <DataTable caption={t('Partial and full fill scenarios', 'Kịch bản khớp một phần và toàn bộ')} headers={[t('Filled', 'Đã khớp'), t('Lots', 'Lot'), t('Average', 'Trung bình'), t(`Loss at stop (${account})`, `Lỗ tại dừng (${account})`), t('Of budget', 'Trên ngân sách'), ...(r.target === undefined ? [] : [t(`At target (${account})`, `Tại mục tiêu (${account})`), 'R'])]}
              rows={r.plan.scenarios.map(s => [s.filledLegs === 1 ? '1' : `1–${s.filledLegs}`, fixed(s.volume), s.weightedEntry === null ? '—' : s.weightedEntry.toFixed(digits), fixed(s.risk), percent(s.budgetShare, 0), ...(r.target === undefined ? [] : [s.reward === null ? '—' : signed(s.reward), s.r === null ? '—' : fixed(s.r)])])} />
          </div>
        </Panel>
        <Panel title={t('Price ladder', 'Thang giá')}>
          <PriceLadder prices={r.plan.legs.map(leg => leg.entry)} stop={r.plan.stop} target={r.target} direction={direction} digits={digits}
            labels={{ entry: t('Entry', 'Vào'), stop: t('Stop', 'Dừng lỗ'), target: t('Target', 'Mục tiêu'), chart: t('Entries, stop and target on one price scale', 'Giá vào, dừng lỗ và mục tiêu trên cùng thang giá') }} />
        </Panel>
      </>}
    />
  </ToolShell>;
}
