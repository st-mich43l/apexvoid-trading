export type ToolSlug = 'position-size' | 'entry-zone' | 'atr-stop' | 'risk-reward' | 'session-clock' | 'expectancy' | 'pip-value' | 'drawdown';

export interface ToolEntry {
  slug: ToolSlug;
  path: `/tools/${ToolSlug}`;
  group: 'plan' | 'context' | 'review';
  name: { en: string; vi: string };
  summary: { en: string; vi: string };
  /** SVG path data on a 24 x 24 grid. */
  icon: string;
  /** Lessons that use this tool; the link appears on those lessons and the tool page links back. */
  lessons: readonly string[];
}

const lesson = (path: string) => `/knowledge-base/${path}`;

export const toolCatalog: readonly ToolEntry[] = [
  {
    slug: 'position-size', path: '/tools/position-size', group: 'plan',
    name: { en: 'Position Size Calculator', vi: 'Máy tính khối lượng vị thế' },
    summary: { en: 'Turn a risk budget and a stop into a broker-valid lot size, costs included.', vi: 'Đổi ngân sách rủi ro và điểm dừng lỗ thành số lot hợp lệ với broker, đã tính chi phí.' },
    icon: 'M4 20V10m5 10V4m5 16v-7m5 7V8M3 20h18',
    lessons: ['risk-management/position-sizing', 'risk-management/why-risk-is-everything', 'risk-management/the-risk-checklist', 'volatility/volatility-and-position-size', 'strategies/trend-following-pullback', 'strategies/breakout-retest'].map(lesson),
  },
  {
    slug: 'entry-zone', path: '/tools/entry-zone', group: 'plan',
    name: { en: 'Entry Zone Planner', vi: 'Công cụ lập vùng vào lệnh' },
    summary: { en: 'Plan a ladder across a zone with one structural stop and every partial fill shown.', vi: 'Chia lệnh trong một vùng với một điểm dừng cấu trúc, thấy rõ từng kịch bản khớp một phần.' },
    icon: 'M3 6h18M3 12h18M3 18h18M8 4v4m8 2v4m-6 2v4',
    lessons: ['risk-management/scaling-into-a-zone', 'support-resistance/supply-and-demand-zones', 'support-resistance/zone-quality', 'order-block/mitigation-retest', 'smc/fvg'].map(lesson),
  },
  {
    slug: 'atr-stop', path: '/tools/atr-stop', group: 'plan',
    name: { en: 'ATR and Structural Stop Planner', vi: 'Lập điểm dừng theo cấu trúc và ATR' },
    summary: { en: 'Place the stop beyond structure with an ATR buffer, then decide whether the trade still pays.', vi: 'Đặt điểm dừng ngoài cấu trúc kèm đệm ATR, rồi xét xem lệnh còn đáng không.' },
    icon: 'M3 17l5-6 4 3 5-7 4 3M3 21h18M12 3v4m0 0-2-2m2 2 2-2',
    lessons: ['volatility/atr-explained', 'volatility/atr-based-stops', 'volatility/volatility-and-position-size', 'risk-management/trade-management-and-stops'].map(lesson),
  },
  {
    slug: 'risk-reward', path: '/tools/risk-reward', group: 'plan',
    name: { en: 'Risk-to-Reward Calculator', vi: 'Máy tính rủi ro / lợi nhuận' },
    summary: { en: 'Gross and net R for partial targets, with the win rate each plan needs.', vi: 'R trước và sau chi phí cho nhiều mục tiêu chốt lời, kèm tỷ lệ thắng cần đạt.' },
    icon: 'M12 3v18M4 8h8m0 8h8M6 5l-2 3 2 3m12 2 2 3-2 3',
    lessons: ['risk-management/breakeven-math', 'risk-management/trade-management-and-stops', 'risk-management/the-risk-checklist', 'strategies/trend-following-pullback', 'strategies/breakout-retest'].map(lesson),
  },
  {
    slug: 'session-clock', path: '/tools/session-clock', group: 'context',
    name: { en: 'Trading Session Clock', vi: 'Đồng hồ phiên giao dịch' },
    summary: { en: 'Sydney, Tokyo, London and New York on any date, with each daylight-saving rule applied.', vi: 'Sydney, Tokyo, London và New York theo từng ngày, áp dụng đúng giờ mùa hè của từng nơi.' },
    icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 4v5l3.5 2',
    lessons: ['ict/killzones-sessions', 'key-levels/session-high-low', 'gold-context/the-economic-calendar', 'gold-context/trading-around-news'].map(lesson),
  },
  {
    slug: 'pip-value', path: '/tools/pip-value', group: 'context',
    name: { en: 'Pip and Tick Calculator', vi: 'Máy tính giá trị pip và tick' },
    summary: { en: 'What one pip or tick is worth for gold and forex, in your account currency.', vi: 'Một pip hay một tick của vàng và forex đáng giá bao nhiêu theo tiền tài khoản.' },
    icon: 'M4 16h16M4 16v-4m4 4v-2m4 2v-6m4 6v-2m4 2v-4M4 20h16',
    lessons: ['risk-management/position-sizing', 'together/glossary'].map(lesson),
  },
  {
    slug: 'expectancy', path: '/tools/expectancy', group: 'review',
    name: { en: 'Expectancy Lab', vi: 'Phòng thí nghiệm kỳ vọng' },
    summary: { en: 'Net expectancy after costs, and how widely the same edge can vary.', vi: 'Kỳ vọng sau chi phí, và cùng một lợi thế có thể dao động rộng đến mức nào.' },
    icon: 'M3 3v18h18M7 15l3-4 3 2 6-7m-4 0h4v4',
    lessons: ['risk-management/expectancy', 'risk-management/breakeven-math', 'risk-management/risk-of-ruin-and-streaks'].map(lesson),
  },
  {
    slug: 'drawdown', path: '/tools/drawdown', group: 'review',
    name: { en: 'Drawdown Simulator', vi: 'Mô phỏng sụt giảm vốn' },
    summary: { en: 'Recovery arithmetic, losing-streak odds and seeded simulations of equity paths.', vi: 'Toán phục hồi, xác suất chuỗi thua và mô phỏng đường vốn có thể lặp lại.' },
    icon: 'M3 6l6 6 4-3 8 9m0 0v-5m0 5h-5',
    lessons: ['risk-management/drawdown-recovery', 'risk-management/risk-of-ruin-and-streaks', 'risk-management/why-risk-is-everything'].map(lesson),
  },
];

export const toolGroups = [
  { id: 'plan', name: { en: 'Plan a trade', vi: 'Lập kế hoạch lệnh' } },
  { id: 'context', name: { en: 'Check the context', vi: 'Kiểm tra bối cảnh' } },
  { id: 'review', name: { en: 'Stress-test the numbers', vi: 'Thử thách con số' } },
] as const;

export const toolsForLesson = (path: string) => toolCatalog.filter(tool => tool.lessons.includes(path));
