import { useLanguage } from '../../../shared/hooks/useLanguage';

/** Inline bilingual copy: `t('Entry', 'Giá vào')`. */
export function useCopy() {
  const { lang } = useLanguage();
  const vi = lang === 'vi';
  return { lang, vi, t: (en: string, viText: string) => (vi ? viText : en) };
}

export type Translate = ReturnType<typeof useCopy>['t'];

/** Reads a number field; an empty field is not zero. */
export const num = (value: string) => (value.trim() === '' ? Number.NaN : Number(value));
export const optional = (value: string) => (value.trim() === '' ? undefined : Number(value));

export const fixed = (value: number, digits = 2) => (Number.isFinite(value) ? value.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits }) : '—');
export const percent = (fraction: number, digits = 1) => (Number.isFinite(fraction) ? `${fixed(fraction * 100, digits)}%` : '—');
export const signed = (value: number, digits = 2) => `${value > 0 ? '+' : ''}${fixed(value, digits)}`;

const messages: Record<string, [string, string]> = {
  'Invalid stop direction': ['The stop must be below every entry for a long, and above every entry for a short.', 'Điểm dừng phải thấp hơn mọi giá vào với lệnh mua, và cao hơn mọi giá vào với lệnh bán.'],
  'Invalid target direction': ['Each target must be above the entry for a long, and below it for a short.', 'Mỗi mục tiêu phải cao hơn giá vào với lệnh mua, và thấp hơn với lệnh bán.'],
  'Duplicate entry prices': ['Two legs round to the same price tick. Each entry price must be different.', 'Hai lệnh làm tròn về cùng một bước giá. Mỗi giá vào phải khác nhau.'],
  'Target shares must total 100%': ['The shares closed at the targets must add up to 100%.', 'Tỷ trọng chốt ở các mục tiêu phải cộng lại bằng 100%.'],
  'Invalid entry': ['Enter an entry price above zero.', 'Hãy nhập giá vào lớn hơn 0.'],
  'Invalid stop': ['Enter a stop price above zero.', 'Hãy nhập giá dừng lỗ lớn hơn 0.'],
  'Invalid price': ['Enter every price as a number above zero.', 'Hãy nhập mọi mức giá là số lớn hơn 0.'],
  'Invalid balance': ['Enter an account balance above zero.', 'Hãy nhập số dư tài khoản lớn hơn 0.'],
  'Invalid risk percent': ['Risk per trade must be above 0% and at most 100%.', 'Rủi ro mỗi lệnh phải lớn hơn 0% và không quá 100%.'],
  'Invalid risk budget': ['The risk budget must be above zero.', 'Ngân sách rủi ro phải lớn hơn 0.'],
  'Invalid costs': ['Costs must be zero or more.', 'Chi phí phải bằng 0 hoặc lớn hơn.'],
  'Invalid quoteToAccount': ['Enter the currency conversion rate.', 'Hãy nhập tỷ giá quy đổi tiền tệ.'],
  'Invalid volume limits': ['Check the minimum, maximum and step volumes: the minimum cannot exceed the maximum.', 'Kiểm tra khối lượng tối thiểu, tối đa và bước: tối thiểu không được lớn hơn tối đa.'],
  'Invalid weights': ['Every leg needs a weight above zero.', 'Mỗi lệnh cần trọng số lớn hơn 0.'],
  'Invalid ladder inputs': ['Enter between 1 and 100 entry prices.', 'Nhập từ 1 đến 100 giá vào.'],
  'Invalid zone': ['The upper bound of the zone must be above the lower bound.', 'Cận trên của vùng phải cao hơn cận dưới.'],
  'Invalid leg count': ['Use a whole number of legs from 1 to 10.', 'Số lệnh phải là số nguyên từ 1 đến 10.'],
  'Invalid aggregate volume limit': ['The aggregate volume limit must be above zero, or empty.', 'Giới hạn tổng khối lượng phải lớn hơn 0, hoặc để trống.'],
  'Invalid structure price': ['Enter the structural invalidation price.', 'Hãy nhập giá vô hiệu theo cấu trúc.'],
  'Invalid ATR': ['ATR must be zero or more.', 'ATR phải bằng 0 hoặc lớn hơn.'],
  'Invalid ATR multiple': ['The ATR multiple must be zero or more.', 'Hệ số ATR phải bằng 0 hoặc lớn hơn.'],
  'Invalid targets': ['Add between 1 and 10 targets.', 'Thêm từ 1 đến 10 mục tiêu.'],
  'Invalid target share': ['Every target needs a share above 0%.', 'Mỗi mục tiêu cần tỷ trọng lớn hơn 0%.'],
  'Invalid expectancy inputs': ['Win and breakeven rates must total at most 100%, and R values and costs cannot be negative.', 'Tỷ lệ thắng và hòa cộng lại tối đa 100%, các giá trị R và chi phí không được âm.'],
  'Invalid risk fraction': ['Risk per trade must be above 0%, and small enough that one loss cannot take the whole account.', 'Rủi ro mỗi lệnh phải lớn hơn 0% và đủ nhỏ để một lệnh thua không mất cả tài khoản.'],
  'Invalid stop limit': ['The widest stop allowed must be above zero, or left empty.', 'Giới hạn dừng lỗ rộng nhất phải lớn hơn 0, hoặc để trống.'],
  'Invalid trade count': ['Use a whole number of trades within range (1 to 2,000).', 'Số lệnh phải là số nguyên trong khoảng cho phép (1 đến 2.000).'],
  'Invalid drawdown': ['Drawdown must be between 0% and 100%.', 'Mức sụt giảm phải từ 0% đến 100%.'],
  'Invalid volume': ['Volume must be zero or more.', 'Khối lượng phải bằng 0 hoặc lớn hơn.'],
  'Invalid date': ['Choose a valid date.', 'Hãy chọn ngày hợp lệ.'],
};

const specNames: Record<string, [string, string]> = {
  contractSize: ['contract size', 'quy mô hợp đồng'], pipSize: ['pip size', 'kích thước pip'], tickSize: ['tick size', 'kích thước tick'],
  minVolume: ['minimum volume', 'khối lượng tối thiểu'], maxVolume: ['maximum volume', 'khối lượng tối đa'], volumeStep: ['volume step', 'bước khối lượng'],
};

export type Outcome<T> = { value: T; error?: undefined } | { value?: undefined; error: string };

/** Runs an engine calculation and turns its rejection into a localized sentence. */
export function attempt<T>(t: Translate, calculate: () => T): Outcome<T> {
  try {
    return { value: calculate() };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const spec = specNames[message.replace(/^Invalid /, '')];
    if (spec) return { error: t(`Enter a ${spec[0]} above zero.`, `Hãy nhập ${spec[1]} lớn hơn 0.`) };
    const known = messages[message];
    return { error: known ? t(...known) : t('Check the values entered.', 'Hãy kiểm tra các giá trị đã nhập.') };
  }
}
