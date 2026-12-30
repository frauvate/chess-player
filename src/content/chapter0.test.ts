import { describe, expect, it } from 'vitest'
import { replay, solve } from '../core/lesson.ts'
import { ALL_SQUARES, destinations, parsePlacement } from '../core/position.ts'
import { CHAPTER_0 } from './chapter0.ts'

describe('bölüm 0 içeriği', () => {
  it('ders ve adım kimlikleri benzersiz', () => {
    expect(new Set(CHAPTER_0.map((l) => l.id)).size).toBe(CHAPTER_0.length)
    for (const l of CHAPTER_0) expect(new Set(l.steps.map((s) => s.id)).size).toBe(l.steps.length)
  })

  for (const lesson of CHAPTER_0) {
    for (const step of lesson.steps) {
      it(`${lesson.id}/${step.id} geçerli`, () => {
        const pos = parsePlacement(step.board)
        const squares = [...(step.marks ?? []), ...('targets' in step ? step.targets : [])]
        for (const s of squares) expect(ALL_SQUARES).toContain(s)
        if (step.kind === 'show' && step.showMoves) {
          expect(destinations(pos, step.showMoves).length).toBeGreaterThan(0)
        }
        if (step.kind === 'reach') {
          const path = solve(replay(step, [])!)
          expect(path).not.toBeNull()
          expect(replay(step, path!)!.remaining).toEqual([])
        }
      })
    }
  }

  // "Gidebileceği bütün kareler" sorularının cevabı kural motoruyla aynı olmalı.
  it.each([
    ['kale', 'kareler', 'd4'],
    ['vezir', 'kareler', 'a1'],
    ['sah', 'tehdit', 'e4'],
    ['at', 'kareler', 'g1'],
  ])('%s/%s cevabı tam', (lessonId, stepId, from) => {
    const step = CHAPTER_0.find((l) => l.id === lessonId)!.steps.find((s) => s.id === stepId)!
    if (step.kind !== 'tap') throw new Error('tap adımı bekleniyordu')
    expect([...step.targets].sort()).toEqual(destinations(parsePlacement(step.board), from).sort())
  })

  // "Hangi taş" sorularında metnin iddia ettiği alma seçenekleri gerçekten var olmalı.
  it.each([
    ['sah', 'koruma', 'e4', ['f4']],
    ['piyon', 'hangisi', 'e4', ['d5']],
    ['degerler', 'at-secimi', 'e5', ['c6', 'f7']],
    ['degerler', 'fil-secimi', 'd3', ['a6', 'h7']],
    ['degerler', 'korumali', 'd1', ['d5', 'h5']],
  ])('%s/%s almaları doğru', (lessonId, stepId, from, captures) => {
    const step = CHAPTER_0.find((l) => l.id === lessonId)!.steps.find((s) => s.id === stepId)!
    const pos = parsePlacement(step.board)
    expect(destinations(pos, from).filter((s) => pos.has(s)).sort()).toEqual(captures)
  })

  it('metindeki en kısa yol sayıları doğru', () => {
    const len = (l: string, s: string) =>
      solve(replay(CHAPTER_0.find((x) => x.id === l)!.steps.find((x) => x.id === s)!, [])!)!.length
    expect(len('kale', 'ilk')).toBe(1)
    expect(len('at', 'yakin')).toBe(3)
    expect(len('sah', 'ilk')).toBe(2)
    expect(len('vezir', 'alma')).toBe(3)
  })
})
