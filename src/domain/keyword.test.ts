import { describe, expect, it } from 'vitest'
import { DEFAULT_SORT, filterKeywords, score, sortKeywords } from './keyword'
import { DemoKeywordSource } from './keywordSource'

const all = await new DemoKeywordSource().load()
// Порядок і оцінки з таблиці в ТЗ.
const EXPECTED: [string, number][] = [
  ['кава', 80], ['кава в зернах', 56], ['як заварити каву', 40], ['купити каву в зернах', 40],
  ['кава з собою поруч', 24], ['помел кави для турки', 20], ['кава без кофеїну купити', 20], ['історія кави в Україні', 8],
]

describe('контрольні приклади з ТЗ', () => {
  it('порядок і оцінки обов’язкових рядків збігаються з таблицею', () => {
    const required = new Set(EXPECTED.map(([text]) => text))
    const actual = sortKeywords(all, DEFAULT_SORT).filter((k) => required.has(k.text)).map((k) => [k.text, score(k)])
    expect(actual).toEqual(EXPECTED)
  })
  it('пошук «зерн» знаходить два рядки', () => {
    expect(filterKeywords(all, 'зерн', 'усі').map((k) => k.text)).toEqual(['кава в зернах', 'купити каву в зернах'])
  })
})

it('у наборі 8 обов’язкових і 30 додаткових слів без повторів', () => {
  expect(new Set(all.map((k) => k.text)).size).toBe(38)
  expect(all.every((k) => k.volume > 0 && k.difficulty >= 0 && k.difficulty <= 100)).toBe(true)
})
it('пошук не зважає на регістр і зайві пробіли, фільтр наміру працює разом із ним', () => {
  expect(filterKeywords(all, '  КАВА ', 'комерційний').map((k) => k.text))
    .toEqual(['кава в зернах', 'кава з собою поруч', 'кава без кофеїну купити'])
})
it('за алфавітом сортує за українською абеткою', () => {
  const words = ['ґанок', 'яма', 'їжак', 'гора', 'іній', 'дім'].map((text) => ({ text, volume: 1, difficulty: 1, intent: 'інформаційний' as const }))
  expect(sortKeywords(words, { key: 'text', descending: false }).map((k) => k.text)).toEqual(['гора', 'ґанок', 'дім', 'іній', 'їжак', 'яма'])
})
