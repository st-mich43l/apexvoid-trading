import { Link } from 'react-router-dom';
import { navigation } from '../../kb/content/nav';
import { useLanguage } from '../../../shared/hooks/useLanguage';

function lessonPath(category: string, slug: string) {
  return navigation.flatMap((section) => section.items).find((item) => item.path === `/knowledge-base/${category}/${slug}`);
}

function MarketStructureArt({ vi }: { vi: boolean }) {
  const candles = [
    [34, 124, 36, 64, 'up'], [88, 103, 47, 69, 'down'], [142, 81, 39, 77, 'up'], [196, 96, 52, 64, 'up'], [250, 62, 48, 76, 'down'], [304, 75, 43, 69, 'up'], [358, 44, 60, 80, 'up'], [412, 51, 46, 74, 'down'], [466, 24, 55, 78, 'up'], [520, 35, 40, 75, 'up'], [574, 14, 50, 82, 'down']
  ] as const;
  return <svg viewBox="0 0 640 210" role="img" aria-label={vi ? "Minh họa trừu tượng về cấu trúc nến" : "Abstract candlestick structure illustration"} className="w-full overflow-visible">
    <defs><linearGradient id="void-line" x1="0" x2="1"><stop stopColor="#8B5CF6" stopOpacity="0.15"/><stop offset="1" stopColor="#38BDF8" stopOpacity="0.8"/></linearGradient></defs>
    {[35, 80, 125, 170].map((y) => <line key={y} x1="0" y1={y} x2="640" y2={y} stroke="currentColor" strokeOpacity=".09" strokeDasharray="3 8" />)}
    <path d="M8 158 C88 158 95 132 150 132 S224 92 278 103 S357 61 410 75 S490 31 548 44 S608 17 634 18" fill="none" stroke="url(#void-line)" strokeWidth="2" strokeDasharray="6 6"/>
    {candles.map(([x, y, h, body, direction], index) => <g key={x} opacity={index === candles.length - 1 ? 1 : .8}><line x1={x+14} y1={y-12} x2={x+14} y2={y+h+12} stroke={direction === 'up' ? '#38BDF8' : '#8B5CF6'} strokeWidth="1.5"/><rect x={x} y={y} width="28" height={body} fill={direction === 'up' ? '#38BDF8' : '#8B5CF6'} fillOpacity=".75" rx="1"/></g>)}
    <circle cx="584" cy="23" r="28" fill="#8B5CF6" fillOpacity=".08"/><circle cx="584" cy="23" r="38" fill="none" stroke="#8B5CF6" strokeOpacity=".2"/>
  </svg>;
}

