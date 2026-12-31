import { useEffect, useRef, useState } from 'react'
import { toCsv } from '../domain/csv'
import { DEFAULT_SORT, filterKeywords, INTENTS, score, sortKeywords, type Intent, type Keyword } from '../domain/keyword'
import { DemoKeywordSource, type KeywordSource } from '../domain/keywordSource'
import { loadList, saveList } from '../storage/listStore'
import { DamageNotice } from './DamageNotice'
import { KeywordCard, type PageDraft } from './KeywordCard'
import { KeywordTable } from './KeywordTable'
import './styles.css'

export const FAVORITES_KEY = 'seo.favorites'
const isText = (value: unknown): value is string => typeof value === 'string'
const demoSource = new DemoKeywordSource()

export function App({ source = demoSource }: { source?: KeywordSource }) {
  const [keywords, setKeywords] = useState<Keyword[]>()
  const [failed, setFailed] = useState(false)
  const [query, setQuery] = useState('')
  const [intent, setIntent] = useState<Intent | 'усі'>('усі')
  const [sort, setSort] = useState(DEFAULT_SORT)

  const [selectedText, setSelectedText] = useState<string>()
  const [draft, setDraft] = useState<PageDraft>({ title: '', meta: '' })
  const [saved] = useState(() => loadList(FAVORITES_KEY, isText))
  const [favorites, setFavorites] = useState(() => new Set(saved.items))
  const [onlyFavorites, setOnlyFavorites] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let active = true
    source.load().then((loaded) => active && setKeywords(loaded), () => active && setFailed(true))
    return () => { active = false }
  }, [source])

  const visible = sortKeywords(filterKeywords(keywords ?? [], query, intent), sort)
    .filter((k) => !onlyFavorites || favorites.has(k.text))
  const favoriteKeywords = sortKeywords(keywords ?? [], sort).filter((k) => favorites.has(k.text))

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
    setOnlyFavorites(false)
  }

  function toggleFavorite(text: string) {
    const next = new Set(favorites)
    if (!next.delete(text)) next.add(text)
    setFavorites(next)
    setSaveFailed(!saveList(FAVORITES_KEY, [...next]))
  }

  function exportCsv() {
    const url = URL.createObjectURL(new Blob([toCsv(favoriteKeywords)], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'обрані-слова.csv'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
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
        <button className="plain-button" aria-pressed={onlyFavorites} onClick={() => setOnlyFavorites(!onlyFavorites)}>★ Лише обрані: {favoriteKeywords.length}</button>
        <button className="plain-button" disabled={favoriteKeywords.length === 0} onClick={exportCsv}>Завантажити обрані в CSV</button>
      </div>
      <DamageNotice name="Обране" damage={saved.damage} />
      {saveFailed && <div className="notice" role="alert"><p>Браузер не зберіг обране: бракує місця або сховище вимкнено. Після перезавантаження зміни зникнуть.</p></div>}
      <main className={selected ? 'columns with-card' : 'columns'}>
        <section aria-label="Список слів" className="list">
          {failed && <div className="empty" role="alert"><h2>Не вдалося завантажити слова</h2><p>Перезавантажте сторінку, щоб спробувати ще раз.</p></div>}
          {keywords && (
            <p className="count" role="status">Показано {visible.length} із {keywords.length}. Оцінка = частотність / (складність + 10). Натисніть слово, щоб відкрити картку.</p>
          )}
          {visible.length > 0 && (
            <KeywordTable keywords={visible} query={query} sort={sort} onSort={setSort}
              topScore={Math.max(...keywords!.map(score))} selected={selectedText} onSelect={setSelectedText}
              favorites={favorites} onToggleFavorite={toggleFavorite} />
          )}
          {keywords && visible.length === 0 && (
            <div className="empty">
              <h2>{onlyFavorites && favoriteKeywords.length === 0 ? 'Обраних слів ще немає' : 'Нічого не знайдено'}</h2>
              <p>{onlyFavorites && favoriteKeywords.length === 0 ? 'Натисніть зірочку біля слова, щоб додати його сюди.' : query.trim() ? `Немає слів із «${query.trim()}». Спробуйте коротшу частину, наприклад «кав».` : 'За цими умовами слів немає.'}</p>
              <button onClick={reset}>Скинути пошук і фільтри</button>
            </div>
          )}
        </section>
        {selected && <div ref={cardRef}><KeywordCard key={selected.text} keyword={selected} draft={draft} onDraft={setDraft} /></div>}
      </main>
    </div>
  )
}
