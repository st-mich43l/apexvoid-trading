import { Link } from 'react-router-dom';
import { flattenNav, formatSectionLabel, navigation } from '../../kb/content/nav';
import { useLanguage } from '../../../shared/hooks/useLanguage';
import { MarketChartIllustration } from '../components/MarketChartIllustration';
import { MiniChart, type ChartStudy } from '../components/MiniChart';
import { ToolkitShowcase } from '../components/ToolkitShowcase';

const featuredStudies: Array<{ category: string; slug: string; study: ChartStudy; en: string; vi: string }> = [
  { category: 'foundations', slug: 'market-structure', study: 'structure', en: 'Read the swing. Find the structure.', vi: 'Đọc nhịp giá, nhận diện cấu trúc.' },
  { category: 'smc', slug: 'fvg', study: 'gap', en: 'Study imbalance with context.', vi: 'Đặt vùng mất cân bằng vào đúng bối cảnh.' },
  { category: 'support-resistance', slug: 'supply-and-demand-zones', study: 'zones', en: 'Map areas where price reacted.', vi: 'Nhận diện vùng giá từng có phản ứng.' },
  { category: 'liquidity', slug: 'the-liquidity-map', study: 'liquidity', en: 'Track levels price may revisit.', vi: 'Theo dõi các mức giá có thể quay lại.' },
  { category: 'risk-management', slug: 'position-sizing', study: 'risk', en: 'Size each idea around its risk.', vi: 'Tính khối lượng dựa trên mức rủi ro.' },
  { category: 'gold-context', slug: 'why-gold-moves', study: 'gold', en: 'Connect gold to its wider context.', vi: 'Đặt giá vàng trong bối cảnh rộng hơn.' },
];

const principles = [
  { icon: 'layers', en: 'Structure over noise', vi: 'Cấu trúc hơn nhiễu', detailEn: 'Build a read from observable price behavior.', detailVi: 'Đọc diễn biến giá từ những gì có thể quan sát.' },
  { icon: 'target', en: 'Quality over quantity', vi: 'Chất lượng hơn số lượng', detailEn: 'Be selective about the setups worth studying.', detailVi: 'Chọn lọc những thiết lập đáng để phân tích.' },
  { icon: 'shield', en: 'Risk before reward', vi: 'Rủi ro trước lợi nhuận', detailEn: 'Define the downside before considering a target.', detailVi: 'Xác định rủi ro trước khi nghĩ đến mục tiêu.' },
  { icon: 'search', en: 'Evidence over assumptions', vi: 'Bằng chứng hơn giả định', detailEn: 'Separate chart evidence from market narratives.', detailVi: 'Phân biệt dữ kiện trên biểu đồ với câu chuyện thị trường.' },
  { icon: 'compass', en: 'Discipline over emotion', vi: 'Kỷ luật hơn cảm xúc', detailEn: 'Use a repeatable process when conditions change.', detailVi: 'Duy trì quy trình nhất quán khi thị trường đổi trạng thái.' },
];

