// The Trading Bot drawing: components, connections and their two layouts.
// Checked against apexvoid-trading-bot at 80826c912775 (docs/architecture.md,
// redis-contract.md, transport/kafka.md, execution.md, docker-compose.yml).
import type { Box, Route } from './geometry.ts';

export type Text = readonly [en: string, vi: string];
export type NodeType = 'external' | 'service' | 'cache' | 'broker' | 'database';
export type LinkType = 'request' | 'event' | 'data' | 'command' | 'feedback';

export interface DiagramNode {
  id: string;
  type: NodeType;
  name: Text;
  tech?: string;
  lines: Text[];
  role: Text;
}

export interface DiagramLink {
  id: string;
  from: string;
  to: string;
  type: LinkType;
  label: Text;
  step?: number;
}

export interface Layout {
  view: [width: number, height: number];
  boxes: Record<string, Box>;
  routes: Record<string, Route>;
  runtime: Box;
}

const same = (value: string): Text => [value, value];

export const nodes: DiagramNode[] = [
  {
    id: 'broker', type: 'external', name: ['Broker', 'Sàn'], tech: 'cTrader', lines: [same('Open API')],
    role: ['Provides market data and executes orders.', 'Cung cấp dữ liệu thị trường và khớp lệnh.'],
  },
  {
    id: 'executor', type: 'service', name: same('ctrader-engine'), tech: '.NET 8',
    lines: [['Market feed and orders', 'Dữ liệu giá và đặt lệnh'], ['Positions, reconciliation', 'Vị thế, đối soát'], ['Final exposure fence', 'Chốt chặn rủi ro cuối']],
    role: ['The only service that talks to the broker. It sizes on live equity, applies the last exposure check, submits and reconciles.', 'Dịch vụ duy nhất làm việc với sàn. Tính khối lượng theo vốn thực, kiểm tra rủi ro lần cuối, gửi lệnh và đối soát.'],
  },
  {
    id: 'redis', type: 'cache', name: same('Redis'),
    lines: [['Live: bars, spot, zones,', 'Trực tiếp: nến, giá, vùng,'], ['plans, state, locks', 'kế hoạch, trạng thái, khóa']],
    role: ['Owns live operational data: closed bars, spot prices, the zone book, trade plans, plan state and locks.', 'Giữ dữ liệu vận hành trực tiếp: nến đã đóng, giá, sổ vùng, kế hoạch lệnh, trạng thái và khóa.'],
  },
  {
    id: 'analysis', type: 'service', name: same('analysis-engine'), tech: 'Go',
    lines: [['Structure, liquidity, zones', 'Cấu trúc, thanh khoản'], ['Sessions and strategies', 'Vùng, phiên, chiến lược'], ['Opportunity lifecycle', 'Vòng đời cơ hội']],
    role: ['Owns all technical market analysis. It has no account risk, exposure, messaging or broker access.', 'Sở hữu toàn bộ phân tích kỹ thuật. Không nắm rủi ro tài khoản, tin nhắn hay kết nối sàn.'],
  },
  {
    id: 'kafka', type: 'broker', name: same('Kafka'),
    lines: [['Durable', 'Sự kiện cơ hội'], ['lifecycle events', 'bền vững']],
    role: ['Carries durable opportunity lifecycle events. It carries no ticks, candles or orders.', 'Chở sự kiện vòng đời cơ hội bền vững. Không chở tick, nến hay lệnh.'],
  },
  {
    id: 'bot', type: 'service', name: same('algo-bot'), tech: 'Python',
    lines: [['Admission, arbitration', 'Sàng lọc, phân xử'], ['Exposure and risk policy', 'Chính sách rủi ro'], ['Builds the trade plan', 'Lập kế hoạch lệnh']],
    role: ['Decides which opportunity becomes a plan. It does not scan the market or rebuild the analysis.', 'Quyết định cơ hội nào thành kế hoạch. Không tự quét thị trường hay dựng lại phân tích.'],
  },
  {
    id: 'postgres', type: 'database', name: same('PostgreSQL'), lines: [['Ledger, journal', 'Sổ lệnh, nhật ký']],
    role: ['Owns durable business history: opportunities, trades, fills, results and the journal. It is not live execution state.', 'Giữ lịch sử nghiệp vụ bền vững: cơ hội, giao dịch, khớp lệnh, kết quả, nhật ký. Không phải trạng thái khớp lệnh trực tiếp.'],
  },
  {
    id: 'telegram', type: 'external', name: same('Telegram'), lines: [['Control, alerts', 'Điều khiển, báo']],
    role: ['Operator controls, alerts and notifications.', 'Điều khiển của người vận hành, cảnh báo và thông báo.'],
  },
];

