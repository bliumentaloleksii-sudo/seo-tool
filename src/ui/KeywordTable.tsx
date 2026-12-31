import { score, type Keyword, type Sort, type SortKey } from '../domain/keyword'

interface Props {
  keywords: Keyword[]
  query: string
  sort: Sort
  onSort(sort: Sort): void
  /** Найбільша оцінка в усьому наборі: від неї рахується довжина смужки. */
  topScore: number
  selected?: string | undefined
  onSelect?: (text: string) => void
  favorites?: Set<string>
  onToggleFavorite?: (text: string) => void
}

const COLUMNS: { key: SortKey; label: string; short?: string }[] = [
  { key: 'text', label: 'Ключове слово' },
  { key: 'volume', label: 'Частотність', short: 'Част.' },
  { key: 'difficulty', label: 'Складність', short: 'Склад.' },
  { key: 'intent', label: 'Намір' },
  { key: 'score', label: 'Оцінка' },
]

function Highlighted({ text, query }: { text: string; query: string }) {
  const needle = query.trim().toLowerCase()
  const at = needle ? text.toLowerCase().indexOf(needle) : -1
  if (at < 0) return text
  return <>{text.slice(0, at)}<mark>{text.slice(at, at + needle.length)}</mark>{text.slice(at + needle.length)}</>
}

export function KeywordTable({ keywords, query, sort, onSort, topScore, selected, onSelect, favorites, onToggleFavorite }: Props) {
  const changeSort = (key: SortKey) =>
    onSort({ key, descending: sort.key === key ? !sort.descending : key !== 'text' && key !== 'intent' })

  return (
    <table>
      <thead>
        <tr>
          {onToggleFavorite && <th className="star"><span className="visually-hidden">Обране</span></th>}
          {COLUMNS.map(({ key, label, short }) => (
            <th key={key} className={key} aria-sort={sort.key !== key ? 'none' : sort.descending ? 'descending' : 'ascending'}>
              <button onClick={() => changeSort(key)} aria-label={label}>
                <span className="long">{label}</span><span className="short">{short ?? label}</span>
                <span aria-hidden="true" className="arrow">{sort.key === key ? (sort.descending ? '▼' : '▲') : ''}</span>
              </button>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {keywords.map((keyword) => {
          const { text, volume, difficulty, intent } = keyword
          const word = <Highlighted text={text} query={query} />
          const favorite = favorites?.has(text) ?? false
          return (
            <tr key={text} className={text === selected ? 'selected' : undefined}>
              {onToggleFavorite && (
                <td className="star">
                  <button aria-pressed={favorite} aria-label={`В обраному: ${text}`} onClick={() => onToggleFavorite(text)}>{favorite ? '★' : '☆'}</button>
                </td>
              )}
              <td className="text">
                {onSelect ? <button aria-pressed={text === selected} onClick={() => onSelect(text)}>{word}</button> : word}
                <small className="intent-below">{intent}</small>
              </td>
              <td className="number">{volume.toLocaleString('uk-UA')}</td>
              <td className="number">{difficulty}</td>
              <td className="intent">{intent}</td>
              <td className="number score">
                <span style={{ backgroundSize: `${(100 * score(keyword)) / topScore}% 100%` }}>{score(keyword)}</span>
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
