import { describe, expect, it } from 'vitest'
import { DemoKeywordSource } from './keywordSource'
import { checkPage, findPhrase } from './pageCheck'
import { suggestTitles } from './titles'

const keywords = await new DemoKeywordSource().load()
const passed = (title: string, meta: string, keyword: string) =>
  checkPage(title, meta, keyword).filter((c) => c.passed).map((c) => c.id)

describe('заголовки', () => {
  it('для кожного слова є 5 різних, і всі проходять власну перевірку', () => {
    for (const keyword of keywords) {
      const titles = suggestTitles(keyword)
      expect(new Set(titles).size).toBe(5)
      for (const title of titles) {
        expect(passed(title, '', keyword.text), `${title} (${title.length})`).toEqual(['title-length', 'title-has', 'title-starts'])
      }
    }
  })
  it('для різних намірів шаблони різні', () => {
    const base = { text: 'кава', volume: 1, difficulty: 1 }
    const info = suggestTitles({ ...base, intent: 'інформаційний' })
    expect(suggestTitles({ ...base, intent: 'комерційний' }).some((t) => info.includes(t))).toBe(false)
  })
})

describe('перевірка сторінки', () => {
  it('межі довжини включно', () => {
    for (const [length, ok] of [[29, false], [30, true], [60, true], [61, false]] as const) {
      expect(passed('а'.repeat(length), '', 'кава').includes('title-length')).toBe(ok)
    }
    for (const [length, ok] of [[69, false], [70, true], [160, true], [161, false]] as const) {
      expect(passed('', 'а'.repeat(length), 'кава').includes('meta-length')).toBe(ok)
    }
  })
  it('шукає цілі слова без зважання на регістр та вид апострофа', () => {
    expect(findPhrase('Смачна КАВА поруч', 'кава')).toBe(7)
    expect(findPhrase('кавалер', 'кава')).toBe(-1)
    expect(findPhrase('Кав’ярня в центрі', "кав'ярня")).toBe(0)
    expect(findPhrase('ціна (опт)', '(опт)')).toBe(5)
    expect(findPhrase('будь-що', '')).toBe(-1)
  })
  it('відрізняє «містить» від «починається»', () => {
    expect(passed('Наша кава', '', 'кава')).toEqual(['title-has'])
    expect(passed('Кава наша', 'Смачна кава', 'кава')).toEqual(['title-has', 'title-starts', 'meta-has'])
  })
})
