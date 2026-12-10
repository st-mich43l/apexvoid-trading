import type { ReactNode } from 'react';
import { PageNavigation } from '../components/PageNavigation';
import { Link, useLocation } from 'react-router-dom';
import { flattenNav, formatSectionLabel, navigation } from '../content/nav';
import { useLanguage } from '../../../shared/hooks/useLanguage';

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
  return (
    <article className="prose">
      <nav aria-label={lang === 'vi' ? 'Đường dẫn' : 'Breadcrumb'} className="mb-6 flex flex-wrap items-center gap-2 font-mono text-[11px] text-text-muted not-prose">
        <Link to="/knowledge-base" className="text-text-muted no-underline hover:text-accent">{lang === 'vi' ? 'Kiến thức' : 'Knowledge Base'}</Link>
        {section && <><span aria-hidden="true">/</span><span>{formatSectionLabel(section.label[lang])}</span></>}
        {current && <><span aria-hidden="true">/</span><span aria-current="page" className="text-accent">{current.label[lang]}</span></>}
        {!current && category && <span>{category}</span>}
      </nav>
      {children}
      <PageNavigation />
    </article>
  );
}
