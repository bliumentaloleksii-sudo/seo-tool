// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { App } from './App'

async function open() {
  const view = render(<App />)
  await screen.findByRole('table')
  return { user: userEvent.setup(), ...view }
}

describe('таблиця', () => {
  it('попереджає про демонстраційні дані й починає з найкращої оцінки', async () => {
    await open()
    expect(screen.getByText('Демонстраційні дані.')).toBeTruthy()
    const scores = [...document.querySelectorAll('tbody td.score')].map((td) => Number(td.textContent))
    expect(scores).toEqual([...scores].sort((a, b) => b - a))
  })
  it('шукає та підсвічує збіг', async () => {
    const { user } = await open()
    await user.type(screen.getByLabelText('Пошук за частиною слова'), 'зерн')
    expect(screen.getAllByRole('row')).toHaveLength(3)
    expect([...document.querySelectorAll('mark')].map((m) => m.textContent)).toEqual(['зерн', 'зерн'])
  })
  it('клік по колонці сортує, другий змінює напрям', async () => {
    const { user } = await open()
    const button = screen.getByRole('button', { name: 'Частотність' })
    const header = button.closest('th')!
    await user.click(button)
    expect(header.getAttribute('aria-sort')).toBe('descending')
    expect(document.querySelector('tbody tr')!.textContent).toContain('кава')
    await user.click(button)
    expect(header.getAttribute('aria-sort')).toBe('ascending')
    expect(document.querySelector('tbody tr')!.textContent).toContain('історія кави в Україні')
  })
  it('порожній пошук пояснює, що робити, і скидається', async () => {
    const { user } = await open()
    await user.type(screen.getByLabelText('Пошук за частиною слова'), 'ььь')
    expect(screen.getByText('Нічого не знайдено')).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Скинути пошук і фільтри' }))
    expect(screen.getAllByRole('row')).toHaveLength(39)
  })
  it('картка: ідея заголовка переноситься в перевірку, введене лишається для іншого слова', async () => {
    const { user } = await open()
    await user.click(screen.getByRole('button', { name: 'кава в зернах' }))
    expect(screen.getByRole('region', { name: 'Картка слова кава в зернах' }).textContent).toContain('kava-v-zernakh')
    await user.click(screen.getAllByRole('button', { name: /^Перевірити/ })[0]!)
    expect(screen.getByText('Перевірка сторінки: 3 із 5')).toBeTruthy()
    await user.click(screen.getByLabelText('Мета-опис'))
    await user.paste('Свіжа кава в зернах із доставкою по Україні. Обсмажуємо щотижня й допомагаємо обрати смак.')
    expect(screen.getByText('Перевірка сторінки: 5 із 5')).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'рецепт сирників' }))
    expect(screen.getByText('Перевірка сторінки: 2 із 5')).toBeTruthy()
  })
  it('повідомляє, якщо джерело даних недоступне', async () => {
    render(<App source={{ isDemo: false, load: () => Promise.reject(new Error('немає мережі')) }} />)
    expect((await screen.findByRole('alert')).textContent).toContain('Не вдалося завантажити слова')
    expect(screen.queryByText('Демонстраційні дані.')).toBeNull()
  })
})
