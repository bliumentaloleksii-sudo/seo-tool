export const TITLE_RANGE = [30, 60] as const
export const META_RANGE = [70, 160] as const

export interface Check { id: string; label: string; passed: boolean; detail: string }

const normalize = (text: string) => text.toLowerCase().replace(/[’ʼ`]/g, "'").replace(/\s+/g, ' ').trim()

/** Де починається точна фраза як ціле слово, або −1. Відмінки не враховуються. */
export function findPhrase(text: string, phrase: string): number {
  const needle = normalize(phrase)
  if (!needle) return -1
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return normalize(text).search(new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'u'))
}

function lengthCheck(id: string, name: string, text: string, [min, max]: readonly [number, number]): Check {
  const length = text.trim().length
  const advice = length === 0 ? 'Поле порожнє' : length < min ? `Додайте щонайменше ${min - length}` : length > max ? `Приберіть щонайменше ${length - max}` : 'Довжина підходить'
  return { id, label: `${name}: ${min}–${max} символів`, passed: length >= min && length <= max, detail: `Зараз ${length}. ${advice}` }
}

export function checkPage(title: string, meta: string, keyword: string): Check[] {
  const inTitle = findPhrase(title, keyword)
  const inMeta = findPhrase(meta, keyword) >= 0
  return [
    lengthCheck('title-length', 'Заголовок', title, TITLE_RANGE),
    { id: 'title-has', label: 'Заголовок містить ключове слово', passed: inTitle >= 0,
      detail: inTitle >= 0 ? `Є точна фраза «${keyword}»` : `Немає точної фрази «${keyword}»` },
    { id: 'title-starts', label: 'Заголовок починається з ключового слова', passed: inTitle === 0,
      detail: inTitle === 0 ? 'Слово стоїть першим' : inTitle > 0 ? 'Слово є, але далі. Перенесіть його на початок' : 'Спершу додайте слово в заголовок' },
    lengthCheck('meta-length', 'Мета-опис', meta, META_RANGE),
    { id: 'meta-has', label: 'Мета-опис містить ключове слово', passed: inMeta,
      detail: inMeta ? `Є точна фраза «${keyword}»` : `Немає точної фрази «${keyword}»` },
  ]
}
