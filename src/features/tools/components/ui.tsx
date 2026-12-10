import { useId, type ReactNode } from 'react';

const control = 'w-full min-h-11 min-w-0 rounded-lg border border-border bg-bg-elevated px-3 py-2 font-mono text-sm text-text outline-none focus:border-accent';

export function Panel({ title, children, className = '' }: { title?: ReactNode; children: ReactNode; className?: string }) {
  return <section className={`surface-card-flat min-w-0 p-4 sm:p-5 ${className}`}>
    {title && <h2 className="m-0 mb-4 text-sm font-semibold tracking-wide text-text">{title}</h2>}
    {children}
  </section>;
}

export function FieldGrid({ children, columns = 2 }: { children: ReactNode; columns?: 2 | 3 }) {
  return <div className={`grid gap-3 ${columns === 3 ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-1 min-[420px]:grid-cols-2'}`}>{children}</div>;
}

export function NumberField({ label, value, onChange, hint, min = 0, name }: { label: ReactNode; value: string; onChange: (value: string) => void; hint?: ReactNode; min?: number; name?: string }) {
  const id = useId();
  return <div className="min-w-0">
    <label htmlFor={id} className="mb-1 block text-xs font-medium text-text-muted">{label}</label>
    <input id={id} name={name} type="number" inputMode="decimal" step="any" min={min} value={value} onChange={event => onChange(event.target.value)} className={control} />
    {hint && <p className="mb-0 mt-1 text-[11px] leading-4 text-text-muted">{hint}</p>}
  </div>;
}

export function SelectField({ label, value, onChange, options, name }: { label: ReactNode; value: string; onChange: (value: string) => void; options: readonly { value: string; label: string }[]; name?: string }) {
  const id = useId();
  return <div className="min-w-0">
    <label htmlFor={id} className="mb-1 block text-xs font-medium text-text-muted">{label}</label>
    <select id={id} name={name} value={value} onChange={event => onChange(event.target.value)} className={control}>
      {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
  </div>;
}

export function DirectionToggle({ value, onChange, label, long, short }: { value: 'long' | 'short'; onChange: (value: 'long' | 'short') => void; label: string; long: string; short: string }) {
  const base = 'min-h-11 flex-1 rounded-lg border text-sm font-semibold transition-colors';
  return <div role="group" aria-label={label} className="flex gap-2">
    <button type="button" aria-pressed={value === 'long'} onClick={() => onChange('long')} className={`${base} ${value === 'long' ? 'border-bull bg-bull/15 text-bull' : 'border-border bg-bg-elevated text-text-muted'}`}>▲ {long}</button>
    <button type="button" aria-pressed={value === 'short'} onClick={() => onChange('short')} className={`${base} ${value === 'short' ? 'border-bear bg-bear/15 text-bear' : 'border-border bg-bg-elevated text-text-muted'}`}>▼ {short}</button>
  </div>;
}

export function SmallButton({ children, onClick, label, disabled }: { children: ReactNode; onClick: () => void; label?: string; disabled?: boolean }) {
  return <button type="button" onClick={onClick} aria-label={label} disabled={disabled} className="min-h-11 rounded-lg border border-border bg-bg-surface px-3 text-sm font-medium text-text transition-colors hover:border-accent disabled:cursor-not-allowed disabled:opacity-40">{children}</button>;
}

export function Headline({ label, value, sub, testId }: { label: ReactNode; value: ReactNode; sub?: ReactNode; testId?: string }) {
  return <div className="rounded-xl border border-accent/40 bg-accent/8 p-4">
    <p className="m-0 text-xs font-medium text-text-muted">{label}</p>
    <p data-testid={testId} className="m-0 mt-1 break-words font-mono text-3xl font-semibold leading-tight text-accent">{value}</p>
    {sub && <p className="mb-0 mt-1 text-xs text-text-muted">{sub}</p>}
  </div>;
}

export function Stats({ items }: { items: readonly { label: ReactNode; value: ReactNode; testId?: string }[] }) {
  return <dl className="m-0 divide-y divide-border">
    {items.map((item, index) => <div key={index} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-2">
      <dt className="text-xs text-text-muted">{item.label}</dt>
      <dd data-testid={item.testId} className="m-0 break-words text-right font-mono text-sm font-medium text-text">{item.value}</dd>
    </div>)}
  </dl>;
}

export function Notice({ tone = 'warn', children }: { tone?: 'warn' | 'error' | 'ok' | 'info'; children: ReactNode }) {
  const tones = { warn: 'border-warn/60 bg-warn/10', error: 'border-bear/60 bg-bear/10', ok: 'border-ok/60 bg-ok/10', info: 'border-border bg-bg-elevated' };
  const marks = { warn: '⚠', error: '✕', ok: '✓', info: 'ℹ' };
  return <div role={tone === 'error' ? 'alert' : 'note'} className={`flex gap-2 rounded-lg border px-3 py-2.5 text-sm leading-6 text-text ${tones[tone]}`}>
    <span aria-hidden="true">{marks[tone]}</span><div className="min-w-0">{children}</div>
  </div>;
}

export function DataTable({ caption, headers, rows }: { caption: string; headers: readonly ReactNode[]; rows: readonly (readonly ReactNode[])[] }) {
  return <div className="max-w-full overflow-x-auto" tabIndex={0} role="region" aria-label={caption}>
    <table className="w-full border-collapse whitespace-nowrap text-right font-mono text-xs">
      <caption className="sr-only">{caption}</caption>
      <thead><tr>{headers.map((header, index) => <th key={index} scope="col" className="whitespace-normal border-b border-border px-1.5 py-2 align-bottom font-medium text-text-muted first:text-left sm:px-2">{header}</th>)}</tr></thead>
      <tbody>{rows.map((row, index) => <tr key={index} className="border-b border-border/50">{row.map((cell, cellIndex) => <td key={cellIndex} className="px-1.5 py-2 text-text first:text-left sm:px-2">{cell}</td>)}</tr>)}</tbody>
    </table>
  </div>;
}

/** Inputs on the left, results on the right; stacked on small screens. */
export function ToolColumns({ inputs, results }: { inputs: ReactNode; results: ReactNode }) {
  return <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)]">
    <div className="grid min-w-0 gap-4">{inputs}</div>
    <div className="grid min-w-0 gap-4" aria-live="polite" data-testid="results">{results}</div>
  </div>;
}
