import { useLanguage } from '../../../shared/hooks/useLanguage';

const stages = [
  { name: 'cTrader Engine', tech: '.NET 8 · Open API', en: 'Market feed, account state and broker execution', vi: 'Nguồn dữ liệu, trạng thái tài khoản và thực thi lệnh' },
  { name: 'Redis', tech: 'Redis 7', en: 'Closed bars, spot, zone book and TradePlan stream', vi: 'Nến đóng, giá, zone book và luồng TradePlan' },
  { name: 'Analysis Engine', tech: 'Go 1.23', en: 'Market structure, zones and opportunity lifecycle', vi: 'Cấu trúc, vùng giá và vòng đời cơ hội' },
  { name: 'Kafka', tech: 'Kafka', en: 'Durable opportunity events, not market bars', vi: 'Sự kiện cơ hội bền vững, không chứa nến giá' },
  { name: 'Algo Bot', tech: 'Python 3.12', en: 'Admission, arbitration, exposure, risk and journal', vi: 'Xét điều kiện, phân xử, mức tiếp xúc, rủi ro và nhật ký' },
];

function DesktopDiagram({ vi }: { vi: boolean }) {
  return <svg viewBox="0 0 1320 560" role="img" aria-labelledby="diagram-title diagram-desc" className="architecture-svg hidden w-full xl:block">
    <title id="diagram-title">{vi ? 'Kiến trúc ApexVoid Trading Bot' : 'ApexVoid Trading Bot architecture'}</title>
    <desc id="diagram-desc">{vi ? 'cTrader Engine gửi nến và giá vào Redis. Analysis Engine Go đọc Redis, phát vòng đời cơ hội qua Kafka đến Algo Bot Python. Bot ghi TradePlan vào Redis để cTrader Engine thực thi; PostgreSQL và Telegram là các dịch vụ hỗ trợ Bot.' : 'The cTrader Engine sends bars and spot to Redis. The Go Analysis Engine reads Redis and publishes opportunity lifecycle events through Kafka to the Python Algo Bot. The bot writes TradePlans to Redis for the cTrader Engine to execute; PostgreSQL and Telegram support the bot.'}</desc>
    <defs><marker id="arch-arrow" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M0 0 9 4.5 0 9Z" fill="var(--av-accent)"/></marker><marker id="arch-arrow-muted" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M0 0 9 4.5 0 9Z" fill="var(--av-muted)"/></marker></defs>
    <text x="30" y="52" fontFamily="var(--font-sans)" fontSize="13" fontWeight="600" fill="var(--av-muted)">{vi ? 'LUỒNG DỮ LIỆU VÀ QUYẾT ĐỊNH' : 'MARKET DATA AND DECISION FLOW'}</text>

    <path d="M211 227H270" stroke="var(--av-accent)" strokeWidth="2" markerEnd="url(#arch-arrow)"/><path d="M270 259H211" stroke="var(--av-muted)" strokeWidth="1.5" markerEnd="url(#arch-arrow-muted)"/>
    <text x="240" y="207" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="11" fill="var(--av-muted)">{vi ? 'nến · giá' : 'bars · spot'}</text><text x="240" y="280" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="11" fill="var(--av-muted)">{vi ? 'lệnh · trạng thái' : 'plans · state'}</text>
    <path d="M456 227H515" stroke="var(--av-sky)" strokeWidth="2" markerEnd="url(#arch-arrow)"/><path d="M515 259H456" stroke="var(--av-muted)" strokeWidth="1.5" markerEnd="url(#arch-arrow-muted)"/>
    <text x="486" y="207" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="11" fill="var(--av-muted)">{vi ? 'nến' : 'bars'}</text><text x="486" y="280" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="11" fill="var(--av-muted)">{vi ? 'zone book' : 'zone book'}</text>
    <path d="M742 242H800" stroke="var(--av-accent)" strokeWidth="2" markerEnd="url(#arch-arrow)"/><text x="771" y="222" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="11" fill="var(--av-muted)">{vi ? 'vòng đời cơ hội' : 'opportunity lifecycle'}</text>
    <path d="M979 242H1038" stroke="var(--av-accent)" strokeWidth="2" markerEnd="url(#arch-arrow)"/><text x="1008" y="222" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="11" fill="var(--av-muted)">{vi ? 'sự kiện' : 'events'}</text>

    <g>
      <rect x="30" y="170" width="180" height="154" rx="15" fill="var(--av-surface)" stroke="var(--av-border)" strokeWidth="1.5"/>
      <g transform="translate(50 190)" fill="none" stroke="var(--av-sky)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 22 9 5l6 17M5 16h9M24 22V7l8-3v18M21 22h15"/><circle cx="31" cy="9" r="1.5" fill="var(--av-sky)"/></g>
      <text x="50" y="254" fontFamily="var(--font-sans)" fontSize="16" fontWeight="650" fill="var(--av-text)">cTrader Engine</text>
      <text x="50" y="277" fontFamily="var(--font-sans)" fontSize="12" fill="var(--av-muted)">Feed · account · execution</text>
      <text x="50" y="302" fontFamily="var(--font-mono)" fontSize="11" fill="var(--av-sky)">.NET 8 / Open API</text>
    </g>
    <g>
      <rect x="275" y="170" width="180" height="154" rx="15" fill="var(--av-surface)" stroke="var(--av-border)" strokeWidth="1.5"/>
      <g transform="translate(296 194)" fill="none" stroke="var(--av-accent)" strokeWidth="1.7"><ellipse cx="15" cy="5" rx="13" ry="4"/><path d="M2 5v18c0 2.3 5.8 4 13 4s13-1.7 13-4V5M2 14c0 2.2 5.8 4 13 4s13-1.8 13-4"/></g>
      <text x="296" y="254" fontFamily="var(--font-sans)" fontSize="16" fontWeight="650" fill="var(--av-text)">Redis</text>
      <text x="296" y="277" fontFamily="var(--font-sans)" fontSize="12" fill="var(--av-muted)">{vi ? 'Dữ liệu thị trường · zone book' : 'Market data · zone book'}</text>
      <text x="296" y="302" fontFamily="var(--font-sans)" fontSize="12" fill="var(--av-muted)">TradePlan stream · state</text>
    </g>
    <g>
      <rect x="520" y="148" width="220" height="188" rx="16" fill="var(--av-elevated)" stroke="var(--av-accent)" strokeWidth="2"/>
      <circle cx="700" cy="177" r="4" fill="var(--av-accent)"/><circle cx="700" cy="177" r="9" fill="none" stroke="var(--av-accent)" strokeOpacity=".35"/>
      <g transform="translate(542 174)" fill="none" stroke="var(--av-accent)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M1 27V5m9 22V1m9 26V12m9 15V7M0 31h31"/><path d="m2 21 7-7 6 4 12-12"/></g>
      <text x="542" y="248" fontFamily="var(--font-sans)" fontSize="19" fontWeight="700" fill="var(--av-text)">Analysis Engine</text>
      <text x="542" y="272" fontFamily="var(--font-sans)" fontSize="12" fill="var(--av-muted)">{vi ? 'Cấu trúc · vùng · chiến lược' : 'Structure · zones · strategies'}</text>
      <text x="542" y="301" fontFamily="var(--font-mono)" fontSize="12" fill="var(--av-accent)">Go 1.23</text>
      <text x="542" y="320" fontFamily="var(--font-sans)" fontSize="11" fill="var(--av-muted)">{vi ? 'Tạo vòng đời cơ hội' : 'Owns opportunity lifecycle'}</text>
    </g>
    <g>
      <rect x="805" y="170" width="175" height="154" rx="15" fill="var(--av-surface)" stroke="var(--av-border)" strokeWidth="1.5"/>
      <g transform="translate(826 194)" fill="none" stroke="var(--av-sky)" strokeWidth="1.8" strokeLinecap="round"><path d="M2 5h26M2 14h26M2 23h26"/><circle cx="8" cy="5" r="2" fill="var(--av-sky)"/><circle cx="20" cy="14" r="2" fill="var(--av-sky)"/><circle cx="12" cy="23" r="2" fill="var(--av-sky)"/></g>
      <text x="826" y="254" fontFamily="var(--font-sans)" fontSize="16" fontWeight="650" fill="var(--av-text)">Kafka</text>
      <text x="826" y="277" fontFamily="var(--font-sans)" fontSize="12" fill="var(--av-muted)">{vi ? 'Sự kiện cơ hội bền vững' : 'Durable opportunity events'}</text>
      <text x="826" y="302" fontFamily="var(--font-sans)" fontSize="12" fill="var(--av-muted)">{vi ? 'Không truyền nến' : 'No market bars'}</text>
    </g>
    <g>
      <rect x="1045" y="170" width="245" height="154" rx="15" fill="var(--av-surface)" stroke="var(--av-border)" strokeWidth="1.5"/>
      <g transform="translate(1067 192)" fill="none" stroke="var(--av-sky)" strokeWidth="1.7" strokeLinecap="round"><circle cx="15" cy="5" r="4"/><circle cx="4" cy="24" r="4"/><circle cx="26" cy="24" r="4"/><path d="m12 9-6 11m12-11 6 11M8 24h14"/></g>
      <text x="1067" y="254" fontFamily="var(--font-sans)" fontSize="16" fontWeight="650" fill="var(--av-text)">Algo Bot</text>
      <text x="1067" y="277" fontFamily="var(--font-sans)" fontSize="12" fill="var(--av-muted)">{vi ? 'Xét điều kiện · phân xử' : 'Admission · arbitration'}</text>
      <text x="1067" y="302" fontFamily="var(--font-sans)" fontSize="12" fill="var(--av-muted)">{vi ? 'Rủi ro · TradePlan · nhật ký' : 'Risk · TradePlan · journal'}</text>
      <text x="1230" y="195" textAnchor="end" fontFamily="var(--font-mono)" fontSize="11" fill="var(--av-sky)">Python 3.12</text>
    </g>

    <path d="M1167 326 C1135 368 1000 385 790 385 S493 365 392 326" fill="none" stroke="var(--av-accent)" strokeWidth="2" strokeDasharray="6 5" markerEnd="url(#arch-arrow)"/>
    <rect x="575" y="365" width="245" height="27" rx="13.5" fill="var(--av-bg)" stroke="var(--av-border)"/><text x="697" y="383" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="11" fontWeight="600" fill="var(--av-accent)">{vi ? 'TradePlan V8 · lệnh hủy → Redis' : 'TradePlan V8 · cancel intents → Redis'}</text>
    <path d="M1154 326v76M1254 326v76" fill="none" stroke="var(--av-muted)" strokeOpacity=".6" strokeWidth="1.5" markerEnd="url(#arch-arrow-muted)"/>
    <g><rect x="1067" y="414" width="96" height="63" rx="12" fill="var(--av-surface)" stroke="var(--av-border)"/><ellipse cx="1088" cy="434" rx="9" ry="3" fill="none" stroke="var(--av-sky)"/><path d="M1079 434v16c0 4 18 4 18 0v-16m-18 8c0 4 18 4 18 0" fill="none" stroke="var(--av-sky)"/><text x="1100" y="467" fontFamily="var(--font-sans)" fontSize="11" fill="var(--av-text)">PostgreSQL</text></g>
    <g><rect x="1180" y="414" width="110" height="63" rx="12" fill="var(--av-surface)" stroke="var(--av-border)"/><path d="M1200 431h20a7 7 0 0 1 7 7v5a7 7 0 0 1-7 7h-6l-7 5v-5a7 7 0 0 1-7-7v-5a7 7 0 0 1 7-7Z" fill="none" stroke="var(--av-sky)"/><text x="1245" y="467" fontFamily="var(--font-sans)" fontSize="11" fill="var(--av-text)">Telegram</text></g>
    <text x="30" y="510" fontFamily="var(--font-sans)" fontSize="12" fill="var(--av-muted)">{vi ? 'Redis là luồng dữ liệu thị trường và TradePlan; Kafka chỉ chuyển sự kiện nghiệp vụ. PostgreSQL lưu lịch sử bền vững; Telegram kết nối Algo Bot.' : 'Redis carries market data and TradePlans; Kafka carries business events only. PostgreSQL stores durable records; Telegram connects to the Algo Bot.'}</text>
  </svg>;
}

