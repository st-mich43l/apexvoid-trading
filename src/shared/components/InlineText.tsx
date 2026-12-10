import type { ReactNode } from 'react';

/**
 * Minimal inline-markdown renderer for strings passed through MDX JSX props
 * (e.g. KeyTakeaways `items`, CompareTable `rows`). MDX does not parse markdown
 * inside attribute strings, so `**bold**`, `*italic*` and `` `code` `` would otherwise
 * render as literal punctuation. Anything that is not a string is returned as-is.
 */
const TOKEN = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*\s][^*]*\*)/g;

export function InlineText({ children }: { children: ReactNode }) {
  if (typeof children !== 'string') return <>{children}</>;
  const parts = children.split(TOKEN).filter((p) => p !== '');
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          return <strong key={i}>{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
          return <code key={i}>{part.slice(1, -1)}</code>;
        }
        if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
          return <em key={i}>{part.slice(1, -1)}</em>;
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}
