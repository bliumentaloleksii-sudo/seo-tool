/** Список у localStorage, який не затирає пошкоджених даних мовчки. */

export interface Damage {
  message: string
  /** Сирий вміст, щоб користувач міг його завантажити. */
  raw: string
}

export interface LoadResult<T> {
  items: T[]
  damage?: Damage
}

export function loadList<T>(key: string, isItem: (value: unknown) => value is T): LoadResult<T> {
  const raw = localStorage.getItem(key)
  if (raw === null) return { items: [] }

  let items: T[] = []
  try {
    const parsed: unknown = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      items = parsed.filter(isItem)
      if (items.length === parsed.length) return { items }
    }
  } catch {
    // Не JSON: нижче збережемо копію й повідомимо.
  }

  // Спершу копія, потім заміна. Якщо копія не записалась, виняток не дасть дійти до заміни.
  let copied = false
  try {
    localStorage.setItem(`${key}.backup-${Date.now()}`, raw)
    copied = true
    localStorage.setItem(key, JSON.stringify(items))
  } catch {
    // Місця немає: оригінал лишається на місці, а повідомлення дає змогу його завантажити.
  }
  const copyNote = copied ? 'Копію збережено в цьому браузері.' : 'Зберегти копію не вдалося: завантажте її зараз, до наступних змін.'
  return {
    items,
    damage: {
      raw,
      message: items.length > 0
        ? `Частину збережених даних пошкоджено. Вдалося прочитати записів: ${items.length}. ${copyNote}`
        : `Збережені дані пошкоджено, прочитати їх не вдалося. ${copyNote}`,
    },
  }
}

/** Повертає false, якщо браузер не дав зберегти (наприклад, бракує місця). */
export function saveList<T>(key: string, items: T[]): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(items))
    return true
  } catch {
    return false
  }
}
