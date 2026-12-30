import { expect, it } from 'vitest'
import { CHALLENGES } from '../content/challenges.ts'
import { levelState, signature, solveLevel } from './challenge.ts'
import type { Level } from './challenge.ts'

const levels = CHALLENGES.flatMap((c) => c.levels)
const get = (id: string) => levels.find((l) => l.id === id)!

it('her seviye çözülebilir, çözüm sonunda biter', () => {
  expect(new Set(levels.map((l) => l.id)).size).toBe(levels.length)
  for (const level of levels) {
    const answer = solveLevel(level, [])
    if (!Array.isArray(answer)) throw new Error(`${level.id}: ${answer}`)
    expect(levelState(level, answer)!.over, level.id).toBe(true)
    expect(levelState(level, answer.slice(0, -1))!.over, level.id).toBe(false)
  }
})

it('alma bulmacaları: taş sayıları metinle, son taş kuralla uyuşur', () => {
  const left = (id: string) => levelState(get(id), [])!.left
  expect([left('piyon-4'), left('piyon-5')]).toEqual([11, 13])
  expect(['solo-3', 'solo-4', 'solo-5', 'solo-6'].map((id) => left(id) + 1)).toEqual([5, 6, 7, 8])
  for (const level of levels) {
    if (level.kind !== 'solo') continue
    const end = levelState(level, solveLevel(level, []) as string[])!
    expect([...end.position.values()][0].type).toBe('k')
  }
})

it('solo: iki kez alan taş siyaha döner ve artık alamaz', () => {
  const level = { ...get('solo-1'), board: '8/8/8/8/8/8/K7/R1P1P1P1' } as Level
  const state = levelState(level, ['a1c1', 'c1e1'])!
  expect(state.position.get('e1')!.color).toBe('b')
  expect(state.next).toEqual([])
  expect(levelState(level, ['a1c1', 'c1e1', 'e1g1'])).toBeNull()
})

it('sekiz vezirin tam 92 çözümü var, sabit dörtlünün tek devamı', () => {
  const all = (level: Level) => {
    const out = new Set<string>()
    const size = level.kind === 'queens' ? level.size : 0
    const given = level.kind === 'queens' ? level.given : []
    const go = (moves: string[], file: number) => {
      if (file === size) return void out.add(signature([...given, ...moves]))
      if (given.some((g) => g[0] === 'abcdefgh'[file])) return go(moves, file + 1)
      for (const s of levelState(level, moves)!.next) if (s[0] === 'abcdefgh'[file]) go([...moves, s], file + 1)
    }
    go([], 0)
    return out.size
  }
  expect(all(get('vezir-8b'))).toBe(92)
  expect(all(get('vezir-8a'))).toBe(1)
  expect(levelState(get('vezir-4'), ['a1', 'b2'])).toBeNull()
})

it('en küçük rakam kuralı her at turunda çalışan bir yol bırakır', () => {
  for (const level of levels) {
    if (level.kind !== 'tour') continue
    // Eşitliklerde doğru seçimle, yalnızca en küçük rakamlara giderek tur biter.
    let budget = 20_000
    const go = (moves: string[]): boolean => {
      const s = levelState(level, moves)!
      if (s.over) return true
      if (--budget < 0) return false
      const exits = s.next.map((n) => levelState(level, [...moves, n])!.next.length)
      const min = Math.min(...exits)
      return s.next.some((n, i) => exits[i] === min && go([...moves, n]))
    }
    expect(go([]), level.id).toBe(true)
  }
})

it('çıkmazdaki konumda çözücü "yok" der', () => {
  expect(solveLevel(get('vezir-4'), ['a1'])).toBeNull()
  expect(solveLevel(get('tur-3x4'), [])).toHaveLength(11)
})
