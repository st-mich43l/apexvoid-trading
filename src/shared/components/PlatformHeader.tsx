import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';
import { useTheme } from '../hooks/useTheme';
import { ApexVoidLogo } from './ApexVoidLogo';

function ThemeGlyph({ dark }: { dark: boolean }) {
  return dark
    ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true" className="h-4 w-4"><circle cx="12" cy="12" r="3.5"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>
    : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-4 w-4"><path d="M20.2 15.2A8.5 8.5 0 0 1 8.8 3.8 8.7 8.7 0 1 0 20.2 15.2Z"/></svg>;
}

export function PlatformHeader() {
  const { lang, setLang } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const navigationRef = useRef<HTMLElement>(null);
  const location = useLocation();
  const vi = lang === 'vi';
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);
  useEffect(() => {
    if (open) navigationRef.current?.querySelector<HTMLElement>('a, button')?.focus();
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && open) {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [open]);
  const navClass = ({ isActive }: { isActive: boolean }) => `platform-nav-link ${isActive ? 'is-active' : ''}`;
  return <header className="platform-header sticky top-0 z-50 h-[var(--av-header-height)] border-b border-border bg-bg-base/90 backdrop-blur-md">
    <div className="site-container relative flex h-full items-center justify-between gap-4">
      <Link to="/" className="brand-lockup focus-ring flex shrink-0 items-center rounded-md no-underline" aria-label="ApexVoid Trading home">
        <ApexVoidLogo variant="lockup" size={40} />
      </Link>
      <button ref={menuButtonRef} type="button" className="header-menu-button grid h-11 w-11 place-items-center rounded-lg text-text transition-colors hover:bg-bg-elevated lg:hidden" aria-label={vi ? (open ? 'Đóng điều hướng' : 'Mở điều hướng') : (open ? 'Close navigation' : 'Open navigation')} aria-expanded={open} aria-controls="platform-navigation" onClick={() => setOpen((value) => !value)}>
        {open ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="h-5 w-5" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg> : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="h-5 w-5" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>}
      </button>
      <nav ref={navigationRef} id="platform-navigation" aria-label={vi ? 'Điều hướng chính' : 'Main navigation'} className={`platform-navigation ${open ? 'platform-navigation-open' : ''}`}>
        <div className="platform-navigation-links"><NavLink to="/" end className={navClass}>{vi ? 'Trang chủ' : 'Home'}</NavLink><NavLink to="/knowledge-base" className={navClass}>{vi ? 'Kiến thức' : 'Knowledge Base'}</NavLink><NavLink to="/tools" className={navClass}>{vi ? 'Công cụ' : 'Trading Tools'}</NavLink><NavLink to="/trading-bot" className={navClass}>Trading Bot</NavLink></div>
        <div className="platform-header-controls">
          <div role="group" aria-label={vi ? 'Chọn ngôn ngữ' : 'Choose language'} className="language-switch rounded-lg border border-border bg-bg-surface p-1">
            <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')} className={`language-option ${lang === 'en' ? 'is-selected' : ''}`}>EN</button>
            <button type="button" aria-pressed={lang === 'vi'} onClick={() => setLang('vi')} className={`language-option ${lang === 'vi' ? 'is-selected' : ''}`}>VI</button>
          </div>
          <button type="button" onClick={toggleTheme} className="theme-switch flex h-10 w-10 items-center justify-center gap-2 rounded-lg border border-border bg-bg-surface text-text transition-all hover:border-accent hover:bg-bg-elevated sm:w-auto sm:px-3" aria-label={vi ? (theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối') : (theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme')} title={vi ? 'Đổi giao diện' : 'Change theme'}>
            <ThemeGlyph dark={theme === 'light'}/><span className="hidden text-xs font-medium sm:inline">{vi ? (theme === 'dark' ? 'Sáng' : 'Tối') : (theme === 'dark' ? 'Light' : 'Dark')}</span>
          </button>
        </div>
      </nav>
    </div>
  </header>;
}
