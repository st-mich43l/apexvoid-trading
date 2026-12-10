import { useLanguage } from '../hooks/useLanguage';
import { sources, type SourceId } from '../research/sources.ts';

const COPY = {
  en: { title: 'References', record: 'Citation confirmed; contents not checked for this site.', open: 'Open source' },
  vi: { title: 'Tài liệu tham khảo', record: 'Đã xác nhận trích dẫn; chưa kiểm tra nội dung cho trang này.', open: 'Mở nguồn' },
} as const;

/** Reference list drawn from the verified source registry. */
export function Sources({ ids }: { ids: SourceId[] }) {
  const { lang } = useLanguage();
  const t = COPY[lang];
  return (
    <section className="my-8 border-t border-border pt-4">
      <h2 className="text-lg font-bold text-text">{t.title}</h2>
      <ul className="m-0 list-none space-y-3 p-0 text-sm text-text-muted">
        {ids.map(id => {
          const source = sources[id];
          return (
            <li key={id} className="m-0 break-words">
              {source.authors} ({source.year}). <em>{source.title}</em>. {source.publication}.
              {source.url && <> <a href={source.url} target="_blank" rel="noreferrer">{t.open} ↗</a></>}
              <span className="block text-xs">{source.checked === 'content' ? source.note[lang] : `${source.note[lang]} ${t.record}`}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