function PrincipleIcon({ kind }: { kind: string }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 text-accent">
    {kind === 'layers' && <g {...common}><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></g>}
    {kind === 'target' && <g {...common}><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/></g>}
    {kind === 'shield' && <g {...common}><path d="M12 3 19 6v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3Z"/><path d="m9 12 2 2 4-4"/></g>}
    {kind === 'search' && <g {...common}><circle cx="10.8" cy="10.8" r="6.5"/><path d="m16 16 4.5 4.5M8 11h5.5M10.8 8v6"/></g>}
    {kind === 'compass' && <g {...common}><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8 4.8-2.2Z"/><circle cx="12" cy="12" r=".7"/></g>}
  </svg>;
}

export default function HomePage() {
  const { lang } = useLanguage();
  const vi = lang === 'vi';
  const lessons = new Map(flattenNav().map((item) => [item.path, item]));
  const count = flattenNav().length;
  return <div className="site-shell">
    <main>
      <section className="hero-section relative isolate overflow-hidden">
        <div className="hero-orbit hero-orbit-one" aria-hidden="true" />
        <div className="hero-orbit hero-orbit-two" aria-hidden="true" />
        <div className="site-container relative grid items-center gap-8 py-8 sm:gap-12 sm:py-16 lg:grid-cols-[.9fr_1.1fr] lg:gap-9 lg:pb-12 lg:pt-[5.25rem]">
          <div className="max-w-2xl">
            <p className="mb-3 text-[11px] font-semibold tracking-[.12em] text-accent sm:mb-5 sm:text-xs">{vi ? 'KIẾN THỨC · PHÂN TÍCH · CÔNG NGHỆ' : 'EDUCATION · ANALYSIS · TECHNOLOGY'}</p>
            <h1 className="max-w-[18ch] text-[clamp(2rem,8vw,4.75rem)] font-semibold leading-[1.08] tracking-[-.045em] sm:max-w-[15ch] sm:text-[clamp(2.5rem,5.2vw,4.75rem)] sm:font-bold sm:leading-[1.04] sm:tracking-[-.055em]">{vi ? <>Hiểu thị trường. Làm chủ quyết định.</> : <>Understand the market. <span className="hero-heading-accent">Master your decisions.</span></>}</h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-text-muted sm:mt-6 sm:text-lg sm:leading-8">{vi ? 'Kiến thức giao dịch dựa trên nghiên cứu, hiểu biết kỹ thuật về thị trường và công nghệ thuật toán trong cùng một hệ sinh thái.' : 'Research-driven trading education, technical market understanding and algorithmic trading technology in one ecosystem.'}</p>
            <div className="hero-actions mt-5 flex flex-col gap-2.5 min-[480px]:flex-row min-[480px]:flex-wrap min-[480px]:[&>a]:whitespace-nowrap sm:mt-8 sm:gap-3"><Link to="/knowledge-base" className="button-primary">{vi ? 'Khám phá thư viện' : 'Explore the Knowledge Base'} <span aria-hidden="true">↗</span></Link><Link to="/tools" className="button-secondary">{vi ? 'Công cụ giao dịch' : 'Trading Tools'} <span aria-hidden="true">→</span></Link><Link to="/trading-bot" className="button-secondary">{vi ? 'Tìm hiểu Trading Bot' : 'Meet the Trading Bot'} <span aria-hidden="true">→</span></Link></div>
            <div className="hero-stats mt-5 grid grid-cols-2 gap-3 border-t border-border pt-4 text-xs text-text-muted sm:mt-9 sm:flex sm:flex-wrap sm:items-center sm:gap-x-6 sm:gap-y-2 sm:border-0 sm:pt-0 sm:text-sm"><span className="inline-flex items-center gap-2"><span className="font-mono text-text">{count}</span>{vi ? 'bài học Anh–Việt' : 'bilingual lessons'}</span><span>{vi ? 'Công cụ học tập tương tác' : 'Interactive learning tools'}</span></div>
          </div>
          <MarketChartIllustration vi={vi} />
        </div>
      </section>

      <section className="site-container py-section lg:pt-12" aria-labelledby="ecosystem-heading">
        <div className="mb-9 grid gap-4 md:grid-cols-[1fr_.75fr] md:items-end"><div><p className="eyebrow">{vi ? 'BA SẢN PHẨM TRONG CÙNG HỆ SINH THÁI' : 'THREE PARTS OF ONE ECOSYSTEM'}</p><h2 id="ecosystem-heading" className="mt-3 max-w-2xl text-[clamp(1.9rem,3.2vw,2.75rem)] font-semibold leading-tight tracking-[-.04em]">{vi ? 'Học đọc thị trường. Tính trước rủi ro. Xây quy trình vững.' : 'Learn the market. Plan the risk. Build a steadier process.'}</h2></div><p className="max-w-lg text-[.98rem] leading-7 text-text-muted">{vi ? 'Từ nền tảng phân tích đến hệ thống tự động hóa, mỗi công cụ đều dựa trên tư duy có cấu trúc và ưu tiên quản lý rủi ro.' : 'From foundational analysis to automated workflows, each part is built around structured thinking and deliberate risk management.'}</p></div>
        <div className="grid gap-5 xl:grid-cols-[1.08fr_.92fr]">
          <ToolkitShowcase vi={vi} />
          <article className="ecosystem-learning surface-card overflow-hidden">
            <div className="learning-preview relative p-5 sm:p-7"><div className="flex items-center justify-between"><span className="inline-flex items-center gap-2 rounded-full bg-bg-base/80 px-3 py-1.5 text-xs font-medium"><span className="h-1.5 w-1.5 rounded-full bg-sky" />{vi ? 'KIẾN THỨC' : 'KNOWLEDGE BASE'}</span><span className="font-mono text-xs text-text-muted">{count} {vi ? 'BÀI HỌC' : 'LESSONS'}</span></div><div className="mt-6 grid gap-5 md:grid-cols-[.85fr_1.15fr] md:items-center"><div><p className="mb-2 text-xs font-medium text-text-muted">{vi ? 'LỘ TRÌNH HỌC' : 'LEARNING PATH'}</p><p className="mb-0 text-lg font-semibold">{vi ? 'Cấu trúc → thiết lập → rủi ro' : 'Structure → setup → risk'}</p><div className="mt-4 space-y-2.5 text-sm text-text-muted"><div className="flex items-center gap-2"><span className="grid h-5 w-5 place-items-center rounded-full bg-sky/15 text-[11px] text-sky">1</span>{vi ? 'Đọc hành động giá' : 'Read price action'}</div><div className="flex items-center gap-2"><span className="grid h-5 w-5 place-items-center rounded-full bg-accent/15 text-[11px] text-accent">2</span>{vi ? 'So sánh các khuôn khổ' : 'Compare frameworks'}</div><div className="flex items-center gap-2"><span className="grid h-5 w-5 place-items-center rounded-full bg-bull/15 text-[11px] text-bull">3</span>{vi ? 'Thực hành quản lý rủi ro' : 'Practice risk management'}</div></div></div><div className="rounded-xl border border-border/80 bg-bg-base/65 p-3 sm:p-4"><div className="flex items-center justify-between text-xs text-text-muted"><span>{vi ? 'CẤU TRÚC THỊ TRƯỜNG' : 'MARKET STRUCTURE'}</span><span className="font-mono">M5 · H1</span></div><MiniChart study="structure" className="mt-3 h-28 w-full"/><div className="mt-3 flex justify-between border-t border-border pt-3 text-xs text-text-muted"><span>{vi ? 'Khái niệm + biểu đồ' : 'Concepts + chart studies'}</span><span>{vi ? 'Anh · Việt' : 'EN · VI'}</span></div></div></div></div>
            <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:px-7 sm:py-6"><div><h3 className="m-0 text-xl font-semibold tracking-[-.02em]">{vi ? 'Trading Knowledge Base' : 'Trading Knowledge Base'}</h3><p className="mb-0 mt-1 text-sm text-text-muted">{vi ? 'Lộ trình, bài học và công cụ thực hành tương tác.' : 'Curricula, lessons and tools to practice as you learn.'}</p></div><Link to="/knowledge-base" className="button-secondary">{vi ? 'Vào thư viện' : 'Enter the library'} <span aria-hidden="true">↗</span></Link></div>
          </article>

          <article className="ecosystem-bot surface-card overflow-hidden">
            <div className="bot-preview relative overflow-hidden p-5 sm:p-7"><div className="absolute -right-16 -top-24 h-64 w-64 rounded-full border border-accent/15"/><div className="absolute -right-4 -top-20 h-48 w-48 rounded-full border border-sky/15"/><div className="relative flex items-center justify-between gap-4"><span className="inline-flex items-center gap-2 rounded-full border border-border bg-bg-base/65 px-3 py-1.5 text-xs font-medium"><span className="h-1.5 w-1.5 rounded-full bg-accent" />{vi ? 'HỆ THỐNG GIAO DỊCH' : 'TRADING SYSTEM'}</span><span className="font-mono text-xs text-text-muted">GO · PYTHON · .NET</span></div><div className="relative mt-8 rounded-xl border border-border/80 bg-bg-base/75 p-4 sm:p-5"><div className="flex items-center justify-between"><div><p className="mb-1 text-xs text-text-muted">{vi ? 'TRUNG TÂM PHÂN TÍCH' : 'ANALYSIS ENGINE'}</p><p className="m-0 text-lg font-semibold">Market intelligence</p></div><span className="grid h-10 w-10 place-items-center rounded-xl bg-accent/12 text-accent"><svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M4 18V7m5 11V4m5 14v-7m5 7V9M2 21h20"/><path d="m3 11 5-4 5 4 7-7"/></svg></span></div><div className="mt-5 flex items-center gap-2" aria-label={vi ? 'Luồng cơ hội qua bốn bước' : 'Opportunity flow preview'}><span className="h-2.5 w-2.5 rounded-full bg-sky"/><span className="h-px flex-1 bg-border"/><span className="h-2.5 w-2.5 rounded-full bg-accent"/><span className="h-px flex-1 bg-border"/><span className="h-2.5 w-2.5 rounded-full bg-bull"/><span className="h-px flex-1 bg-border"/><span className="h-2.5 w-2.5 rounded-full bg-ok"/></div><div className="mt-2 flex justify-between text-[11px] text-text-muted"><span>{vi ? 'Dữ liệu' : 'Market data'}</span><span>{vi ? 'Cơ hội' : 'Opportunity'}</span><span>{vi ? 'Rủi ro' : 'Risk'}</span><span>{vi ? 'Thực thi' : 'Execution'}</span></div></div></div>
            <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:px-7 sm:py-6"><div><h3 className="m-0 text-xl font-semibold tracking-[-.02em]">ApexVoid Trading Bot</h3><p className="mb-0 mt-1 max-w-md text-sm text-text-muted">{vi ? 'Dịch vụ phân tích, quy trình cơ hội, kiểm soát rủi ro và thực thi.' : 'Analysis, opportunity workflow, risk policy and broker execution.'}</p></div><Link to="/trading-bot" className="button-secondary">{vi ? 'Khám phá hệ thống' : 'Explore the system'} <span aria-hidden="true">↗</span></Link></div>
          </article>
        </div>
      </section>

      <section className="principles-section border-y border-border bg-bg-surface/75">
        <div className="site-container grid gap-8 py-12 sm:py-14 lg:grid-cols-[.8fr_1.2fr] lg:items-center">
          <div><p className="eyebrow">{vi ? 'CÁCH TIẾP CẬN' : 'OUR APPROACH'}</p><h2 className="mt-3 max-w-md text-3xl font-semibold leading-tight tracking-[-.035em] sm:text-4xl">{vi ? 'Quy trình trước dự đoán.' : 'Process before prediction.'}</h2><p className="mb-0 mt-3 max-w-lg text-sm leading-7 text-text-muted">{vi ? 'Những nguyên tắc này định hình cách chúng tôi trình bày kiến thức và thiết kế công nghệ. Chúng hỗ trợ quyết định có kỷ luật, không đảm bảo kết quả.' : 'These principles shape how we teach and design. They support disciplined decisions, but they cannot guarantee outcomes.'}</p></div>
          <div className="grid gap-2 sm:grid-cols-2">{principles.map((principle) => <article key={principle.icon} className="principle-item flex gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-bg-elevated"><span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-accent/10"><PrincipleIcon kind={principle.icon}/></span><div><h3 className="m-0 text-sm font-semibold">{vi ? principle.vi : principle.en}</h3><p className="mb-0 mt-1 text-xs leading-5 text-text-muted">{vi ? principle.detailVi : principle.detailEn}</p></div></article>)}</div>
        </div>
      </section>

      <section className="site-container py-section" aria-labelledby="topics-heading">
        <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow">{vi ? 'ĐƯỜNG ĐI QUA THỊ TRƯỜNG' : 'A CLEARER WAY INTO THE MARKET'}</p><h2 id="topics-heading" className="mt-3 text-3xl font-semibold tracking-[-.04em] sm:text-4xl">{vi ? 'Chọn chủ đề để bắt đầu.' : 'Choose a topic to begin.'}</h2></div><Link to="/knowledge-base" className="rounded-lg px-2 py-2 text-sm font-medium text-accent hover:bg-accent/8">{vi ? 'Xem toàn bộ chương trình' : 'Browse all lessons'} <span aria-hidden="true">↗</span></Link></div>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{featuredStudies.map((study) => { const path = `/knowledge-base/${study.category}/${study.slug}`; const item = lessons.get(path); if (!item) return null; const group = navigation.find((section) => section.items.some((lesson) => lesson.path === path)); return <Link key={path} to={path} className="topic-feature surface-card group flex min-h-[190px] items-center gap-4 p-4 no-underline transition-all duration-200 hover:-translate-y-1 hover:border-accent/50 sm:gap-5 sm:p-5"><span className="grid h-[94px] w-[122px] shrink-0 place-items-center overflow-hidden rounded-lg bg-bg-elevated/70 p-2"><MiniChart study={study.study} className="h-full w-full"/></span><span className="min-w-0"><span className="block text-xs font-medium text-text-muted">{group ? formatSectionLabel(group.label[lang]) : ''}</span><span className="mt-1 block text-[1.05rem] font-semibold leading-snug tracking-[-.02em] text-text group-hover:text-accent">{item.label[lang]}</span><span className="mt-2 block text-xs leading-5 text-text-muted">{vi ? study.vi : study.en}</span><span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-accent">{vi ? 'Mở bài học' : 'Open lesson'} <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span></span></span></Link>; })}</div>
      </section>

      <section className="border-t border-border bg-bg-surface/65">
        <div className="site-container flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between sm:py-12"><div><p className="mb-1 text-xs font-semibold text-accent">{vi ? 'TIẾP TỤC HỌC HỎI' : 'KEEP EXPLORING'}</p><h2 className="m-0 text-2xl font-semibold tracking-[-.03em]">{vi ? 'Bắt đầu từ một quy trình rõ ràng.' : 'Start with a process you can explain.'}</h2></div><Link to="/knowledge-base" className="button-primary w-fit">{vi ? 'Tìm lộ trình phù hợp' : 'Find your learning path'} <span aria-hidden="true">↗</span></Link></div>
      </section>
    </main>
  </div>;
}
