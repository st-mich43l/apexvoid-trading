import { useState } from 'react';
import { expectancy, requiredWinRate } from '../../../shared/trading/risk.ts';
import { losingStreakProbability, simulateEquity } from '../../../shared/trading/simulate.ts';
import { attempt, fixed, num, percent, signed, useCopy } from '../components/copy';
import { PathsChart } from '../components/PathsChart';
import { ToolShell } from '../components/ToolShell';
import { DataTable, FieldGrid, Headline, NumberField, Notice, Panel, SmallButton, Stats, ToolColumns } from '../components/ui';

export default function ExpectancyTool() {
  const { t } = useCopy();
  const [fields, setFields] = useState({ win: '40', breakeven: '0', averageWin: '2.5', averageLoss: '1', breakevenResult: '0', costs: '0.05', trades: '100', risk: '1' });
  const [seed, setSeed] = useState(1);
  const set = (key: keyof typeof fields) => (value: string) => setFields(current => ({ ...current, [key]: value }));

  const outcome = attempt(t, () => {
    const win = num(fields.win) / 100, breakeven = num(fields.breakeven) / 100, loss = 1 - win - breakeven;
    const averageWin = num(fields.averageWin), averageLoss = num(fields.averageLoss), costs = num(fields.costs), breakevenResult = num(fields.breakevenResult);
    const safeLoss = Math.abs(loss) < 1e-10 ? 0 : loss;
    const result = expectancy(win, safeLoss, breakeven, averageWin, averageLoss, costs, breakevenResult);
    const trades = num(fields.trades);
    if (!Number.isInteger(trades) || trades < 1 || trades > 2000) throw new Error('Invalid trade count');
    const simulation = simulateEquity({ winRate: win, breakevenRate: breakeven, averageWinR: averageWin, averageLossR: averageLoss, breakevenR: breakevenResult, costR: costs, riskFraction: num(fields.risk) / 100, trades, paths: 1000, seed, drawdownThreshold: 0.2 });
    return { ...result, loss: safeLoss, trades, simulation, required: requiredWinRate(averageWin, averageLoss, costs, breakeven, breakevenResult), streaks: [5, 7, 10].map(length => [length, losingStreakProbability(safeLoss, length, trades)] as const) };
  });
  const r = outcome.value;

  return <ToolShell slug="expectancy" assumptions={[
    t('Net expectancy = win% × average win − loss% × average loss + breakeven% × breakeven result − costs, all in R.', 'Kỳ vọng sau phí = %thắng × lãi trung bình − %thua × lỗ trung bình + %hòa × kết quả hòa − chi phí, tất cả tính bằng R.'),
    t('The simulation draws independent trades from one fixed distribution and risks a fixed share of current equity.', 'Mô phỏng rút các lệnh độc lập từ một phân phối cố định và rủi ro một tỷ lệ cố định của vốn hiện tại.'),
    t('Real trades cluster, markets change regime and your inputs are estimates. A positive past expectancy does not guarantee future profit.', 'Lệnh thực tế thường dồn cụm, thị trường đổi trạng thái và số bạn nhập chỉ là ước lượng. Kỳ vọng dương trong quá khứ không đảm bảo lợi nhuận tương lai.'),
  ]}>
    <ToolColumns
      inputs={<>
        <Panel title={t('Your trade record (in R)', 'Thống kê lệnh của bạn (tính bằng R)')}>
          <FieldGrid>
            <NumberField name="win" label={t('Win rate (%)', 'Tỷ lệ thắng (%)')} value={fields.win} onChange={set('win')} />
            <NumberField name="breakeven" label={t('Breakeven rate (%)', 'Tỷ lệ hòa (%)')} value={fields.breakeven} onChange={set('breakeven')} />
            <NumberField name="averageWin" label={t('Average win (R)', 'Lãi trung bình (R)')} value={fields.averageWin} onChange={set('averageWin')} />
            <NumberField name="averageLoss" label={t('Average loss (R)', 'Lỗ trung bình (R)')} value={fields.averageLoss} onChange={set('averageLoss')} />
            <NumberField name="costs" label={t('Cost per trade (R)', 'Chi phí mỗi lệnh (R)')} value={fields.costs} onChange={set('costs')} hint={t('Use 0 if your averages are already net.', 'Nhập 0 nếu số trung bình đã trừ chi phí.')} />
            <NumberField name="breakevenResult" label={t('Breakeven trade result (R)', 'Kết quả lệnh hòa (R)')} value={fields.breakevenResult} onChange={set('breakevenResult')} min={-10} />
          </FieldGrid>
        </Panel>
        <Panel title={t('Simulation', 'Mô phỏng')}>
          <div className="grid gap-3">
            <FieldGrid>
              <NumberField name="trades" label={t('Trades per path', 'Số lệnh mỗi đường')} value={fields.trades} onChange={set('trades')} />
              <NumberField name="risk" label={t('Risk per trade (%)', 'Rủi ro mỗi lệnh (%)')} value={fields.risk} onChange={set('risk')} />
            </FieldGrid>
            <SmallButton onClick={() => setSeed(value => value + 1)}>↻ {t(`New random paths (seed ${seed})`, `Tạo đường ngẫu nhiên mới (seed ${seed})`)}</SmallButton>
          </div>
        </Panel>
      </>}
      results={outcome.error !== undefined || !r ? <Notice tone="error">{outcome.error}</Notice> : <>
        <Headline testId="expectancy" label={t('Net expectancy per trade', 'Kỳ vọng sau phí mỗi lệnh')} value={`${signed(r.net)}R`} sub={`${t('Gross', 'Trước phí')} ${signed(r.gross)}R · ${t('loss rate', 'tỷ lệ thua')} ${percent(r.loss)}`} />
        {r.net <= 0 && <Notice>{t('At these inputs the record does not cover its losses and costs.', 'Với các số này, kết quả không bù được lỗ và chi phí.')}</Notice>}
        <Panel>
          <Stats items={[
            { label: t('Win rate needed to break even', 'Tỷ lệ thắng cần để hòa vốn'), value: r.required === null ? t('not reachable', 'không thể đạt') : percent(r.required), testId: 'required-win-rate' },
            { label: t(`Average total over ${r.trades} trades`, `Tổng trung bình sau ${r.trades} lệnh`), value: `${signed(r.net * r.trades, 1)}R` },
          ]} />
        </Panel>
        <Panel title={t('1,000 simulated paths', '1.000 đường mô phỏng')}>
          <PathsChart samples={r.simulation.samples} start={1} label={t('Twelve simulated equity paths', 'Mười hai đường vốn mô phỏng')} top={t('Equity (start = dashed line), 12 sample paths', 'Vốn (mốc đầu = đường đứt), 12 đường mẫu')} bottom={t('Trade 1 → last trade. Dashed paths end below the start.', 'Lệnh đầu → lệnh cuối. Đường đứt nét kết thúc dưới mức đầu.')} />
          <Stats items={[
            { label: t('Median ending equity', 'Vốn cuối trung vị'), value: `${signed((r.simulation.final.p50 - 1) * 100, 1)}%` },
            { label: t('5th to 95th percentile', 'Phân vị 5 đến 95'), value: `${signed((r.simulation.final.p5 - 1) * 100, 1)}% … ${signed((r.simulation.final.p95 - 1) * 100, 1)}%` },
            { label: t('Paths ending below the start', 'Đường kết thúc dưới vốn đầu'), value: percent(r.simulation.losingShare) },
            { label: t('Median maximum drawdown', 'Sụt giảm tối đa trung vị'), value: percent(r.simulation.maxDrawdown.p50) },
          ]} />
        </Panel>
        <Panel title={t('Chance of at least one losing streak', 'Xác suất có ít nhất một chuỗi thua')}>
          <DataTable caption={t('Losing streak probabilities', 'Xác suất chuỗi thua')} headers={[t('Streak', 'Chuỗi'), t(`In ${fixed(r.trades, 0)} trades`, `Trong ${fixed(r.trades, 0)} lệnh`)]} rows={r.streaks.map(([length, probability]) => [t(`${length} or more losses`, `từ ${length} lệnh thua`), percent(probability)])} />
        </Panel>
      </>}
    />
  </ToolShell>;
}