export const links: DiagramLink[] = [
  { id: 'market', from: 'broker', to: 'executor', type: 'data', label: ['market data', 'dữ liệu giá'], step: 1 },
  { id: 'bars', from: 'executor', to: 'redis', type: 'data', label: ['bars, spot', 'nến, giá'], step: 2 },
  { id: 'wake', from: 'redis', to: 'analysis', type: 'event', label: ['bar close', 'đóng nến'], step: 3 },
  { id: 'zones', from: 'analysis', to: 'redis', type: 'data', label: ['zone book', 'zone book'] },
  { id: 'publish', from: 'analysis', to: 'kafka', type: 'event', label: ['lifecycle events', 'sự kiện vòng đời'], step: 4 },
  { id: 'consume', from: 'kafka', to: 'bot', type: 'event', label: ['consumes', 'tiêu thụ'] },
  { id: 'plan', from: 'bot', to: 'redis', type: 'command', label: ['trade plan', 'kế hoạch'], step: 5 },
  { id: 'claim', from: 'redis', to: 'executor', type: 'command', label: ['plan', 'kế hoạch'], step: 6 },
  { id: 'orders', from: 'executor', to: 'broker', type: 'command', label: ['orders', 'đặt lệnh'], step: 6 },
  { id: 'state', from: 'redis', to: 'bot', type: 'feedback', label: ['plan state', 'trạng thái'], step: 7 },
  { id: 'records', from: 'bot', to: 'postgres', type: 'data', label: ['records', 'ghi sổ'] },
  { id: 'notify', from: 'bot', to: 'telegram', type: 'request', label: ['alerts and control', 'báo và điều khiển'] },
];

export const steps: Text[] = [
  ['Market data arrives through the cTrader Open API.', 'Dữ liệu thị trường đến qua cTrader Open API.'],
  ['The execution service writes closed bars and spot prices to Redis.', 'Dịch vụ thực thi ghi nến đã đóng và giá hiện tại vào Redis.'],
  ['A bar-close event wakes the Go analysis engine.', 'Sự kiện đóng nến đánh thức bộ phân tích viết bằng Go.'],
  ['The engine publishes opportunity lifecycle events to Kafka.', 'Bộ phân tích phát sự kiện vòng đời cơ hội lên Kafka.'],
  ['The Algo Bot weighs admission, arbitration and risk, then writes a trade plan.', 'Algo Bot sàng lọc, phân xử, kiểm tra rủi ro rồi ghi kế hoạch lệnh.'],
  ['The execution service claims the plan, sizes on live equity, applies the final exposure fence and submits.', 'Dịch vụ thực thi nhận kế hoạch, tính khối lượng theo vốn thực, chốt chặn rủi ro cuối rồi gửi lệnh.'],
  ['Plan state returns to the Algo Bot for notifications and the journal.', 'Trạng thái kế hoạch trả về Algo Bot để thông báo và ghi nhật ký.'],
];

const wide: Layout = {
  view: [1180, 500],
  boxes: {
    broker: [0, 348, 136, 130],
    executor: [240, 348, 270, 130],
    redis: [240, 226, 720, 72],
    analysis: [240, 46, 270, 130],
    kafka: [566, 46, 150, 130],
    bot: [772, 46, 238, 130],
    postgres: [884, 372, 134, 84],
    telegram: [1064, 76, 116, 70],
  },
  routes: {
    market: { from: ['r', 388], to: ['l', 388], badge: [178, 388], label: [178, 366, 'middle'] },
    orders: { from: ['l', 440], to: ['r', 440], badge: [178, 440], label: [178, 470, 'middle'] },
    bars: { from: ['t', 320], to: ['b', 320], badge: [320, 323], label: [338, 328, 'start'] },
    claim: { from: ['b', 450], to: ['t', 450], badge: [450, 323], label: [468, 328, 'start'] },
    wake: { from: ['t', 320], to: ['b', 320], badge: [320, 201], label: [338, 206, 'start'] },
    zones: { from: ['b', 450], to: ['t', 450], label: [466, 206, 'start'] },
    publish: { from: ['r', 111], to: ['l', 111] },
    consume: { from: ['r', 111], to: ['l', 111] },
    plan: { from: ['b', 830], to: ['t', 830], badge: [830, 201], label: [812, 206, 'end'] },
    state: { from: ['t', 900], to: ['b', 900], badge: [900, 201], label: [916, 206, 'start'] },
    records: { from: ['b', 990], to: ['t', 990] },
    notify: { from: ['r', 111], to: ['l', 111] },
  },
  runtime: [218, 12, 814, 482],
};

const narrow: Layout = {
  view: [320, 1250],
  boxes: {
    broker: [40, 4, 240, 82],
    executor: [40, 166, 240, 140],
    redis: [40, 364, 240, 84],
    analysis: [40, 506, 240, 140],
    kafka: [40, 694, 240, 90],
    bot: [40, 832, 240, 140],
    postgres: [40, 1020, 240, 82],
    telegram: [40, 1168, 240, 66],
  },
  routes: {
    market: { from: ['b', 100], to: ['t', 100] },
    orders: { from: ['t', 220], to: ['b', 220] },
    bars: { from: ['b', 100], to: ['t', 100] },
    claim: { from: ['t', 220], to: ['b', 220] },
    wake: { from: ['b', 100], to: ['t', 100] },
    zones: { from: ['t', 220], to: ['b', 220] },
    publish: { from: 'b', to: 't' },
    consume: { from: 'b', to: 't' },
    plan: { from: 'r', to: 'r', rail: 298 },
    state: { from: 'l', to: 'l', rail: 22 },
    records: { from: 'b', to: 't' },
    notify: { from: ['r', 942], to: 'r', rail: 308 },
  },
  runtime: [14, 136, 292, 992],
};

export const layouts = { wide, narrow };
