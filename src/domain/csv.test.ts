import { expect, it } from 'vitest'
import { toCsv } from './csv'

const keyword = { text: 'кава в зернах', volume: 5000, difficulty: 80, intent: 'комерційний' as const }

it('починається з BOM і містить рядок з оцінкою', () => {
  const csv = toCsv([keyword])
  expect([...new TextEncoder().encode(csv).slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf])
  expect(csv).toBe('\uFEFFКлючове слово;Частотність;Складність;Намір;Оцінка\r\nкава в зернах;5000;80;комерційний;56\r\n')
})
it('бере в лапки текст із роздільником або лапками', () => {
  expect(toCsv([{ ...keyword, text: 'кава "еспресо"; мелена' }])).toContain('"кава ""еспресо""; мелена";5000')
})
