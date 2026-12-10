import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { flattenNav } from '../../kb/content/nav';
import { toolCatalog, type ToolSlug } from '../catalog';
import { useCopy } from './copy';

export function ToolIcon({ path, className = 'h-5 w-5' }: { path: string; className?: string }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={path} /></svg>;
}

export function ToolShell({ slug, assumptions, children }: { slug: ToolSlug; assumptions: readonly ReactNode[]; children: ReactNode }) {
  const { lang, t } = useCopy();
  const tool = toolCatalog.find(entry => entry.slug === slug)!;
  const lessons = flattenNav().filter(item => tool.lessons.includes(item.path));
  return <main className="site-container py-6 sm:py-10">
    <nav aria-label={t('Breadcrumb', 'Đường dẫn')} className="mb-3 flex flex-wrap gap-2 font-mono text-[11px] text-text-muted">
      <Link to="/tools" className="text-text-muted no-underline hover:text-accent">{t('Trading Tools', 'Công cụ giao dịch')}</Link>
      <span aria-hidden="true">/</span><span aria-current="page" className="text-accent">{tool.name[lang]}</span>
    </nav>
    <header className="mb-5 flex items-start gap-3 sm:mb-7">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent/12 text-accent"><ToolIcon path={tool.icon} className="h-6 w-6" /></span>
      <div className="min-w-0">
        <h1 className="m-0 text-2xl font-semibold leading-tight tracking-[-.03em] sm:text-4xl">{tool.name[lang]}</h1>
        <p className="mb-0 mt-2 max-w-3xl text-sm leading-6 text-text-muted sm:text-base">{tool.summary[lang]}</p>
      </div>
    </header>
    {children}
    <div className="mt-8 grid gap-4 md:grid-cols-2">
      <section className="surface-card-flat p-4 sm:p-5">
        <h2 className="m-0 mb-3 text-sm font-semibold">{t('How it is calculated, and what it assumes', 'Cách tính và các giả định')}</h2>
        <ul className="m-0 list-disc space-y-1.5 pl-5 text-sm leading-6 text-text-muted">{assumptions.map((item, index) => <li key={index}>{item}</li>)}</ul>
      </section>
      <section className="surface-card-flat p-4 sm:p-5">
        <h2 className="m-0 mb-3 text-sm font-semibold">{t('Learn the reasoning', 'Học phần lý thuyết')}</h2>
        <ul className="m-0 list-none space-y-1 p-0 text-sm">{lessons.map(item => <li key={item.path}><Link to={item.path} className="inline-flex min-h-10 items-center text-accent">{item.label[lang]} →</Link></li>)}</ul>
        <h2 className="mb-2 mt-4 text-sm font-semibold">{t('Other tools', 'Công cụ khác')}</h2>
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">{toolCatalog.filter(entry => entry.slug !== slug).map(entry => <li key={entry.slug}><Link to={entry.path} className="inline-flex min-h-10 items-center rounded-lg border border-border px-3 text-xs text-text-muted no-underline hover:border-accent hover:text-accent">{entry.name[lang]}</Link></li>)}</ul>
      </section>
    </div>
    <p className="mb-0 mt-6 text-xs leading-5 text-text-muted">{t('Planning calculator for education. It uses only the numbers you type, has no live market data and cannot place orders. A stop-loss does not guarantee a maximum loss.', 'Công cụ lập kế hoạch cho mục đích học tập. Chỉ dùng số bạn nhập, không có dữ liệu thị trường trực tiếp và không thể đặt lệnh. Lệnh dừng lỗ không đảm bảo mức lỗ tối đa.')}</p>
  </main>;
}
