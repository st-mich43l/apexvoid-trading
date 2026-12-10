import { Link } from 'react-router-dom';
import { ToolIcon } from '../components/ToolShell';
import { useCopy } from '../components/copy';
import { toolCatalog, toolGroups } from '../catalog';

export default function ToolkitPage() {
  const { lang, t } = useCopy();
  return <div className="site-shell"><main>
    <section className="border-b border-border bg-bg-surface/60">
      <div className="site-container py-8 sm:py-14">
        <p className="eyebrow">{t('TRADING TOOLKIT', 'BỘ CÔNG CỤ GIAO DỊCH')}</p>
        <h1 className="mt-3 max-w-3xl text-[clamp(2rem,5.4vw,3.6rem)] font-semibold leading-[1.1] tracking-[-.045em]">{t('Work out the risk before you take the trade.', 'Tính rủi ro trước khi vào lệnh.')}</h1>
        <p className="mb-0 mt-4 max-w-2xl text-sm leading-6 text-text-muted sm:text-lg sm:leading-8">{t('Eight calculators for XAU/USD and forex: size, entries, stops, reward, sessions and the arithmetic of losing. They use your numbers, not live quotes, and they never place orders.', 'Tám công cụ tính toán cho XAU/USD và forex: khối lượng, điểm vào, điểm dừng, lợi nhuận, phiên giao dịch và toán học của thua lỗ. Dùng số bạn nhập, không phải báo giá trực tiếp, và không đặt lệnh.')}</p>
      </div>
    </section>
    <div className="site-container py-8 sm:py-12">
      {toolGroups.map(group => <section key={group.id} className="mb-8" aria-labelledby={`group-${group.id}`}>
        <h2 id={`group-${group.id}`} className="mb-3 text-lg font-semibold tracking-[-.02em]">{group.name[lang]}</h2>
        <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 xl:grid-cols-4">
          {toolCatalog.filter(tool => tool.group === group.id).map(tool => <li key={tool.slug} className="min-w-0">
            <Link to={tool.path} className="surface-card group flex h-full min-w-0 flex-col p-4 no-underline transition-all hover:-translate-y-0.5 hover:border-accent/60 sm:p-5">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent/12 text-accent"><ToolIcon path={tool.icon} className="h-6 w-6" /></span>
              <span className="mt-4 text-base font-semibold leading-snug text-text group-hover:text-accent">{tool.name[lang]}</span>
              <span className="mt-2 text-sm leading-6 text-text-muted">{tool.summary[lang]}</span>
              <span className="mt-auto pt-3 text-xs font-semibold text-accent">{t('Open tool', 'Mở công cụ')} →</span>
            </Link>
          </li>)}
        </ul>
      </section>)}
      <p className="mb-0 text-xs leading-5 text-text-muted">{t('Educational planning aids, not financial advice. Results are only as good as the inputs and the stated assumptions.', 'Công cụ hỗ trợ lập kế hoạch cho mục đích học tập, không phải lời khuyên tài chính. Kết quả chỉ đúng trong phạm vi số liệu nhập và các giả định đã nêu.')}</p>
    </div>
  </main></div>;
}
