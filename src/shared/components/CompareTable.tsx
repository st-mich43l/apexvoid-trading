import type { ReactNode } from 'react';
import { InlineText } from './InlineText';

interface CompareTableProps {
  title?: string;
  /** Column headers for the `rows` form. */
  headers?: ReactNode[];
  /** Table body: one array of cells per row. Strings support **bold**, *italic* and `code`. */
  rows?: ReactNode[][];
  /** Two-column "A vs B" form: header for each side… */
  leftHeader?: ReactNode;
  rightHeader?: ReactNode;
  /** …and the bullet items under each side. */
  leftItems?: ReactNode[];
  rightItems?: ReactNode[];
  /** Also accepted: a markdown table written between the tags. */
  children?: ReactNode;
}

const TABLE_CLASSES =
  '[&_table]:w-full [&_table]:border-collapse [&_th]:text-left [&_th]:text-text [&_th]:font-semibold [&_th]:p-3 [&_th]:border-b [&_th]:border-border [&_td]:text-text-muted [&_td]:p-3 [&_td]:border-b [&_td]:border-border [&_td]:align-top';

export function CompareTable({
  title,
  headers,
  rows,
  leftHeader,
  rightHeader,
  leftItems,
  rightItems,
  children,
}: CompareTableProps) {
  const sideBySide = leftItems && rightItems;
  const sideRows: ReactNode[][] = sideBySide
    ? Array.from({ length: Math.max(leftItems.length, rightItems.length) }, (_, i) => [
        leftItems[i] ?? '',
        rightItems[i] ?? '',
      ])
    : [];
  const head = sideBySide ? [leftHeader, rightHeader] : headers;
  const body = sideBySide ? sideRows : rows;

  return (
    <div className="bg-bg-elevated border border-border rounded-lg p-6 mb-6 overflow-x-auto">
      {title && <h4 className="text-accent font-semibold mt-0 mb-4">{title}</h4>}
      <div className={TABLE_CLASSES}>
        {body && (
          <table>
            {head && head.length > 0 && (
              <thead>
                <tr>
                  {head.map((h, i) => (
                    <th key={i} scope="col">
                      <InlineText>{h}</InlineText>
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {body.map((row, r) => (
                <tr key={r}>
                  {row.map((cell, c) => (
                    <td key={c}>
                      <InlineText>{cell}</InlineText>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {children}
      </div>
    </div>
  );
}
