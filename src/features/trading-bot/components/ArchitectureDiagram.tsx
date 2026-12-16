import { useLanguage } from '../../../shared/hooks/useLanguage';
import { badgePoint, pathData, routePoints, type Box } from '../architecture/geometry';
import { layouts, links, nodes, steps, type LinkType, type NodeType } from '../architecture/model';

/** Kinds of connection differ by line and arrowhead, not by colour alone. */
const heads: Record<LinkType, 'arrow' | 'open' | 'hollow'> = {
  request: 'arrow',
  data: 'arrow',
  command: 'arrow',
  event: 'open',
  feedback: 'hollow',
};

const legend: { type: LinkType; en: string; vi: string }[] = [
  { type: 'data', en: 'Data', vi: 'Dữ liệu' },
  { type: 'event', en: 'Event', vi: 'Sự kiện' },
  { type: 'command', en: 'Command', vi: 'Lệnh thực thi' },
  { type: 'feedback', en: 'State returned', vi: 'Trạng thái trả về' },
  { type: 'request', en: 'Request', vi: 'Yêu cầu' },
];

function shape(type: NodeType, [x, y, w, h]: Box) {
  const rect = (r: number) =>
    `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
  switch (type) {
    case 'database':
      return {
        outline: `M${x} ${y + 9}a${w / 2} 9 0 0 1 ${w} 0V${y + h - 9}a${w / 2} 9 0 0 1 ${-w} 0Z`,
        detail: `M${x} ${y + 9}a${w / 2} 9 0 0 0 ${w} 0`,
      };
    case 'cache':
      return { outline: rect(12), detail: `M${x + 5} ${y + 5}h${w - 10}v${h - 10}h${10 - w}Z` };
    case 'broker':
      return { outline: rect(6), detail: `M${x + 8} ${y}v${h}M${x + w - 8} ${y}v${h}` };
    default:
      return { outline: rect(12), detail: undefined };
  }
}

function Markers({ prefix }: { prefix: string }) {
  const marker = (name: string, size: number, d: string) => (
    <marker id={`${prefix}-${name}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth={size} markerHeight={size} markerUnits="userSpaceOnUse" orient="auto">
      <path className={`av-arch-head-${name}`} d={d} />
    </marker>
  );
  return (
    <defs>
      {marker('arrow', 9, 'M0 0L10 5L0 10Z')}
      {marker('open', 10, 'M1 1L9 5L1 9')}
      {marker('hollow', 10, 'M1 1L9 5L1 9Z')}
    </defs>
  );
}

function Drawing({ name, lang }: { name: keyof typeof layouts; lang: 0 | 1 }) {
  const layout = layouts[name];
  const prefix = `av-arch-${name}`;
  const drawn = links.map((link) => {
    const route = layout.routes[link.id];
    const points = routePoints(route, layout.boxes[link.from], layout.boxes[link.to]);
    return { ...link, route, d: pathData(points), badge: link.step ? badgePoint(route, points) : undefined };
  });
  const [bx, by, bw, bh] = layout.runtime;

  return (
    <svg
      className={`av-arch-svg av-arch-${name}`}
      viewBox={`0 0 ${layout.view[0]} ${layout.view[1]}`}
      role="img"
      aria-label={lang ? 'Sơ đồ kiến trúc Trading Bot; các bước được liệt kê bên dưới' : 'Trading Bot architecture diagram; the steps are listed below'}
    >
      <Markers prefix={prefix} />
      <rect className="av-arch-boundary" x={bx} y={by} width={bw} height={bh} rx="16" />
      {drawn.map((link) => (
        <path key={link.id} className={`av-arch-link av-arch-link-${link.type}`} d={link.d} markerEnd={`url(#${prefix}-${heads[link.type]})`} />
      ))}
      {nodes.map((node) => {
        const box = layout.boxes[node.id];
        const [x, y, width, height] = box;
        const { outline, detail } = shape(node.type, box);
        const head = node.type === 'database' ? 14 : 0;
        const block = 21 + (node.tech ? 18 : 0) + node.lines.length * 18;
        const top = y + head + (height - head - block) / 2;
        const after = top + 21 + (node.tech ? 18 : 0);
        const centre = x + width / 2;
        return (
          <g key={node.id} className={`av-arch-node av-arch-node-${node.type}`} data-node={node.id}>
            <title>{node.role[lang]}</title>
            <path className="av-arch-shape" d={outline} />
            {detail && <path className="av-arch-detail" d={detail} />}
            <text className="av-arch-name" x={centre} y={top + 15}>{node.name[lang]}</text>
            {node.tech && <text className="av-arch-tech" x={centre} y={top + 33}>{node.tech}</text>}
            {node.lines.map((line, index) => (
              <text key={line[0]} className="av-arch-line" x={centre} y={after + index * 18 + 13}>{line[lang]}</text>
            ))}
          </g>
        );
      })}
      {/* Drawn after the lines, so no arrow strikes a caption through. */}
      <text className="av-arch-boundary-name" x={bx + 14} y={by + 18}>{lang ? 'Trading Bot · riêng tư' : 'Trading Bot · private'}</text>
      {drawn.map((link) => link.route.label && (
        <text key={link.id} className="av-arch-label" x={link.route.label[0]} y={link.route.label[1]} style={{ textAnchor: link.route.label[2] ?? 'middle' }}>{link.label[lang]}</text>
      ))}
      {drawn.map((link) => link.badge && (
        <g key={link.id} className="av-arch-badge">
          <circle cx={link.badge[0]} cy={link.badge[1]} r="11" />
          <text x={link.badge[0]} y={link.badge[1] + 4.5}>{link.step}</text>
        </g>
      ))}
    </svg>
  );
}

export function ArchitectureDiagram() {
  const { lang } = useLanguage();
  const vi = lang === 'vi';
  const index = vi ? 1 : 0;
  return <figure className="architecture-figure surface-card av-arch-figure" aria-label={vi ? 'Kiến trúc ApexVoid Trading Bot' : 'ApexVoid Trading Bot architecture'}>
    <div className="av-arch-content">
      <div className="av-arch-heading"><h3>{vi ? 'Luồng dữ liệu và quyết định' : 'Market data and decision flow'}</h3><p>{vi ? 'Từ dữ liệu thị trường đến thực thi lệnh' : 'From market feed to broker execution'}</p></div>
      <div>
        <Drawing name="wide" lang={index} />
        <Drawing name="narrow" lang={index} />
      </div>
      <ol className="av-arch-steps">
        {steps.map((step, position) => <li key={step[0]}><span aria-hidden="true">{position + 1}</span>{step[index]}</li>)}
      </ol>
      <ul className="av-arch-legend" aria-label={vi ? 'Chú giải đường nối' : 'Line key'}>
        {legend.map((item) => (
          <li key={item.type}>
            <svg viewBox="0 0 32 8" aria-hidden="true"><path className={`av-arch-link av-arch-link-${item.type}`} d="M1 4H31" /></svg>
            {vi ? item.vi : item.en}
          </li>
        ))}
      </ul>
      <figcaption className="av-arch-caption">{vi ? 'Redis chuyển dữ liệu thị trường, TradePlan V8 và lệnh hủy; Kafka chỉ chuyển sự kiện nghiệp vụ. cTrader Engine là dịch vụ duy nhất tương tác với môi giới.' : 'Redis carries market data, TradePlan V8 and cancel intents; Kafka carries business events only. The cTrader Engine is the only service that interacts with the broker.'}</figcaption>
    </div>
  </figure>;
}
