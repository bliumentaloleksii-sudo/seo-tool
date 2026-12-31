// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { loadList, saveList } from './listStore'

const isNumber = (value: unknown): value is number => typeof value === 'number'
const backups = () => Object.keys(localStorage).filter((key) => key.startsWith('k.backup-'))

it('порожнє сховище дає порожній список без повідомлень', () => {
  expect(loadList('k', isNumber)).toEqual({ items: [] })
})
it('зберігає та читає', () => {
  expect(saveList('k', [1, 2])).toBe(true)
  expect(loadList('k', isNumber)).toEqual({ items: [1, 2] })
})
it('зламаний JSON переносить у копію і повідомляє', () => {
  localStorage.setItem('k', '[1, 2')
  const { items, damage } = loadList('k', isNumber)
  expect(items).toEqual([])
  expect(damage?.raw).toBe('[1, 2')
  expect(backups().map((key) => localStorage.getItem(key))).toEqual(['[1, 2'])
})
it('залишає справні записи і не створює копію вдруге', () => {
  localStorage.setItem('k', '[1, "x", 3]')
  expect(loadList('k', isNumber).items).toEqual([1, 3])
  expect(loadList('k', isNumber).damage).toBeUndefined()
  expect(backups()).toHaveLength(1)
})
