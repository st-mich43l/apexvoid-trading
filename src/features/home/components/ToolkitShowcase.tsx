import { Link } from 'react-router-dom';
import { positionRisk } from '../../../shared/trading/risk.ts';
import { instrumentPresets } from '../../../shared/trading/instruments.ts';
import { toolCatalog } from '../../tools/catalog';
import { ToolIcon } from '../../tools/components/ToolShell';

// A worked example computed by the same engine the tools use, not a screenshot or a live quote.
const example = positionRisk({ instrument: instrumentPresets[0], direction: 'long', entry: 2340, stop: 2337, budget: 100, costPerLot: 0 });

export function ToolkitShowcase({ vi }: { vi: boolean }) {
  const lang = vi ? 'vi' : 'en';
  const rows = [
    [vi ? 'Tài khoản · rủi ro' : 'Account · risk', '$10,000 · 1%'],
    [vi ? 'Giá vào → dừng lỗ' : 'Entry → stop', '2340.00 → 2337.00'],
    [vi ? 'Lỗ mô hình' : 'Modeled loss', `$${example.risk.toFixed(2)}`],
  ];
  return <article className="ecosystem-toolkit surface-card overflow-hidden border-sky/40 xl:col-span-2" data-testid="toolkit-showcase">
    <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[1.15fr_.85fr] lg:items-center">
      <div className="min-w-0">
        <span className="inline-flex items-center gap-2 rounded-full border border-sky/40 bg-sky/10 px-3 py-1.5 text-xs font-medium text-sky"><span className="h-1.5 w-1.5 rounded-full bg-sky" />{vi ? 'MỚI · CÔNG CỤ' : 'NEW · TOOLKIT'}</span>
        <h3 className="mb-0 mt-4 text-2xl font-semibold tracking-[-.03em] sm:text-3xl">{vi ? 'Trading Tools — tính trước khi vào lệnh' : 'Trading Tools — plan before you click'}</h3>
        <p className="mb-0 mt-2 max-w-xl text-sm leading-6 text-text-muted">{vi ? 'Tám công cụ cho XAU/USD và forex, dùng chung một bộ phép tính với các bài học.' : 'Eight calculators for XAU/USD and forex, sharing one calculation engine with the lessons.'}</p>
        <ul className="m-0 mt-4 grid list-none grid-cols-1 gap-2 p-0 min-[440px]:grid-cols-2">
          {toolCatalog.map(tool => <li key={tool.slug} className="min-w-0"><Link to={tool.path} className="flex min-h-11 items-center gap-2 rounded-lg border border-border bg-bg-elevated/60 px-3 py-1.5 text-xs font-medium leading-4 text-text no-underline hover:border-sky"><ToolIcon path={tool.icon} className="h-4 w-4 shrink-0 text-sky" />{tool.name[lang]}</Link></li>)}
        </ul>
        <Link to="/tools" className="button-primary mt-5 w-full sm:w-auto">{vi ? 'Mở Trading Tools' : 'Open Trading Tools'} <span aria-hidden="true">→</span></Link>
      </div>
      <div className="min-w-0 rounded-2xl border border-border bg-bg-base/70 p-4 font-mono sm:p-5">
        <div className="flex items-center justify-between gap-2 text-[11px] text-text-muted"><span>XAU/USD</span><span>{vi ? 'VÍ DỤ MINH HỌA' : 'WORKED EXAMPLE'}</span></div>
        <dl className="m-0 mt-3 divide-y divide-border text-xs">{rows.map(([label, value]) => <div key={label} className="flex flex-wrap justify-between gap-x-3 py-2"><dt className="text-text-muted">{label}</dt><dd className="m-0 text-text">{value}</dd></div>)}</dl>
        <div className="mt-3 rounded-xl border border-accent/40 bg-accent/8 p-3"><p className="m-0 text-[11px] text-text-muted">{vi ? 'Khối lượng vị thế' : 'Position size'}</p><p className="m-0 text-3xl font-semibold text-accent">{example.volume.toFixed(2)} <span className="text-sm">{vi ? 'lot' : 'lots'}</span></p></div>
      </div>
    </div>
  </article>;
}
