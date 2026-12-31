import type { Damage } from '../storage/listStore'

/** Повідомлення про пошкоджені дані з можливістю забрати сирий вміст. */
export function DamageNotice({ name, damage }: { name: string; damage: Damage | undefined }) {
  if (!damage) return null
  const href = `data:text/plain;charset=utf-8,${encodeURIComponent(damage.raw)}`
  return (
    <div className="notice" role="alert">
      <p><strong>{name}.</strong> {damage.message}</p>
      <a href={href} download={`${name}-копія.txt`}>Завантажити копію</a>
    </div>
  )
}
