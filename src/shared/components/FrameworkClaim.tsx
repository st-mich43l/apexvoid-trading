import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';

interface FrameworkClaimProps {
  /** What can be observed on a chart or is documented in published research. */
  observable: ReactNode;
  /** The SMC/ICT (or other framework) explanation this page repeats, stated as the model's assumption. */
  claim: ReactNode;
}

const COPY = {
  en: {
    title: 'Fact vs. framework claim',
    observable: 'Observable / documented',
    claim: 'Framework claim (not established fact)',
    foot: 'The chart pattern can be used without accepting the explanation. See the',
    glossary: 'glossary',
  },
  vi: {
    title: 'Sự thật so với tuyên bố của framework',
    observable: 'Quan sát được / có tài liệu',
    claim: 'Tuyên bố của framework (không phải sự thật đã xác lập)',
    foot: 'Bạn có thể dùng mô hình giá mà không cần chấp nhận lời giải thích. Xem',
    glossary: 'bảng thuật ngữ',
  },
} as const;

/** A short, standard box separating what is observable from what a framework (SMC/ICT) asserts. */
export function FrameworkClaim({ observable, claim }: FrameworkClaimProps) {
  const { lang } = useLanguage();
  const t = COPY[lang];
  return (
    <div className="border border-border border-l-4 border-l-warn bg-bg-elevated rounded-md p-4 my-6">
      <div className="mb-2 font-semibold text-text">⚖️ {t.title}</div>
      <div className="text-text-muted text-[0.95rem] leading-relaxed space-y-2">
        <p className="m-0">
          <strong className="text-text">{t.observable}:</strong> {observable}
        </p>
        <p className="m-0">
          <strong className="text-warn">{t.claim}:</strong> {claim}
        </p>
        <p className="m-0 text-xs">
          {t.foot} <Link to="/together/glossary">{t.glossary}</Link>.
        </p>
      </div>
    </div>
  );
}

const KINDS = {
  mechanics: { en: 'Established mechanics', vi: 'Cơ chế đã xác lập', edge: 'border-l-ok' },
  research: { en: 'Empirical evidence', vi: 'Bằng chứng thực nghiệm', edge: 'border-l-accent' },
  framework: { en: 'Trading framework', vi: 'Khung giao dịch', edge: 'border-l-warn' },
  convention: { en: 'ApexVoid convention', vi: 'Quy ước ApexVoid', edge: 'border-l-warn' },
} as const;

/** Labels one claim with its evidence category (see content-standards.md). */
export function Evidence({ kind, children }: { kind: keyof typeof KINDS; children: ReactNode }) {
  const { lang } = useLanguage();
  return (
    <aside data-evidence={kind} className={`my-5 rounded-md border border-border border-l-4 ${KINDS[kind].edge} bg-bg-elevated px-4 py-3 text-sm leading-relaxed text-text-muted`}>
      <strong className="mr-2 text-text">{KINDS[kind][lang]}.</strong>{children}
    </aside>
  );
}
