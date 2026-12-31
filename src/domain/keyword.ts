export const INTENTS = ['інформаційний', 'комерційний'] as const
export type Intent = (typeof INTENTS)[number]

export interface Keyword {
  text: string
  /** Скільки разів на місяць шукають. */
  volume: number
  /** Складність просування, 0–100. */
  difficulty: number
  intent: Intent
}

/** Оцінка можливості: багато запитів і мала складність дають більше число. */
export const score = ({ volume, difficulty }: Keyword) => Math.round(volume / (difficulty + 10))

export type SortKey = 'text' | 'volume' | 'difficulty' | 'intent' | 'score'
export interface Sort { key: SortKey; descending: boolean }

export const DEFAULT_SORT: Sort = { key: 'score', descending: true }

/** Однакові значення завжди впорядковано за частотністю, від більшої. */
export function sortKeywords(keywords: Keyword[], { key, descending }: Sort): Keyword[] {
  const compare = (a: Keyword, b: Keyword) => {
    if (key === 'text' || key === 'intent') return a[key].localeCompare(b[key], 'uk')
    return key === 'score' ? score(a) - score(b) : a[key] - b[key]
  }
  return [...keywords].sort((a, b) => (descending ? -1 : 1) * compare(a, b) || b.volume - a.volume)
}

export function filterKeywords(keywords: Keyword[], query: string, intent: Intent | 'усі'): Keyword[] {
  const needle = query.trim().toLowerCase()
  return keywords.filter((k) => k.text.toLowerCase().includes(needle) && (intent === 'усі' || k.intent === intent))
}
