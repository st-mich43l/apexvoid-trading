import { Link } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';

export function PlatformFooter() {
  const { lang } = useLanguage();
  const vi = lang === 'vi';
  return <footer className="border-t border-border bg-bg-surface">
    <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:grid-cols-2 sm:px-8 lg:grid-cols-[1.4fr_1fr_1fr]">
      <div><Link to="/" className="font-semibold tracking-wide text-text no-underline">APEXVOID TRADING</Link><p className="mt-3 max-w-sm text-sm text-text-muted">{vi ? 'Học tập, hiểu thị trường và công nghệ giao dịch có cấu trúc.' : 'Trading education, market understanding and structured trading technology.'}</p></div>
      <div><p className="font-mono text-xs uppercase tracking-wider text-text-muted">{vi ? 'Khám phá' : 'Explore'}</p><div className="mt-3 flex flex-col gap-2 text-sm"><Link className="text-text hover:text-accent" to="/knowledge-base">{vi ? 'Kiến thức giao dịch' : 'Trading Knowledge Base'}</Link><Link className="text-text hover:text-accent" to="/trading-bot">ApexVoid Trading Bot</Link></div></div>
      <div><p className="font-mono text-xs uppercase tracking-wider text-text-muted">{vi ? 'Mã nguồn' : 'Source'}</p><div className="mt-3 flex flex-col gap-2 text-sm"><a className="text-text hover:text-accent" href="https://github.com/st-mich43l/apexvoid-trading" target="_blank" rel="noreferrer">Knowledge Base ↗</a><a className="text-text hover:text-accent" href="https://github.com/st-mich43l/apexvoid-trading-bot" target="_blank" rel="noreferrer">Trading Bot ↗</a></div></div>
    </div>
    <div className="border-t border-border px-5 py-4 text-center text-xs text-text-muted">{vi ? 'Tài liệu chỉ nhằm mục đích giáo dục, không phải lời khuyên tài chính. Giao dịch tự động có rủi ro tài chính; không có gì đảm bảo lợi nhuận.' : 'Educational material only, not financial advice. Automated trading involves financial risk; no outcome or profit is guaranteed.'} <span className="mx-1">·</span> © {new Date().getFullYear()} ApexVoid Trading</div>
  </footer>;
}
