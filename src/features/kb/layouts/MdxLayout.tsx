import type { ReactNode } from 'react';
import { PageNavigation } from '../components/PageNavigation';
import { Link, useLocation } from 'react-router-dom';
import { flattenNav, formatSectionLabel, navigation } from '../content/nav';
import { useLanguage } from '../../../shared/hooks/useLanguage';
import { toolsForLesson } from '../../tools/catalog';

interface MdxLayoutProps {
  children: ReactNode;
}

/** Wraps MDX content with prose styling */
export function MdxLayout({ children }: MdxLayoutProps) {
  const location = useLocation();
  const { lang } = useLanguage();
  const current = flattenNav().find((item) => item.path === location.pathname);
  const category = location.pathname.split('/')[2];
  const section = navigation.find((entry) => entry.items.some((item) => item.path === location.pathname));
  const tools = toolsForLesson(location.pathname);
  return (
    <article className="prose">
      <nav aria-label={lang === 'vi' ? 'Đường dẫn' : 'Breadcrumb'} className="mb-6 flex flex-wrap items-center gap-2 font-mono text-[11px] text-text-muted not-prose">
        <Link to="/knowledge-base" className="text-text-muted no-underline hover:text-accent">{lang === 'vi' ? 'Kiến thức' : 'Knowledge Base'}</Link>
        {section && <><span aria-hidden="true">/</span><span>{formatSectionLabel(section.label[lang])}</span></>}
        {current && <><span aria-hidden="true">/</span><span aria-current="page" className="text-accent">{current.label[lang]}</span></>}
        {!current && category && <span>{category}</span>}
      </nav>
      {children}
      {tools.length > 0 && (
        <aside className="not-prose mt-8 rounded-xl border border-accent/30 bg-accent/5 p-4" aria-labelledby="lesson-tools">
          <h2 id="lesson-tools" className="not-prose m-0 border-0 p-0 text-sm font-semibold text-text">{lang === 'vi' ? 'Thực hành với công cụ' : 'Practise with the Trading Tools'}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {tools.map((tool) => <Link key={tool.slug} to={tool.path} className="inline-flex min-h-11 items-center rounded-lg border border-border bg-bg-surface px-3 text-sm font-medium text-text no-underline hover:border-accent">{tool.name[lang]} →</Link>)}
          </div>
        </aside>
      )}
      <PageNavigation />
    </article>
  );
}
