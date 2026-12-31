import { useEffect, useRef, useState } from 'react'
import { DEFAULT_SORT, filterKeywords, INTENTS, score, sortKeywords, type Intent, type Keyword } from '../domain/keyword'
import { DemoKeywordSource, type KeywordSource } from '../domain/keywordSource'
import { KeywordCard, type PageDraft } from './KeywordCard'
import { KeywordTable } from './KeywordTable'
import './styles.css'

const demoSource = new DemoKeywordSource()

export function App({ source = demoSource }: { source?: KeywordSource }) {
  const [keywords, setKeywords] = useState<Keyword[]>()
  const [failed, setFailed] = useState(false)
  const [query, setQuery] = useState('')
  const [intent, setIntent] = useState<Intent | 'усі'>('усі')
  const [sort, setSort] = useState(DEFAULT_SORT)

  const [selectedText, setSelectedText] = useState<string>()
  const [draft, setDraft] = useState<PageDraft>({ title: '', meta: '' })
  const cardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let active = true
    source.load().then((loaded) => active && setKeywords(loaded), () => active && setFailed(true))
    return () => { active = false }
  }, [source])

  const visible = sortKeywords(filterKeywords(keywords ?? [], query, intent), sort)

  const selected = keywords?.find((k) => k.text === selectedText)

  // Картка може бути нижче за таблицю, тому після вибору переходимо до неї.
  useEffect(() => {
    if (selectedText === undefined) return
    const card = cardRef.current
    card?.querySelector('h2')?.focus({ preventScroll: true })
    if (card && card.getBoundingClientRect().top > window.innerHeight * 0.6) card.scrollIntoView?.({ block: 'start' })
  }, [selectedText])

  function reset() {
    setQuery('')
    setIntent('усі')
  }

  return (
    <div className="page">
      <header>
        <h1>Ключові слова</h1>
        {source.isDemo && <p className="demo"><strong>Демонстраційні дані.</strong> Числа вигадані, розрахунки справжні.</p>}
      </header>
      <div className="filters">
        <div className="search">
          <label htmlFor="query">Пошук за частиною слова</label>
          <input id="query" type="search" value={query} placeholder="зерн" onChange={(e) => setQuery(e.target.value)} />
        </div>
        <fieldset>
          <legend>Намір</legend>
          {(['усі', ...INTENTS] as const).map((value) => (
            <label key={value}>
              <input type="radio" name="intent" checked={intent === value} onChange={() => setIntent(value)} />
              <span>{value}</span>
            </label>
          ))}
        </fieldset>
      </div>
      <main className={selected ? 'columns with-card' : 'columns'}>
        <section aria-label="Список слів" className="list">
          {failed && <div className="empty" role="alert"><h2>Не вдалося завантажити слова</h2><p>Перезавантажте сторінку, щоб спробувати ще раз.</p></div>}
          {keywords && (
            <p className="count" role="status">Показано {visible.length} із {keywords.length}. Оцінка = частотність / (складність + 10). Натисніть слово, щоб відкрити картку.</p>
          )}
          {visible.length > 0 && (
            <KeywordTable keywords={visible} query={query} sort={sort} onSort={setSort}
              topScore={Math.max(...keywords!.map(score))} selected={selectedText} onSelect={setSelectedText} />
          )}
          {keywords && visible.length === 0 && (
            <div className="empty">
              <h2>Нічого не знайдено</h2>
              <p>{query.trim() ? `Немає слів із «${query.trim()}». Спробуйте коротшу частину, наприклад «кав».` : 'За цими умовами слів немає.'}</p>
              <button onClick={reset}>Скинути пошук і фільтри</button>
            </div>
          )}
        </section>
        {selected && <div ref={cardRef}><KeywordCard key={selected.text} keyword={selected} draft={draft} onDraft={setDraft} /></div>}
      </main>
    </div>
  )
}
