import { lazy, Suspense, useEffect, useMemo, type ComponentType } from 'react';
import { Link, Navigate, Outlet, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { flattenNav } from './features/kb/content/nav';
import { toolCatalog } from './features/tools/catalog';
import { MdxLayout } from './features/kb/layouts/MdxLayout';
import { useLanguage } from './shared/hooks/useLanguage';
import { PlatformFooter } from './shared/components/PlatformFooter';
import { PlatformHeader } from './shared/components/PlatformHeader';
import { ApexVoidLogo } from './shared/components/ApexVoidLogo';

const HomePage = lazy(() => import('./features/home/pages/HomePage'));
const KnowledgeBasePage = lazy(() => import('./features/kb/pages/KnowledgeBasePage'));
const TradingBotPage = lazy(() => import('./features/trading-bot/pages/TradingBotPage'));
const ToolkitPage = lazy(() => import('./features/tools/pages/ToolkitPage'));
const ToolPage = lazy(() => import('./features/tools/pages/ToolPage'));
const mdxPages = import.meta.glob('./features/kb/content/**/*.mdx');

function MdxPage() {
  const { category = '', lesson = '' } = useParams();
  const { lang } = useLanguage();
  const path = `${category}/${lesson}`;
  const LazyComponent = useMemo(() => {
    const loader = mdxPages[`./features/kb/content/${path}.${lang}.mdx`] ?? mdxPages[`./features/kb/content/${path}.en.mdx`];
    return loader ? lazy(loader as () => Promise<{ default: ComponentType }>) : null;
  }, [path, lang]);
  if (!LazyComponent) return <NotFound />;
  return <Suspense key={`${path}:${lang}`} fallback={<div className="grid min-h-[50vh] place-items-center py-12 text-center text-text-muted" role="status" aria-live="polite">{lang === 'vi' ? 'Đang tải bài học…' : 'Loading lesson…'}</div>}><MdxLayout key={`${path}:${lang}`}><LazyComponent /></MdxLayout></Suspense>;
}

function PlatformLayout() {
  return <div className="min-h-screen bg-bg-base text-text"><PlatformHeader /><Suspense fallback={<main className="grid min-h-[60vh] place-items-center"><ApexVoidLogo variant="lockup" label="ApexVoid Trading" /></main>}><Outlet /></Suspense><PlatformFooter /></div>;
}

function KnowledgeBaseLayout() {
  return <Suspense fallback={<div className="grid min-h-screen place-items-center"><ApexVoidLogo variant="lockup" label="ApexVoid Trading" /></div>}><KbShell><Outlet /></KbShell></Suspense>;
}

const KbShell = lazy(() => import('./features/kb/layouts/AppShell').then(({ AppShell }) => ({ default: AppShell })));

function PageMetadata() {
  const location = useLocation();
  const { lang } = useLanguage();
  useEffect(() => {
    const vi = lang === 'vi';
    const isHome = location.pathname === '/';
    const isBot = location.pathname.startsWith('/trading-bot');
    const isKb = location.pathname.startsWith('/knowledge-base');
    const lesson = flattenNav().find((item) => item.path === location.pathname);
    const tool = toolCatalog.find((entry) => entry.path === location.pathname);
    const isToolkit = location.pathname === '/tools';
    const title = tool ? `${tool.name[lang]} — ApexVoid Trading` : isToolkit ? (vi ? 'Công cụ giao dịch — ApexVoid Trading' : 'Trading Tools — ApexVoid Trading') : isHome ? (vi ? 'ApexVoid Trading — Học tập, Phân tích, Công nghệ' : 'ApexVoid Trading — Education, Analysis, Technology') : isBot ? 'Trading Bot — ApexVoid Trading' : isKb && location.pathname === '/knowledge-base' ? (vi ? 'Kiến thức giao dịch — ApexVoid Trading' : 'Trading Knowledge Base — ApexVoid Trading') : lesson ? `${lesson.label[lang]} — ApexVoid Trading` : (vi ? 'Không tìm thấy trang — ApexVoid Trading' : 'Page not found — ApexVoid Trading');
    const description = tool ? tool.summary[lang] : isToolkit ? (vi ? 'Tính khối lượng, lập vùng vào lệnh, điểm dừng ATR, R:R, đồng hồ phiên, kỳ vọng và sụt giảm cho XAU/USD và forex.' : 'Position size, entry zone, ATR stop, risk-to-reward, session clock, expectancy and drawdown calculators for XAU/USD and forex.') : isHome ? (vi ? 'Hệ sinh thái kiến thức giao dịch, phân tích thị trường và công nghệ thuật toán ApexVoid.' : 'An ecosystem for trading education, market understanding and algorithmic trading technology.') : isBot ? (vi ? 'Tìm hiểu kiến trúc và năng lực được tài liệu hóa của ApexVoid Trading Bot.' : 'Explore the documented architecture and capabilities of ApexVoid Trading Bot.') : lesson ? (vi ? `Bài học ${lesson.label.vi} trong thư viện kiến thức giao dịch Anh–Việt của ApexVoid.` : `${lesson.label.en}, a lesson in the bilingual ApexVoid Trading Knowledge Base.`) : (vi ? 'Học cấu trúc thị trường, hành động giá và quản lý rủi ro với thư viện bài học Anh–Việt.' : 'Study market structure, price action and risk management in a bilingual trading library.');
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', `${window.location.origin}${location.pathname}`);
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = `${window.location.origin}${location.pathname}`;
  }, [lang, location.pathname]);
  return null;
}

function LegacyLessonRedirect() {
  const { category, lesson } = useParams();
  const location = useLocation();
  const match = flattenNav().find((item) => item.path === `/knowledge-base/${category}/${lesson}`);
  if (!match) return <NotFound />;
  return <Navigate to={{ pathname: match.path, search: location.search, hash: location.hash }} replace />;
}

function NotFound() {
  const { lang } = useLanguage();
  return <div className="min-h-screen bg-bg-base text-text"><PlatformHeader /><main className="mx-auto max-w-3xl px-6 py-24 text-center"><p className="font-mono text-sm text-accent">404 / NOT FOUND</p><h1 className="mt-4 text-4xl font-semibold tracking-tight">{lang === 'vi' ? 'Không tìm thấy trang' : 'Page not found'}</h1><p className="mt-4 text-text-muted">{lang === 'vi' ? 'Đường dẫn này không tồn tại hoặc bài học đã được chuyển.' : 'This address does not exist or the lesson has moved.'}</p><Link className="mt-8 inline-flex text-accent underline" to="/">{lang === 'vi' ? 'Về trang chủ' : 'Return home'}</Link></main><PlatformFooter /></div>;
}

export function App() {
  return <><PageMetadata /><Routes>
    <Route element={<PlatformLayout />}>
      <Route path="/" element={<HomePage />} />
      <Route path="/trading-bot" element={<TradingBotPage />} />
      <Route path="/tools" element={<ToolkitPage />} />
      <Route path="/tools/:tool" element={<ToolPage />} />
    </Route>
    <Route path="/knowledge-base" element={<KnowledgeBaseLayout />}>
      <Route index element={<KnowledgeBasePage />} />
      <Route path=":category/:lesson" element={<MdxPage />} />
    </Route>
    <Route path="/:category/:lesson" element={<LegacyLessonRedirect />} />
    <Route path="*" element={<NotFound />} />
  </Routes></>;
}
