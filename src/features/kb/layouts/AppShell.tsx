import { useCallback, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PlatformFooter } from '../../../shared/components/PlatformFooter';
import { PlatformHeader } from '../../../shared/components/PlatformHeader';
import { useLanguage } from '../../../shared/hooks/useLanguage';
import { flattenNav, formatSectionLabel, navigation } from '../content/nav';
import { DonateDialog } from './DonateDialog';
import { SearchDialog } from './SearchDialog';
import { Sidebar } from './Sidebar';

export function AppShell({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [donateOpen, setDonateOpen] = useState(false);
  const sidebarTriggerRef = useRef<HTMLButtonElement>(null);
  const { lang } = useLanguage();
  const location = useLocation();
  const current = flattenNav().find((item) => item.path === location.pathname);
  const section = navigation.find((group) => group.items.some((item) => item.path === location.pathname));
  const vi = lang === 'vi';
  const closeSidebar = useCallback(() => {
    setSidebarOpen(false);
    sidebarTriggerRef.current?.focus();
  }, []);

  return <div className="min-h-screen bg-bg-base text-text">
    <PlatformHeader />
    <div className="kb-workspace">
      <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />
      <div className="kb-content-column min-w-0 flex-1">
        <div className="kb-utility-bar sticky top-[var(--av-header-height)] z-30 border-b border-border bg-bg-base/95 backdrop-blur-sm">
          <div className="site-container flex min-h-[56px] items-center gap-3">
            <button ref={sidebarTriggerRef} type="button" onClick={() => setSidebarOpen(true)} className="kb-sidebar-trigger inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg border border-border bg-bg-surface px-3 text-sm font-medium text-text transition-colors hover:border-accent lg:hidden" aria-expanded={sidebarOpen} aria-controls="curriculum-sidebar" aria-label={vi ? 'Mở danh mục bài học' : 'Open lesson navigation'}>
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>{vi ? 'Mục lục' : 'Contents'}
            </button>
            <div className="min-w-0 flex-1 truncate text-sm">
              {section && <><Link to="/knowledge-base" className="text-text-muted no-underline hover:text-accent">{vi ? 'Học viện' : 'Academy'}</Link><span className="mx-2 text-border">/</span><span className="truncate text-text">{current ? current.label[lang] : formatSectionLabel(section.label[lang])}</span></>}
              {!section && <span className="font-medium">{vi ? 'Học viện giao dịch' : 'Trading Academy'}</span>}
            </div>
            <button type="button" className="kb-utility-action rounded-lg px-2.5 py-2 text-sm text-text-muted transition-colors hover:bg-bg-elevated hover:text-text" onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true, bubbles: true }))} aria-label={vi ? 'Tìm kiếm bài học' : 'Search lessons'}>
              <span className="hidden sm:inline">{vi ? 'Tìm bài học' : 'Search lessons'}</span><span className="sm:hidden" aria-hidden="true">⌕</span><kbd className="ml-2 hidden rounded border border-border px-1.5 py-0.5 font-mono text-[10px] sm:inline">⌘K</kbd>
            </button>
            <button type="button" className="hidden rounded-lg px-2.5 py-2 text-sm text-text-muted transition-colors hover:bg-bg-elevated hover:text-text md:block" onClick={() => setDonateOpen(true)}>{vi ? 'Ủng hộ' : 'Support'}</button>
          </div>
        </div>
        <main className="site-container min-h-[65vh] py-8 sm:py-10 lg:py-12">{children}</main>
      </div>
    </div>
    <PlatformFooter />
    <SearchDialog />
    <DonateDialog isOpen={donateOpen} onClose={() => setDonateOpen(false)} />
  </div>;
}
