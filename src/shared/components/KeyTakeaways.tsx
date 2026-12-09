import type { ReactNode } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { InlineText } from './InlineText';

interface KeyTakeawaysProps {
  /** Preferred API: one entry per bullet. Strings support **bold**, *italic* and `code`. */
  items?: ReactNode[];
  /** Also accepted: a markdown list written between the tags. */
  children?: ReactNode;
}

export function KeyTakeaways({ items, children }: KeyTakeawaysProps) {
  const { lang } = useLanguage();
  const hasItems = Array.isArray(items) && items.length > 0;
  return (
    <div className="border border-accent bg-gradient-to-b from-bg-elevated to-bg-base rounded-lg p-6 mt-8">
      <div className="flex items-center gap-3 mb-4 pb-3 border-b border-border">
        <span className="text-xl">📝</span>
        <h3 className="text-lg font-semibold text-text m-0">
          {lang === 'vi' ? 'Điểm Chính Cần Nhớ' : 'Key Takeaways'}
        </h3>
      </div>
      <div className="[&>ul]:m-0 [&>ul]:pl-5 [&_li]:mb-2 [&_li:last-child]:mb-0 [&_li]:text-text-muted [&_strong]:text-text">
        {hasItems && (
          <ul>
            {items.map((item, i) => (
              <li key={i}>
                <InlineText>{item}</InlineText>
              </li>
            ))}
          </ul>
        )}
        {children}
      </div>
    </div>
  );
}
