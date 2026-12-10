import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';
import { useTheme } from '../hooks/useTheme';

export function PlatformHeader() {
  const { lang, toggleLang } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, []);
  const text = lang === 'vi' ? { home: 'Trang chủ', kb: 'Kiến thức', bot: 'Trading Bot', language: 'Đổi ngôn ngữ', theme: 'Đổi giao diện', menu: 'Mở điều hướng' } : { home: 'Home', kb: 'Knowledge Base', bot: 'Trading Bot', language: 'Switch language', theme: 'Switch theme', menu: 'Open navigation' };
  const linkClass = ({ isActive }: { isActive: boolean }) => `block border-t border-border px-4 py-3 text-sm no-underline transition-colors md:border-0 md:px-0 md:py-2 ${isActive ? 'text-accent' : 'text-text-muted hover:text-text'}`;
  return <header className="sticky top-0 z-40 border-b border-border bg-bg-base/90 backdrop-blur-md">
    <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
      <Link to="/" className="flex items-center gap-3 no-underline" onClick={() => setOpen(false)}>
        <img src="/favicon.svg" alt="" className="h-8 w-8" />
        <span className="leading-tight"><strong className="block text-sm font-semibold tracking-wide text-text">APEXVOID</strong><span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-text-muted">Trading</span></span>
      </Link>
      <button className="rounded-md border border-border p-2 text-text md:hidden" aria-label={text.menu} aria-expanded={open} aria-controls="platform-navigation" onClick={() => setOpen(!open)}><span className="font-mono">{open ? '×' : '☰'}</span></button>
      <nav id="platform-navigation" className={`${open ? 'absolute left-0 right-0 top-full flex flex-col border-b border-border bg-bg-base px-5 pb-2' : 'hidden'} md:static md:flex md:flex-row md:items-center md:gap-7 md:border-0 md:bg-transparent md:p-0`} aria-label="Main navigation">
        <NavLink to="/" end className={linkClass} onClick={() => setOpen(false)}>{text.home}</NavLink>
        <NavLink to="/knowledge-base" className={linkClass} onClick={() => setOpen(false)}>{text.kb}</NavLink>
        <NavLink to="/trading-bot" className={linkClass} onClick={() => setOpen(false)}>{text.bot}</NavLink>
        <div className="flex items-center gap-2 border-t border-border px-4 py-3 md:border-0 md:p-0">
          <button onClick={toggleLang} className="rounded border border-border px-2.5 py-1.5 font-mono text-xs text-text hover:border-accent" aria-label={text.language}>{lang.toUpperCase()}</button>
          <button onClick={toggleTheme} className="rounded border border-border px-2.5 py-1.5 text-xs text-text hover:border-accent" aria-label={text.theme}>{theme === 'dark' ? '☼' : '◐'}</button>
        </div>
      </nav>
    </div>
  </header>;
}
