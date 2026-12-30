import { kindOf } from './analysis.ts'
import type { Mistake, MistakeKind } from './analysis.ts'
import { dueAt, streakOf } from './puzzle.ts'
import type { Review } from './puzzle.ts'

/** Farklı günlerde bu kadar temiz çözülen konum düzelmiş sayılır. */
export const FIXED_STREAK = 2

export type TopicState = {
  kind: MistakeKind
  total: number
  /** Henüz düzelmemiş konumlar */
  open: number
  /** Şimdi sorulabilecekler, en yeni hata önde */
  due: Mistake[]
  /** Hazır konum yoksa sıradaki tekrarın zamanı */
  next: number | null
}

/** Hataları türe göre toplar; şu an en çok yapılan tür başta gelir. */
export function summarise(mistakes: Mistake[], reviews: Review[], now = Date.now()): TopicState[] {
  const log = new Map<string, Review[]>()
  for (const r of reviews) log.set(r.id, [...(log.get(r.id) ?? []), r])
  const age = (m: Mistake) => m.id.split('-').map(Number)
  const groups = new Map<MistakeKind, TopicState & { latest: number }>()
  const recent = mistakes.toSorted((a, b) => age(b)[0] - age(a)[0] || age(b)[1] - age(a)[1])
  for (const m of recent) {
    const kind = kindOf(m)
    const g = groups.get(kind) ?? { kind, total: 0, open: 0, due: [], next: null, latest: age(m)[0] }
    groups.set(kind, g)
    const mine = log.get(m.id) ?? []
    g.total++
    if (streakOf(mine) >= FIXED_STREAK) continue
    g.open++
    const at = dueAt(mine)
    if (at <= now) g.due.push(m)
    else g.next = Math.min(g.next ?? Infinity, at)
  }
  return [...groups.values()]
    .sort((a, b) => b.open - a.open || b.latest - a.latest)
    .map(({ latest: _, ...g }) => g)
}
