import type { ReactNode } from 'react';
import { useLanguage } from '../../../shared/hooks/useLanguage';

type IconName = 'broker' | 'database' | 'analysis' | 'events' | 'bot' | 'chat';

const stages = [
  { name: 'cTrader Engine', tech: '.NET 8 · Open API', icon: 'broker', en: 'Market feed, account state and broker execution', vi: 'Dữ liệu thị trường, trạng thái tài khoản và thực thi lệnh' },
  { name: 'Redis', tech: 'Redis 7', icon: 'database', en: 'Market data, zone book, TradePlan stream and state', vi: 'Dữ liệu thị trường, zone book, luồng và trạng thái TradePlan' },
  { name: 'Analysis Engine', tech: 'Go 1.23', icon: 'analysis', en: 'Market structure, zones and opportunity lifecycle', vi: 'Cấu trúc thị trường, vùng giá và vòng đời cơ hội' },
  { name: 'Kafka', tech: 'Event streaming', icon: 'events', en: 'Durable opportunity events; no market bars', vi: 'Sự kiện cơ hội bền vững; không truyền nến giá' },
  { name: 'Algo Bot', tech: 'Python 3.12', icon: 'bot', en: 'Admission, arbitration, exposure, risk and journal', vi: 'Xét điều kiện, phân xử, mức tiếp xúc, rủi ro và nhật ký' },
] as const;

const links = [
  { en: 'Bars / spot', vi: 'Nến / giá', backEn: 'Plans / state', backVi: 'Lệnh / trạng thái' },
  { en: 'Bars / wake-up', vi: 'Nến / tín hiệu', backEn: 'Zone book', backVi: 'Zone book' },
  { en: 'Opportunity events', vi: 'Sự kiện cơ hội' },
  { en: 'Events', vi: 'Sự kiện' },
] as const;

function ServiceIcon({ name }: { name: IconName }) {
  const paths: Record<IconName, ReactNode> = {
    broker: <><path d="M3 20V4m0 16h18M7 14l4-5 4 3 5-7"/><path d="M16 5h4v4"/></>,
    database: <><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/></>,
    analysis: <><path d="M3 20V4m0 16h18M7 15V9m5 8V5m5 9V8"/><path d="m5 12 5-5 5 3 6-6"/></>,
    events: <><path d="M3 5h18M3 12h18M3 19h18"/><circle cx="8" cy="5" r="2" fill="currentColor"/><circle cx="16" cy="12" r="2" fill="currentColor"/><circle cx="10" cy="19" r="2" fill="currentColor"/></>,
    bot: <><circle cx="12" cy="5" r="3"/><circle cx="5" cy="19" r="3"/><circle cx="19" cy="19" r="3"/><path d="m10 8-4 8m8-8 4 8M8 19h8"/></>,
    chat: <path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H11l-6 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function FlowArrow({ reverse = false }: { reverse?: boolean }) {
  return <svg className={`av-arch-arrow${reverse ? ' av-arch-arrow-reverse' : ''}`} viewBox="0 0 36 12" fill="none" aria-hidden="true"><path d="M1 6h32m-5-5 6 5-6 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

function Connection({ link, vi }: { link: (typeof links)[number]; vi: boolean }) {
  return <div className="av-arch-connector">
    <div className="av-arch-edge"><span>{vi ? link.vi : link.en}</span><FlowArrow/></div>
    {'backEn' in link && <div className="av-arch-edge av-arch-edge-back"><FlowArrow reverse/><span>{vi ? link.backVi : link.backEn}</span></div>}
  </div>;
}

export function ArchitectureDiagram() {
  const { lang } = useLanguage();
  const vi = lang === 'vi';
  return <figure className="architecture-figure surface-card av-arch-figure" aria-label={vi ? 'Kiến trúc ApexVoid Trading Bot' : 'ApexVoid Trading Bot architecture'}>
    <div className="av-arch-content">
      <div className="av-arch-heading"><h3>{vi ? 'Luồng dữ liệu và quyết định' : 'Market data and decision flow'}</h3><p>{vi ? 'Từ dữ liệu thị trường đến thực thi lệnh' : 'From market feed to broker execution'}</p></div>
      <div className="av-arch-flow">
        {stages.map((stage, index) => <div className="av-arch-stage" key={stage.name}>
          <article className={`av-arch-node${index === 2 ? ' av-arch-node-core' : ''}`}>
            <div className="av-arch-node-icon"><ServiceIcon name={stage.icon}/></div>
            <h4>{stage.name}</h4>
            <p>{vi ? stage.vi : stage.en}</p>
            <span className="av-arch-tech">{stage.tech === 'Event streaming' && vi ? 'Luồng sự kiện' : stage.tech}</span>
          </article>
          {index < links.length && <Connection link={links[index]} vi={vi}/>}
        </div>)}
      </div>
      <div className="av-arch-bottom">
        <section className="av-arch-return" aria-label={vi ? 'Đường thực thi' : 'Execution return path'}>
          <h4>{vi ? 'Đường thực thi quay về' : 'Execution return path'}</h4>
          <div className="av-arch-return-route"><span>Algo Bot</span><FlowArrow/><span>Redis</span><FlowArrow/><span>cTrader Engine</span></div>
          <p>{vi ? 'TradePlan V8 và lệnh hủy đi qua Redis để cTrader Engine thực thi tại môi giới.' : 'TradePlan V8 and cancel intents travel through Redis to the cTrader Engine for broker execution.'}</p>
        </section>
        <section className="av-arch-support">
          <div className="av-arch-support-heading"><span className="av-arch-support-dot"/><h4>{vi ? 'Kết nối Algo Bot' : 'Connected to Algo Bot'}</h4></div>
          <div className="av-arch-support-grid">
            <article className="av-arch-support-node"><div className="av-arch-node-icon"><ServiceIcon name="database"/></div><h4>PostgreSQL</h4><p>{vi ? 'Lịch sử và nhật ký' : 'Durable records and journal'}</p></article>
            <article className="av-arch-support-node"><div className="av-arch-node-icon"><ServiceIcon name="chat"/></div><h4>Telegram</h4><p>{vi ? 'Điều khiển và thông báo' : 'Control and notifications'}</p></article>
          </div>
        </section>
      </div>
      <figcaption className="av-arch-caption">{vi ? 'Redis chuyển dữ liệu thị trường và TradePlan; Kafka chỉ chuyển sự kiện nghiệp vụ. cTrader Engine là dịch vụ duy nhất tương tác với môi giới.' : 'Redis carries market data and TradePlans; Kafka carries business events only. The cTrader Engine is the only service that interacts with the broker.'}</figcaption>
    </div>
  </figure>;
}
