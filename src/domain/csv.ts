import { score, type Keyword } from './keyword'

const cell = (value: string | number) => {
  const text = String(value)
  return /[";\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

/**
 * CSV для Excel. Позначка BOM на початку потрібна для кирилиці, а крапка з комою
 * є роздільником списків в українських налаштуваннях Windows: з комою Excel
 * поклав би весь рядок в одну клітинку.
 */
export function toCsv(keywords: Keyword[]): string {
  const rows = [
    ['Ключове слово', 'Частотність', 'Складність', 'Намір', 'Оцінка'],
    ...keywords.map((k) => [k.text, k.volume, k.difficulty, k.intent, score(k)]),
  ]
  return '\uFEFF' + rows.map((row) => row.map(cell).join(';') + '\r\n').join('')
}
