/**
 * Research sources that lessons may cite, by id. Add an entry only after checking it.
 * `checked: 'content'` means the page or abstract was read and supports the note.
 * `checked: 'record'` means only the bibliographic record was confirmed: cite the work for
 * attribution, never for a specific claim, figure or page.
 */
export interface Source {
  id: string;
  authors: string;
  title: string;
  year: number;
  publication: string;
  url?: string;
  checked: 'content' | 'record';
  checkedOn: string;
  note: { en: string; vi: string };
}

const entry = (source: Source) => source;
const on = '2026-12-10';

export const sources = {
  'cftc-glossary': entry({
    id: 'cftc-glossary', authors: 'U.S. Commodity Futures Trading Commission', title: 'Futures Glossary', year: 2026, publication: 'cftc.gov',
    url: 'https://www.cftc.gov/LearnAndProtect/AdvisoriesAndArticles/CFTCGlossary/index.htm', checked: 'content', checkedOn: on,
    note: {
      en: 'Defines a stop order as one that becomes a market order when a price level is reached, and a stop-limit order as one that fills only at the limit price or better.',
      vi: 'Định nghĩa lệnh stop là lệnh trở thành lệnh thị trường khi giá chạm một mức, và lệnh stop-limit chỉ khớp tại giá giới hạn hoặc tốt hơn.',
    },
  }),
  'cftc-forex-advisory': entry({
    id: 'cftc-forex-advisory', authors: 'CFTC Office of Customer Education and Outreach', title: 'Customer Advisory: Eight Things You Should Know Before Trading Forex', year: 2022, publication: 'cftc.gov',
    url: 'https://www.cftc.gov/LearnAndProtect/AdvisoriesAndArticles/CustomerAdvisory_MustKnowForex.html', checked: 'content', checkedOn: on,
    note: {
      en: 'U.S. retail forex advisory: leverage amplifies gains and losses, and a customer can lose more than the margin or deposit.',
      vi: 'Khuyến cáo forex bán lẻ tại Mỹ: đòn bẩy khuếch đại cả lãi lẫn lỗ, và khách hàng có thể mất nhiều hơn tiền ký quỹ hoặc tiền đã nạp.',
    },
  }),
  'kelly-1956': entry({
    id: 'kelly-1956', authors: 'Kelly, J. L., Jr.', title: 'A New Interpretation of Information Rate', year: 1956, publication: 'Bell System Technical Journal 35(4), 917–926',
    url: 'https://doi.org/10.1002/j.1538-7305.1956.tb03809.x', checked: 'record', checkedOn: on,
    note: { en: 'Original paper behind the Kelly criterion.', vi: 'Bài báo gốc của tiêu chuẩn Kelly.' },
  }),
  'feller-1950': entry({
    id: 'feller-1950', authors: 'Feller, W.', title: 'An Introduction to Probability Theory and Its Applications', year: 1950, publication: 'Wiley', checked: 'record', checkedOn: on,
    note: { en: 'Standard textbook treatment of runs and the gambler’s ruin problem.', vi: 'Giáo trình chuẩn về chuỗi lặp và bài toán phá sản của người đánh bạc.' },
  }),
  'vince-1992': entry({
    id: 'vince-1992', authors: 'Vince, R.', title: 'The Mathematics of Money Management', year: 1992, publication: 'Wiley', checked: 'record', checkedOn: on,
    note: { en: 'Book on position sizing mathematics.', vi: 'Sách về toán học định cỡ vị thế.' },
  }),
  'tharp-1999': entry({
    id: 'tharp-1999', authors: 'Tharp, V. K.', title: 'Trade Your Way to Financial Freedom', year: 1999, publication: 'McGraw-Hill', checked: 'record', checkedOn: on,
    note: { en: 'The book most often associated with R-multiple vocabulary.', vi: 'Cuốn sách thường được gắn với thuật ngữ bội số R.' },
  }),
  'wilder-1978': entry({
    id: 'wilder-1978', authors: 'Wilder, J. W.', title: 'New Concepts in Technical Trading Systems', year: 1978, publication: 'Trend Research', checked: 'record', checkedOn: on,
    note: { en: 'Original source of Average True Range and RSI.', vi: 'Nguồn gốc của Average True Range và RSI.' },
  }),
  'harris-2002': entry({
    id: 'harris-2002', authors: 'Harris, L.', title: 'Trading and Exchanges: Market Microstructure for Practitioners', year: 2002, publication: 'Oxford University Press', checked: 'record', checkedOn: on,
    note: { en: 'Reference text on orders and market structure.', vi: 'Sách tham khảo về lệnh và cấu trúc thị trường.' },
  }),
  'aronson-2006': entry({
    id: 'aronson-2006', authors: 'Aronson, D. R.', title: 'Evidence-Based Technical Analysis', year: 2006, publication: 'Wiley', url: 'https://doi.org/10.1002/9781118268315', checked: 'record', checkedOn: on,
    note: { en: 'Applying statistical inference to trading rules.', vi: 'Áp dụng suy luận thống kê cho các quy tắc giao dịch.' },
  }),
  'murphy-1999': entry({
    id: 'murphy-1999', authors: 'Murphy, J. J.', title: 'Technical Analysis of the Financial Markets', year: 1999, publication: 'New York Institute of Finance', checked: 'record', checkedOn: on,
    note: { en: 'General technical analysis reference.', vi: 'Sách tham khảo tổng quát về phân tích kỹ thuật.' },
  }),
  'rhea-1932': entry({
    id: 'rhea-1932', authors: 'Rhea, R.', title: 'The Dow Theory', year: 1932, publication: 'Barron’s', checked: 'record', checkedOn: on,
    note: { en: 'Early systematic statement of Dow Theory.', vi: 'Một trong những trình bày hệ thống đầu tiên về Lý thuyết Dow.' },
  }),
  'osler-2001': entry({
    id: 'osler-2001', authors: 'Osler, C. L.', title: 'Currency Orders and Exchange-Rate Dynamics: Explaining the Success of Technical Analysis', year: 2001, publication: 'Federal Reserve Bank of New York Staff Reports 125',
    url: 'https://www.newyorkfed.org/research/staff_reports/sr125', checked: 'content', checkedOn: on,
    note: {
      en: 'Stop-loss and take-profit orders at one large FX dealing bank cluster at round numbers, differently by order type. Currency data, not gold.',
      vi: 'Lệnh cắt lỗ và chốt lời tại một ngân hàng ngoại hối lớn tụ quanh số tròn, khác nhau theo loại lệnh. Dữ liệu tiền tệ, không phải vàng.',
    },
  }),
  'osler-2002': entry({
    id: 'osler-2002', authors: 'Osler, C. L.', title: 'Stop-Loss Orders and Price Cascades in Currency Markets', year: 2002, publication: 'Federal Reserve Bank of New York Staff Reports 150',
    url: 'https://www.newyorkfed.org/research/staff_reports/sr150.html', checked: 'content', checkedOn: on,
    note: {
      en: 'Exchange rates move unusually fast where stop-loss orders cluster; most effects are significant for hours, not days. Currency data, not gold.',
      vi: 'Tỷ giá chạy nhanh bất thường ở nơi lệnh cắt lỗ tụ lại; phần lớn hiệu ứng có ý nghĩa trong vài giờ, không phải vài ngày. Dữ liệu tiền tệ, không phải vàng.',
    },
  }),
  'osler-2003': entry({
    id: 'osler-2003', authors: 'Osler, C. L.', title: 'Currency Orders and Exchange Rate Dynamics: An Explanation for the Predictive Success of Technical Analysis', year: 2003, publication: 'Journal of Finance 58(5), 1791–1819',
    url: 'https://doi.org/10.1111/1540-6261.00588', checked: 'content', checkedOn: on,
    note: { en: 'Journal version of the order-clustering study.', vi: 'Bản đăng tạp chí của nghiên cứu về sự tụ lệnh.' },
  }),
  'lo-mamaysky-wang-2000': entry({
    id: 'lo-mamaysky-wang-2000', authors: 'Lo, A. W., Mamaysky, H., Wang, J.', title: 'Foundations of Technical Analysis: Computational Algorithms, Statistical Inference, and Empirical Implementation', year: 2000, publication: 'Journal of Finance 55(4), 1705–1765',
    url: 'https://doi.org/10.1111/0022-1082.00265', checked: 'content', checkedOn: on,
    note: {
      en: 'Applies automated chart-pattern recognition to U.S. stocks from 1962 to 1996. It does not study gold or forex.',
      vi: 'Nhận dạng mô hình biểu đồ tự động trên cổ phiếu Mỹ giai đoạn 1962–1996. Không nghiên cứu vàng hay forex.',
    },
  }),
  'bis-2025': entry({
    id: 'bis-2025', authors: 'Bank for International Settlements', title: 'Triennial Central Bank Survey of foreign exchange and OTC derivatives markets in 2025', year: 2025, publication: 'bis.org',
    url: 'https://www.bis.org/statistics/rpfx25.htm', checked: 'content', checkedOn: on,
    note: { en: 'Official survey of FX and OTC derivatives turnover (April 2025 data).', vi: 'Khảo sát chính thức về khối lượng ngoại hối và phái sinh OTC (dữ liệu tháng 4/2025).' },
  }),
  'lbma-loco-london': entry({
    id: 'lbma-loco-london', authors: 'LBMA', title: 'About Loco London', year: 2026, publication: 'lbma.org.uk',
    url: 'https://www.lbma.org.uk/market-standards/about-loco-london', checked: 'content', checkedOn: on,
    note: { en: 'London gold trades directly between counterparties, without an exchange.', vi: 'Vàng London giao dịch trực tiếp giữa các đối tác, không qua sàn.' },
  }),
  'wgc-goldhub': entry({
    id: 'wgc-goldhub', authors: 'World Gold Council', title: 'Goldhub', year: 2026, publication: 'gold.org',
    url: 'https://www.gold.org/goldhub', checked: 'content', checkedOn: on,
    note: { en: 'World Gold Council portal for gold data and research.', vi: 'Cổng dữ liệu và nghiên cứu vàng của Hội đồng Vàng Thế giới.' },
  }),
};

export type SourceId = keyof typeof sources;
