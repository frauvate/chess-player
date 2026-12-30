import { expect, it } from 'vitest'
import { LESSONS } from '../content/index.ts'
import { TOPICS } from '../content/topics.ts'
import { findMoments, kindOf } from './analysis.ts'
import type { Mistake, MistakeKind } from './analysis.ts'
import { LEVELS } from './bot.ts'
import { summarise } from './topics.ts'

const DAY = 86_400_000
const now = 100 * DAY
const mistake = (id: string, kind?: MistakeKind, note = ''): Mistake =>
  ({ id, fen: '', last: null, played: 'a1a2', best: 'a1a3', score: 0, note, kind })
const ok = (id: string, day: number, good = true) => ({ id, at: day * DAY + 1000, ok: good })

it('en sık yapılan tür başta, düzelen sonda', () => {
  const list = [mistake('1-4', 'quiet'), mistake('2-6', 'into-danger'), mistake('3-8', 'into-danger'), mistake('3-10', 'missed-mate')]
  const before = summarise(list, [], now)
  expect(before.map((t) => [t.kind, t.open])).toEqual([['into-danger', 2], ['missed-mate', 1], ['quiet', 1]])
  expect(before[0].due.map((m) => m.id)).toEqual(['3-8', '2-6'])
  // İkisi de farklı günlerde temiz çözülünce tür düzelir ve sona iner.
  const done = [ok('2-6', 90), ok('2-6', 92), ok('3-8', 90), ok('3-8', 92)]
  const after = summarise(list, done, now)
  expect(after.at(-1)).toMatchObject({ kind: 'into-danger', total: 2, open: 0, due: [], next: null })
  // Aynı hata yeni maçta yapılınca geri gelir.
  const again = summarise([...list, mistake('9-2', 'into-danger')], done, now)
  expect(again[0]).toMatchObject({ kind: 'into-danger', total: 3, open: 1 })
})

it('aynı gün iki kez çözmek yetmez, yanlış başa döndürür', () => {
  const list = [mistake('1-4', 'quiet')]
  const same = summarise(list, [ok('1-4', 99), { id: '1-4', at: 99 * DAY + 5000, ok: true }], 99 * DAY + 9000)
  expect(same[0]).toMatchObject({ open: 1, due: [] })
  expect(same[0].next).toBeGreaterThan(99 * DAY)
  const wrong = summarise(list, [ok('1-4', 90), ok('1-4', 92), ok('1-4', 95, false)], now)
  expect(wrong[0]).toMatchObject({ open: 1 })
  expect(wrong[0].due).toHaveLength(1)
})

it('tür doğru belirlenir, eski kayıtta açıklamadan çıkarılır', () => {
  const game = { id: 7, color: 'w' as const, level: 0, resigned: false, moves: 'e2e4 e7e5 d1h5 b8c6 h5e5 c6e5'.split(' ') }
  const evals = [[30, 'e2e4'], [-30, 'e7e5'], [30, 'g1f3'], [20, 'b8c6'], [-10, 'f1c4'], [850, 'c6e5'], [-850, 'd2d4']]
    .map(([score, best]) => ({ score: Number(score), best: String(best) }))
  expect(findMoments(game, evals)[0].kind).toBe('into-danger')
  const old = (note: string) => kindOf(mistake('1-1', undefined, note))
  expect(old('2 hamlede mat vardı.')).toBe('missed-mate')
  expect(old('Bundan sonra rakip 1 hamlede mat edebilirdi.')).toBe('allowed-mate')
  expect(old('Oysa bir at alabilirdin.')).toBe('missed-capture')
  expect(old('Bundan sonra rakip bir atını alabilirdi.')).toBe('left-hanging')
  expect(old('Bu hamle rakibin işini kolaylaştırdı.')).toBe('quiet')
})

it('her türün var olan bir ilgili dersi var; ipucu Zor ve üstünde yok', () => {
  for (const t of TOPICS) expect(LESSONS.some((l) => l.id === t.lesson), t.lesson).toBe(true)
  expect(LEVELS.filter((l) => !l.hints).map((l) => l.name)).toEqual(['Zor', 'Acımasız'])
})