export function ArchitectureDiagram() {
  const { lang } = useLanguage();
  const vi = lang === 'vi';
  return <figure className="architecture-figure surface-card overflow-hidden p-4 sm:p-6">
    <DesktopDiagram vi={vi}/>
    <div className="architecture-mobile xl:hidden">
      <div className="mb-5"><p className="text-sm font-semibold">{vi ? 'LUỒNG DỮ LIỆU VÀ QUYẾT ĐỊNH' : 'MARKET DATA AND DECISION FLOW'}</p><p className="mb-0 mt-1 text-xs leading-5 text-text-muted">{vi ? 'Redis mang dữ liệu thị trường và TradePlan. Kafka chuyển vòng đời cơ hội.' : 'Redis carries market data and TradePlans. Kafka carries opportunity lifecycle events.'}</p></div>
      <div className="space-y-0">{stages.map((stage, index) => <div key={stage.name}>
        <article className={`architecture-mobile-node flex items-start gap-3 rounded-xl border p-4 ${index === 2 ? 'border-accent bg-bg-elevated' : 'border-border bg-bg-base'}`}><span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${index === 2 ? 'bg-accent/12 text-accent' : 'bg-bg-elevated text-sky'}`}><span className="font-mono text-xs">{String(index + 1).padStart(2, '0')}</span></span><div className="min-w-0"><div className="flex flex-wrap items-center gap-x-2 gap-y-1"><h3 className="m-0 text-base font-semibold">{stage.name}</h3><span className="font-mono text-[10px] text-sky">{stage.tech}</span></div><p className="mb-0 mt-1 text-sm leading-5 text-text-muted">{vi ? stage.vi : stage.en}</p></div></article>
        {index < stages.length - 1 && <div className="architecture-mobile-link flex min-h-12 items-center gap-3 pl-8"><span className="block h-8 w-px bg-accent/60"/><span className="text-xs leading-5 text-text-muted">{index === 0 ? (vi ? 'Nến · giá · trạng thái' : 'Bars · spot · plan state') : index === 1 ? (vi ? 'Nến · wake-up' : 'Bars · bar-close wake-up') : index === 2 ? (vi ? 'Vòng đời cơ hội' : 'Opportunity lifecycle') : (vi ? 'Sự kiện cơ hội' : 'Opportunity events')}</span></div>}
      </div>)}</div>
      <div className="architecture-return mt-4 rounded-xl border border-accent/35 bg-accent/5 p-4"><p className="mb-1 text-sm font-semibold">{vi ? 'Đường thực thi quay về' : 'Execution path back to cTrader'}</p><p className="mb-0 text-sm leading-6 text-text-muted">{vi ? 'Algo Bot tạo TradePlan V8 và lệnh hủy trong Redis → cTrader Engine nhận kế hoạch → gửi lệnh đến môi giới. Trạng thái lệnh và xác nhận được ghi lại.' : 'The Algo Bot writes TradePlan V8 and cancel intents to Redis → cTrader Engine reads the plan → broker orders are submitted. Plan state and acknowledgements are recorded.'}</p><div className="mt-3 flex flex-wrap gap-2 text-xs"><span className="rounded-md bg-bg-base px-2.5 py-1.5 font-mono text-text-muted">Redis · TradePlan</span><span className="rounded-md bg-bg-base px-2.5 py-1.5 font-mono text-text-muted">cTrader Engine</span></div></div>
      <div className="mt-3 grid grid-cols-2 gap-3"><div className="rounded-xl border border-border bg-bg-base p-3"><span className="text-xs text-text-muted">{vi ? 'DỮ LIỆU BỀN VỮNG' : 'DURABLE RECORDS'}</span><p className="mb-0 mt-1 text-sm font-semibold">PostgreSQL</p><p className="mb-0 mt-1 text-xs text-text-muted">{vi ? 'Cơ hội · kế hoạch · nhật ký' : 'Opportunities · plans · journal'}</p></div><div className="rounded-xl border border-border bg-bg-base p-3"><span className="text-xs text-text-muted">{vi ? 'ĐIỀU KHIỂN VÀ THÔNG BÁO' : 'CONTROL AND NOTIFICATIONS'}</span><p className="mb-0 mt-1 text-sm font-semibold">Telegram</p><p className="mb-0 mt-1 text-xs text-text-muted">{vi ? 'Kết nối Algo Bot' : 'Connected to Algo Bot'}</p></div></div>
    </div>
    <figcaption className="mt-4 text-xs leading-5 text-text-muted xl:hidden">{vi ? 'Phân tích và chính sách rủi ro nằm trong các dịch vụ riêng. cTrader Engine là dịch vụ duy nhất tương tác với môi giới.' : 'Analysis and risk policy belong to separate services. The cTrader Engine is the only service that interacts with the broker.'}</figcaption>
  </figure>;
}
