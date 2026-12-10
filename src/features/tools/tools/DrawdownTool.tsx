import { useState } from 'react';
import { recovery } from '../../../shared/trading/risk.ts';
import { equityAfterStreak, losingStreakProbability, simulateEquity } from '../../../shared/trading/simulate.ts';
import { attempt, fixed, num, percent, useCopy } from '../components/copy';
import { PathsChart } from '../components/PathsChart';
import { ToolShell } from '../components/ToolShell';
import { DataTable, FieldGrid, Headline, NumberField, Notice, Panel, SmallButton, Stats, ToolColumns } from '../components/ui';

const levels = [0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];

export default function DrawdownTool() {
  const { t } = useCopy();
  const [fields, setFields] = useState({ drawdown: '20', balance: '10000', risk: '1', win: '45', averageWin: '2', averageLoss: '1', trades: '200', threshold: '20' });
  const [seed, setSeed] = useState(1);
  const set = (key: keyof typeof fields) => (value: string) => setFields(current => ({ ...current, [key]: value }));

  const single = attempt(t, () => {
    const drawdown = num(fields.drawdown) / 100;
    return { drawdown, gain: recovery(drawdown) };
  });
  const outcome = attempt(t, () => {
    const balance = num(fields.balance);
    if (!(balance > 0)) throw new Error('Invalid balance');
    const risk = num(fields.risk) / 100, win = num(fields.win) / 100, trades = num(fields.trades);
    if (!Number.isInteger(trades) || trades < 1 || trades > 2000) throw new Error('Invalid trade count');
    const simulation = simulateEquity({ winRate: win, averageWinR: num(fields.averageWin), averageLossR: num(fields.averageLoss), riskFraction: risk, trades, paths: 2000, seed, drawdownThreshold: num(fields.threshold) / 100 });
    const streaks = [3, 5, 7, 10, 15].map(length => {
      const left = equityAfterStreak(risk, length);
      return { length, left, gain: recovery(1 - left), probability: losingStreakProbability(1 - win, length, trades) };
    });
    return { balance, trades, simulation, streaks, threshold: num(fields.threshold) / 100 };
  });
  const r = outcome.value;
  const gainText = (gain: number | null) => (gain === null ? t('impossible', 'không thể') : `+${percent(gain)}`);

  return <ToolShell slug="drawdown" assumptions={[
    t('Gain needed to recover = drawdown ÷ (1 − drawdown).', 'Mức lãi cần để phục hồi = sụt giảm ÷ (1 − sụt giảm).'),
    t('A streak of losses at a fixed share of current equity leaves (1 − risk)ⁿ of the account.', 'Chuỗi thua với tỷ lệ rủi ro cố định trên vốn hiện tại để lại (1 − rủi ro)ⁿ tài khoản.'),
    t('Streak odds and paths assume independent trades with a fixed win rate. Real results can be worse than any simulation of your own estimates.', 'Xác suất chuỗi và đường vốn giả định các lệnh độc lập, tỷ lệ thắng cố định. Kết quả thực có thể tệ hơn mọi mô phỏng từ ước lượng của bạn.'),
    t('Drawdown is measured from each path’s running peak. Gaps, fees on withdrawals and margin calls are not modeled.', 'Sụt giảm đo từ đỉnh gần nhất của mỗi đường. Không mô phỏng giá nhảy cóc, phí rút tiền hay call margin.'),
  ]}>
    <ToolColumns
      inputs={<>
        <Panel title={t('Recovery', 'Phục hồi')}><FieldGrid><NumberField name="drawdown" label={t('Drawdown (%)', 'Mức sụt giảm (%)')} value={fields.drawdown} onChange={set('drawdown')} /></FieldGrid></Panel>
        <Panel title={t('Account and edge', 'Tài khoản và lợi thế')}>
          <div className="grid gap-3">
            <FieldGrid>
              <NumberField name="balance" label={t('Starting balance', 'Số dư ban đầu')} value={fields.balance} onChange={set('balance')} />
              <NumberField name="risk" label={t('Risk per trade (%)', 'Rủi ro mỗi lệnh (%)')} value={fields.risk} onChange={set('risk')} />
              <NumberField name="win" label={t('Win rate (%)', 'Tỷ lệ thắng (%)')} value={fields.win} onChange={set('win')} />
              <NumberField name="averageWin" label={t('Average win (R)', 'Lãi trung bình (R)')} value={fields.averageWin} onChange={set('averageWin')} />
              <NumberField name="averageLoss" label={t('Average loss (R)', 'Lỗ trung bình (R)')} value={fields.averageLoss} onChange={set('averageLoss')} />
              <NumberField name="trades" label={t('Number of trades', 'Số lệnh')} value={fields.trades} onChange={set('trades')} />
              <NumberField name="threshold" label={t('Drawdown you cannot accept (%)', 'Mức sụt giảm không chấp nhận được (%)')} value={fields.threshold} onChange={set('threshold')} />
            </FieldGrid>
            <SmallButton onClick={() => setSeed(value => value + 1)}>↻ {t(`New random paths (seed ${seed})`, `Tạo đường ngẫu nhiên mới (seed ${seed})`)}</SmallButton>
          </div>
        </Panel>
      </>}
      results={<>
        {single.error !== undefined ? <Notice tone="error">{single.error}</Notice> : <Headline testId="recovery" label={t(`Gain needed to recover from ${fixed(single.value.drawdown * 100, 0)}%`, `Mức lãi cần để phục hồi sau khi giảm ${fixed(single.value.drawdown * 100, 0)}%`)} value={gainText(single.value.gain)} />}
        {outcome.error !== undefined || !r ? <Notice tone="error">{outcome.error}</Notice> : <>
          <Panel title={t('2,000 simulated paths', '2.000 đường mô phỏng')}>
            <PathsChart samples={r.simulation.samples.map(path => path.map(value => value * r.balance))} start={r.balance} label={t('Twelve simulated balance paths', 'Mười hai đường số dư mô phỏng')} top={t('Balance (start = dashed line), 12 sample paths', 'Số dư (mốc đầu = đường đứt), 12 đường mẫu')} bottom={t('Trade 1 → last trade. Dashed paths end below the start.', 'Lệnh đầu → lệnh cuối. Đường đứt nét kết thúc dưới mức đầu.')} />
            <Stats items={[
              { label: t(`Paths that fell ${percent(r.threshold, 0)} or more`, `Đường từng giảm từ ${percent(r.threshold, 0)}`), value: percent(r.simulation.thresholdShare), testId: 'threshold-share' },
              { label: t('Median maximum drawdown', 'Sụt giảm tối đa trung vị'), value: percent(r.simulation.maxDrawdown.p50) },
              { label: t('95th percentile maximum drawdown', 'Sụt giảm tối đa phân vị 95'), value: percent(r.simulation.maxDrawdown.p95) },
              { label: t('Median ending balance', 'Số dư cuối trung vị'), value: fixed(r.simulation.final.p50 * r.balance) },
              { label: t('5th percentile ending balance', 'Số dư cuối phân vị 5'), value: fixed(r.simulation.final.p5 * r.balance) },
            ]} />
          </Panel>
          <Panel title={t('Losing streaks at this risk', 'Chuỗi thua với mức rủi ro này')}>
            <DataTable caption={t('Effect and odds of losing streaks', 'Tác động và xác suất chuỗi thua')} headers={[t('Losses', 'Thua liên tiếp'), t('Balance left', 'Số dư còn'), t('Drawdown', 'Sụt giảm'), t('To recover', 'Cần lãi'), t(`Odds in ${r.trades}`, `Xác suất / ${r.trades}`)]}
              rows={r.streaks.map(s => [s.length, fixed(s.left * r.balance), percent(1 - s.left), gainText(s.gain), percent(s.probability)])} />
          </Panel>
        </>}
        <Panel title={t('Recovery table', 'Bảng phục hồi')}>
          <DataTable caption={t('Gain needed for each drawdown', 'Mức lãi cần cho từng mức sụt giảm')} headers={[t('Drawdown', 'Sụt giảm'), t('Gain needed', 'Cần lãi')]} rows={levels.map(level => [percent(level, 0), gainText(recovery(level))])} />
        </Panel>
      </>}
    />
  </ToolShell>;
}
