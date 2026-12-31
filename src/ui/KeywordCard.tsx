import { useState } from 'react'
import type { Keyword } from '../domain/keyword'
import { checkPage, META_RANGE, TITLE_RANGE } from '../domain/pageCheck'
import { slugify } from '../domain/slug'
import { suggestTitles } from '../domain/titles'

export interface PageDraft { title: string; meta: string }

interface Props {
  keyword: Keyword
  draft: PageDraft
  onDraft(draft: PageDraft): void
}

export function KeywordCard({ keyword, draft, onDraft }: Props) {
  const [slugState, setSlugState] = useState('Копіювати')
  const slug = slugify(keyword.text)
  const checks = checkPage(draft.title, draft.meta, keyword.text)
  const passed = checks.filter((c) => c.passed).length

  async function copySlug() {
    try {
      await navigator.clipboard.writeText(slug)
      setSlugState('Скопійовано')
    } catch {
      setSlugState('Не вдалося')
    }
    setTimeout(() => setSlugState('Копіювати'), 2000)
  }

  return (
    <section className="card" aria-label={`Картка слова ${keyword.text}`}>
      <h2 tabIndex={-1}>{keyword.text}</h2>
      <h3>Адреса сторінки (slug)</h3>
      <div className="titles"><ul><li>
        <span className="slug">{slug}</span>
        <button className="plain-button" onClick={copySlug}>{slugState}</button>
      </li></ul></div>

      <h3>Ідеї заголовків</h3>
      <ul className="titles">
        {suggestTitles(keyword).map((title) => (
          <li key={title}>
            <span>{title} <small>{title.length}</small></span>
            <button className="plain-button" aria-label={`Перевірити: ${title}`} onClick={() => onDraft({ ...draft, title })}>Перевірити</button>
          </li>
        ))}
      </ul>

      <h3>Перевірка сторінки: {passed} із {checks.length}</h3>
      <p className="hint">Шукаємо точну фразу. Інші відмінки («каву», «кавою») не зараховуються.</p>
      <div className="field">
        <div className="field-head"><label htmlFor="title">Заголовок</label><small>{draft.title.trim().length} / {TITLE_RANGE[1]}</small></div>
        <input id="title" value={draft.title} onChange={(e) => onDraft({ ...draft, title: e.target.value })} />
      </div>
      <div className="field">
        <div className="field-head"><label htmlFor="meta">Мета-опис</label><small>{draft.meta.trim().length} / {META_RANGE[1]}</small></div>
        <textarea id="meta" rows={3} value={draft.meta} onChange={(e) => onDraft({ ...draft, meta: e.target.value })} />
      </div>
      <ul className="checks">
        {checks.map((check) => (
          <li key={check.id} className={check.passed ? 'yes' : 'no'}>
            <b>{check.passed ? 'Так' : 'Ні'}</b>
            <span>{check.label}<small>{check.detail}</small></span>
          </li>
        ))}
      </ul>

      <h3>Приблизний вигляд у пошуку</h3>
      <div className="snippet">
        <p className="url">example.com/{slug}</p>
        <p className="title">{draft.title.trim() || 'Тут буде заголовок'}</p>
        <p className="meta">{draft.meta.trim() || 'Тут буде мета-опис.'}</p>
      </div>
    </section>
  )
}
