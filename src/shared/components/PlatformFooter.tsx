import { Link } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';
import { ApexVoidLogo } from './ApexVoidLogo';

export function PlatformFooter() {
  const { lang } = useLanguage();
  const vi = lang === 'vi';
  return <footer className="platform-footer border-t border-border bg-bg-surface">
    <div className="site-container grid gap-8 py-9 sm:grid-cols-2 lg:grid-cols-[1.4fr_.85fr_1fr_1fr] lg:gap-10 lg:py-11">
      <div className="max-w-sm"><Link to="/" className="brand-lockup inline-flex items-center rounded-md no-underline" aria-label="ApexVoid Trading home"><ApexVoidLogo variant="lockup" size={40} /></Link><p className="mb-0 mt-3 text-sm leading-6 text-text-muted">{vi ? 'Kiến thức giao dịch, hiểu biết thị trường và công nghệ có cấu trúc.' : 'Trading education, market understanding and thoughtfully structured technology.'}</p></div>
      <div><h2 className="mb-3 text-sm font-semibold">{vi ? 'Khám phá' : 'Explore'}</h2><ul className="space-y-2 text-sm"><li><Link className="text-text-muted no-underline hover:text-accent" to="/">{vi ? 'Trang chủ' : 'Home'}</Link></li><li><Link className="text-text-muted no-underline hover:text-accent" to="/knowledge-base">{vi ? 'Thư viện kiến thức' : 'Knowledge Base'}</Link></li><li><Link className="text-text-muted no-underline hover:text-accent" to="/trading-bot">ApexVoid Trading Bot</Link></li></ul></div>
      <div><h2 className="mb-3 text-sm font-semibold">{vi ? 'Học tập' : 'Study'}</h2><ul className="space-y-2 text-sm"><li><Link className="text-text-muted no-underline hover:text-accent" to="/knowledge-base/start-here/introduction">{vi ? 'Bắt đầu tại đây' : 'Start here'}</Link></li><li><Link className="text-text-muted no-underline hover:text-accent" to="/knowledge-base/foundations/market-structure">{vi ? 'Cấu trúc thị trường' : 'Market structure'}</Link></li><li><Link className="text-text-muted no-underline hover:text-accent" to="/knowledge-base/risk-management/why-risk-is-everything">{vi ? 'Quản lý rủi ro' : 'Risk management'}</Link></li></ul></div>
      <div><h2 className="mb-3 text-sm font-semibold">{vi ? 'Nguồn' : 'Sources'}</h2><ul className="space-y-2 text-sm"><li><a className="text-text-muted no-underline hover:text-accent" href="https://github.com/st-mich43l/apexvoid-trading" target="_blank" rel="noreferrer">{vi ? 'Kho mã Knowledge Base' : 'Knowledge Base repository'} ↗</a></li><li><a className="text-text-muted no-underline hover:text-accent" href="https://github.com/st-mich43l/apexvoid-trading-bot" target="_blank" rel="noreferrer">{vi ? 'Kho mã Trading Bot' : 'Trading Bot repository'} ↗</a></li></ul></div>
    </div>
    <div className="border-t border-border"><div className="site-container flex flex-col gap-2 py-4 text-xs leading-5 text-text-muted sm:flex-row sm:items-center sm:justify-between"><p className="mb-0 max-w-4xl">{vi ? 'Tài liệu chỉ nhằm mục đích giáo dục, không phải lời khuyên tài chính. Giao dịch tự động có rủi ro và không đảm bảo lợi nhuận.' : 'Educational material only, not financial advice. Automated trading involves risk and does not guarantee profit.'}</p><p className="mb-0 shrink-0">© {new Date().getFullYear()} ApexVoid Trading</p></div></div>
  </footer>;
}