export default function HomePage() {
  const { lang } = useLanguage();
  const vi = lang === 'vi';
  const topics = [
    ['foundations','market-structure'], ['price-action','bos'], ['smc','fvg'], ['support-resistance','supply-and-demand-zones'], ['liquidity','the-liquidity-map'], ['risk-management','position-sizing'], ['gold-context','why-gold-moves']
  ].map(([category, slug]) => lessonPath(category, slug)).filter((item) => item !== undefined);
  return <div className="min-h-screen bg-bg-base text-text">
    <main>
      <section className="relative overflow-hidden border-b border-border">
        <div className="pointer-events-none absolute -right-40 top-0 h-[500px] w-[500px] rounded-full bg-accent/10 blur-[120px]" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1fr_1.05fr] md:py-24">
          <div className="relative z-10">
            <p className="font-mono text-xs uppercase tracking-[.24em] text-accent">{vi ? 'GIAO DỊCH · KIẾN THỨC · CÔNG NGHỆ' : 'TRADING · KNOWLEDGE · TECHNOLOGY'}</p>
            <h1 className="mt-6 max-w-2xl text-5xl font-semibold leading-[1.05] tracking-[-.045em] sm:text-6xl">{vi ? 'Làm chủ thị trường. Giao dịch có cấu trúc.' : 'Master the Market. Trade with Structure.'}</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-text-muted">{vi ? 'ApexVoid Trading kết hợp kiến thức giao dịch dựa trên nghiên cứu, phân tích kỹ thuật thị trường và công nghệ giao dịch thuật toán trong một hệ sinh thái đang phát triển.' : 'ApexVoid Trading brings together research-driven trading education, technical market analysis and algorithmic trading technology in one evolving ecosystem.'}</p>
            <div className="mt-8 flex flex-wrap gap-3"><Link to="/knowledge-base" className="inline-flex items-center gap-3 bg-accent px-5 py-3 text-sm font-medium text-white no-underline transition hover:brightness-110">{vi ? 'Khám phá Kiến thức' : 'Explore Knowledge Base'} <span aria-hidden="true">↗</span></Link><Link to="/trading-bot" className="inline-flex items-center gap-3 border border-border px-5 py-3 text-sm font-medium text-text no-underline transition hover:border-accent">{vi ? 'Tìm hiểu Trading Bot' : 'Discover Trading Bot'} <span aria-hidden="true">→</span></Link></div>
            <p className="mt-8 font-mono text-[11px] uppercase tracking-widest text-text-muted">{vi ? 'HỌC CÓ HỆ THỐNG / PHÂN TÍCH CÓ QUY TRÌNH / RỦI RO ĐƯỢC ƯU TIÊN' : 'SYSTEMATIC LEARNING / PROCESS-LED ANALYSIS / RISK FIRST'}</p>
          </div>
          <div className="relative rounded border border-border bg-bg-surface/70 p-4 sm:p-7"><div className="mb-6 flex items-center justify-between border-b border-border pb-3 font-mono text-[10px] uppercase tracking-widest text-text-muted"><span>{vi ? 'CẤU TRÚC THỊ TRƯỜNG' : 'MARKET STRUCTURE'}</span><span>AVT / 01</span></div><MarketStructureArt vi={vi} /><div className="mt-4 flex justify-between font-mono text-[10px] text-text-muted"><span>{vi ? 'Minh họa khái niệm' : 'Abstract illustration'}</span><span>· · ·</span></div></div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-24">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5"><div><p className="font-mono text-xs uppercase tracking-[.2em] text-accent">01 / {vi ? 'HỆ SINH THÁI' : 'ECOSYSTEM'}</p><h2 className="mt-3 text-3xl font-semibold tracking-tight">{vi ? 'Hai nhánh. Một cách tiếp cận có kỷ luật.' : 'Two disciplines. One structured approach.'}</h2></div><p className="max-w-md text-sm leading-relaxed text-text-muted">{vi ? 'Học cách đọc thị trường và tìm hiểu công nghệ biến quy tắc thành quy trình nhất quán.' : 'Learn to read the market, then explore technology that turns defined rules into repeatable workflows.'}</p></div>
        <div className="grid gap-4 lg:grid-cols-[1.1fr_.9fr]">
          <article className="group flex min-h-[310px] flex-col justify-between border border-border bg-bg-surface p-7 sm:p-9"><div><div className="flex items-center justify-between"><span className="font-mono text-xs text-accent">{vi ? 'GIÁO DỤC / 01' : 'EDUCATION / 01'}</span><span className="font-mono text-xs text-text-muted">{navigation.flatMap((s) => s.items).length.toString().padStart(2,'0')} {vi ? 'BÀI HỌC' : 'LESSONS'}</span></div><h3 className="mt-9 max-w-md text-3xl font-medium">{vi ? 'Kiến thức giao dịch' : 'Trading Knowledge Base'}</h3><p className="mt-4 max-w-lg text-sm leading-relaxed text-text-muted">{vi ? 'Từ cấu trúc thị trường, hành động giá, vùng cung cầu và thanh khoản đến quản lý rủi ro. Học liệu Anh–Việt và công cụ tương tác hỗ trợ việc tự học.' : 'Explore market structure, price action, supply and demand, liquidity and risk management. Bilingual lessons and interactive tools support deliberate study.'}</p></div><Link to="/knowledge-base" className="mt-8 inline-flex w-fit items-center gap-3 border-b border-accent pb-1 text-sm text-text no-underline group-hover:text-accent">{vi ? 'Mở Kiến thức' : 'Enter the Knowledge Base'} <span>↗</span></Link></article>
          <article className="relative flex min-h-[310px] flex-col justify-between overflow-hidden border border-accent/30 bg-[linear-gradient(145deg,var(--color-bg-elevated),var(--color-bg-base))] p-7 sm:p-9"><div className="pointer-events-none absolute -right-12 -top-16 h-64 w-64 rounded-full border border-accent/15"/><div className="pointer-events-none absolute -right-5 -top-9 h-48 w-48 rounded-full border border-accent/20"/><div className="relative"><div className="flex items-center justify-between"><span className="font-mono text-xs text-sky">{vi ? 'HỆ THỐNG / 02' : 'SYSTEMS / 02'}</span><span className="font-mono text-xs text-text-muted">GO · PY · .NET</span></div><h3 className="mt-9 max-w-md text-3xl font-medium">ApexVoid Trading Bot</h3><p className="mt-4 max-w-lg text-sm leading-relaxed text-text-muted">{vi ? 'Một hệ thống tự lưu trữ cho cTrader: phân tích kỹ thuật, quy trình cơ hội, chính sách rủi ro và dịch vụ thực thi được tách biệt theo trách nhiệm.' : 'A self-hosted cTrader system with distinct services for technical analysis, opportunity workflows, risk policy and broker execution.'}</p></div><Link to="/trading-bot" className="relative mt-8 inline-flex w-fit items-center gap-3 border-b border-sky pb-1 text-sm text-text no-underline hover:text-sky">{vi ? 'Khám phá kiến trúc' : 'Explore the architecture'} <span>↗</span></Link></article>
        </div>
      </section>

      <section className="border-y border-border bg-bg-surface/60"><div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 md:grid-cols-[.8fr_1.2fr] md:py-20"><div><p className="font-mono text-xs uppercase tracking-[.2em] text-accent">02 / {vi ? 'TRIẾT LÝ' : 'PHILOSOPHY'}</p><h2 className="mt-3 text-3xl font-semibold">{vi ? 'Quy trình trước dự đoán.' : 'Process before prediction.'}</h2><p className="mt-4 max-w-md text-sm leading-relaxed text-text-muted">{vi ? 'Các nguyên tắc này định hình cách chúng tôi trình bày kiến thức và thiết kế công nghệ. Chúng hỗ trợ ra quyết định có kỷ luật, không đảm bảo kết quả.' : 'These principles shape how the education is presented and how the technology is designed. They support disciplined decisions; they do not guarantee outcomes.'}</p></div><div className="grid gap-0 sm:grid-cols-2">{(vi ? [['01','Cấu trúc hơn nhiễu'],['02','Chất lượng hơn số lượng'],['03','Ưu tiên rủi ro'],['04','Bằng chứng hơn giả định'],['05','Kỷ luật hơn cảm xúc']] : [['01','Structure over noise'],['02','Quality over quantity'],['03','Risk before reward'],['04','Evidence over assumptions'],['05','Discipline over emotion']]).map(([num, label]) => <div key={num} className="flex items-center gap-5 border-t border-border py-4"><span className="font-mono text-xs text-accent">{num}</span><span className="text-sm font-medium">{label}</span></div>)}</div></div></section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-24"><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="font-mono text-xs uppercase tracking-[.2em] text-accent">03 / {vi ? 'BẮT ĐẦU HỌC' : 'LEARN THE MARKET'}</p><h2 className="mt-3 text-3xl font-semibold">{vi ? 'Khám phá chủ đề' : 'Explore the curriculum'}</h2></div><Link to="/knowledge-base" className="text-sm text-accent">{vi ? 'Xem toàn bộ chương trình' : 'View the full curriculum'} ↗</Link></div><div className="mt-8 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">{topics.map((item, index) => <Link key={item.path} to={item.path} className="group flex min-h-32 flex-col justify-between border border-border bg-bg-base p-5 no-underline hover:bg-bg-surface"><span className="font-mono text-xs text-text-muted">{vi ? 'CHỦ ĐỀ / 0' : 'TOPIC / 0'}{index+1}</span><span className="mt-6 flex items-center justify-between gap-3 text-sm text-text group-hover:text-accent">{item.label[lang]} <span aria-hidden="true">↗</span></span></Link>)}</div></section>
    </main>
  </div>;
}
