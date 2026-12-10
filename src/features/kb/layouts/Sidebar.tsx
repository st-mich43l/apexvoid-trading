import { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { formatSectionLabel, navigation } from '../content/nav';
import { useLanguage } from '../../../shared/hooks/useLanguage';
import { ApexVoidLogo } from '../../../shared/components/ApexVoidLogo';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const location = useLocation();
  const { lang } = useLanguage();
  const sidebarRef = useRef<HTMLElement>(null);
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 1023px)').matches);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    navigation.forEach(sec => init[sec.prefix] = true);
    return init;
  });

  const toggleSection = useCallback((prefix: string) => {
    setCollapsed((prev) => ({ ...prev, [prefix]: !prev[prefix] }));
  }, []);

  // Auto-expand the section containing the active page
  useEffect(() => {
    for (const section of navigation) {
      if (section.items.some((item) => item.path === location.pathname)) {
        setCollapsed((prev) => ({ ...prev, [section.prefix]: false }));
      }
    }
  }, [location.pathname]);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 1023px)');
    const update = () => setIsMobile(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!isOpen || !isMobile) return;
    sidebarRef.current?.querySelector<HTMLElement>('button, a')?.focus();
    const handleKeys = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;
      const items = sidebarRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]');
      if (!items?.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', handleKeys);
    return () => document.removeEventListener('keydown', handleKeys);
  }, [isMobile, isOpen, onClose]);

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <button
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={onClose}
          aria-label={lang === 'vi' ? 'Đóng danh mục bài học' : 'Close lesson navigation'}
          tabIndex={-1}
        />
      )}

      <aside
        ref={sidebarRef}
        id="curriculum-sidebar"
        role={isMobile && isOpen ? 'dialog' : undefined}
        aria-modal={isMobile && isOpen ? true : undefined}
        aria-label={isMobile && isOpen ? (lang === 'vi' ? 'Danh mục bài học' : 'Lesson navigation') : undefined}
        aria-hidden={isMobile && !isOpen}
        inert={isMobile && !isOpen}
        className={`
          fixed top-[var(--av-header-height)] left-0 h-[calc(100dvh-var(--av-header-height))] w-[280px] bg-bg-base border-r border-border z-[60]
          transition-transform duration-300 ease-in-out overflow-y-auto
          lg:sticky lg:top-[var(--av-header-height)] lg:h-[calc(100vh-var(--av-header-height))] lg:translate-x-0 lg:z-20
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <button onClick={onClose} className="absolute right-3 top-3 z-10 grid h-11 w-11 place-items-center rounded border border-border text-sm text-text lg:hidden" aria-label={lang === 'vi' ? 'Đóng danh mục bài học' : 'Close lesson navigation'}>×</button>
        <div className="border-b border-border px-5 pb-4 pt-5">
          <p className="m-0 text-xs font-medium text-text-muted">{lang === 'vi' ? 'THƯ VIỆN HỌC TẬP' : 'LEARNING LIBRARY'}</p>
          <Link to="/knowledge-base" className="mt-1 inline-flex items-center gap-2.5 text-sm font-semibold text-text no-underline hover:text-accent" onClick={onClose}>
            <ApexVoidLogo variant="symbol" size={24} label="ApexVoid" />
            <span>{lang === 'vi' ? 'Giáo trình' : 'Curriculum'}</span><span className="font-mono text-xs font-normal text-text-muted">{navigation.reduce((count, section) => count + section.items.length, 0)}</span>
          </Link>
        </div>

        <div className="px-3 pt-3">
          <Link to="/tools" onClick={onClose} className="flex min-h-11 items-center justify-between rounded-md border border-border px-3 text-sm font-medium text-text no-underline hover:border-accent hover:text-accent">
            <span>{lang === 'vi' ? 'Công cụ giao dịch' : 'Trading Tools'}</span><span aria-hidden="true">→</span>
          </Link>
        </div>

        {/* Nav */}
        <nav className="py-3 px-3">
          {navigation.map((section) => {
            const isCollapsed = collapsed[section.prefix];
            const hasActive = section.items.some((i) => i.path === location.pathname);

            return (
              <div key={section.prefix} className="mb-1">
                <button
                  className={`min-h-11 w-full flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-colors cursor-pointer
                    ${hasActive ? 'text-text bg-bg-elevated' : 'text-text-muted hover:text-text hover:bg-bg-elevated/50'}
                  `}
                  aria-expanded={!isCollapsed}
                  onClick={() => toggleSection(section.prefix)}
                >
                  <span className="text-base">{section.icon}</span>
                  <span className="flex-1 text-left font-medium">{formatSectionLabel(section.label[lang])}</span>
                  <svg
                    className={`w-4 h-4 transition-transform ${isCollapsed ? '' : 'rotate-90'}`}
                    fill="none" viewBox="0 0 24 24" stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>

                {!isCollapsed && (
                  <div className="ml-4 pl-3 border-l border-border mt-1">
                    {section.items.map((item) => {
                      const active = location.pathname === item.path;
                      return (
                        <Link
                          key={item.slug}
                          to={item.path}
                          onClick={onClose}
                          className={`flex min-h-11 items-center px-3 py-2 text-sm rounded-md mb-0.5 no-underline transition-colors
                            ${active
                              ? 'text-accent bg-accent/10 font-medium'
                              : 'text-text-muted hover:text-text hover:bg-bg-elevated/50'
                            }
                          `}
                        >
                          {item.label[lang]}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-border mt-4">
          <p className="text-xs text-text-muted leading-relaxed m-0">
            {lang === 'vi' ? <>Tài liệu giáo dục.<br />Không phải lời khuyên tài chính.</> : <>Educational material only.<br />Not financial advice.</>}
          </p>
        </div>
      </aside>
    </>
  );
}
