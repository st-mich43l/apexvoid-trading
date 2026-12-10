import { useState, useEffect, useCallback } from 'react';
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
        id="curriculum-sidebar"
        className={`
          fixed top-[68px] left-0 h-[calc(100dvh-68px)] w-[280px] bg-bg-base border-r border-border z-[60]
          transition-transform duration-300 ease-in-out overflow-y-auto
          lg:sticky lg:top-[68px] lg:h-[calc(100vh-68px)] lg:translate-x-0 lg:z-20
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <button onClick={onClose} className="absolute right-3 top-3 z-10 rounded border border-border px-2 py-1 text-sm text-text lg:hidden" aria-label={lang === 'vi' ? 'Đóng danh mục bài học' : 'Close lesson navigation'}>×</button>
        <div className="border-b border-border px-5 pb-4 pt-5">
          <p className="m-0 text-xs font-medium text-text-muted">{lang === 'vi' ? 'THƯ VIỆN HỌC TẬP' : 'LEARNING LIBRARY'}</p>
          <Link to="/knowledge-base" className="mt-1 inline-flex items-center gap-2.5 text-sm font-semibold text-text no-underline hover:text-accent" onClick={onClose}>
            <ApexVoidLogo variant="symbol" size={24} label="ApexVoid" />
            <span>{lang === 'vi' ? 'Giáo trình' : 'Curriculum'}</span><span className="font-mono text-xs font-normal text-text-muted">{navigation.reduce((count, section) => count + section.items.length, 0)}</span>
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
                  className={`w-full flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-colors cursor-pointer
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
                          className={`block px-3 py-1.5 text-sm rounded-md mb-0.5 no-underline transition-colors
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
