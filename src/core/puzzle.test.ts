import { Chess } from 'chess.js'
import { expect, it } from 'vitest'
import data from '../content/puzzles.json'
import { findMoments, mistakePuzzle, parseMistake } from './analysis.ts'
import type { Eval } from './analysis.ts'
import { dueAt, isSolution, isSolved, parsePuzzle, parseReview, formatReview, pickPuzzle, puzzleState } from './puzzle.ts'

it('bütün bulmacalar oynanabilir, matlar gerçekten mat', () => {
  const ids = new Set<string>()
  for (const [pool, rows] of [['best', data.best], ['mate', data.mate]] as const) {
    for (const row of rows) {
      const p = parsePuzzle(row)
      ids.add(p.id)
      expect(p.moves.length % 2, p.id).toBe(1)
      const end = puzzleState(p, p.moves)
      expect(end, p.id).not.toBeNull()
      expect(p.mate, p.id).toBe(pool === 'mate')
      if (p.mate) expect(end!.chess.isCheckmate(), p.id).toBe(true)
    }
  }
  expect(ids.size).toBe(data.best.length + data.mate.length)
})

it('listede olmayan mat da kabul edilir', () => {
  const p = { ...parsePuzzle(data.mate[0]), fen: '4k3/7Q/4K3/8/8/8/8/8 w - - 0 1', moves: ['h7e7'], own: 'w' as const }
  expect(isSolution(p, [], 'h7g8')).toBe(true)
  expect(isSolution(p, [], 'h7h1')).toBe(false)
  expect(isSolved(p, ['h7g8'])).toBe(true)
})

it('hedef puana yakın, çözülmemiş bulmaca seçer', () => {
  const pool = [400, 500, 600, 700].map((rating) => ({ id: String(rating), rating }))
  expect(pickPuzzle(pool, new Set(), 590, 1).id).toBe('600')
  expect(pickPuzzle(pool, new Set(['600']), 590, 1).id).toBe('500')
  expect(pickPuzzle(pool, new Set(pool.map((p) => p.id)), 590, 1).id).toBe('600')
})

it('tekrar aralığı bildikçe uzar, yanlışta sıfırlanır', () => {
  const day = 86_400_000
  const r = (at: number, ok: boolean) => ({ id: 'x-1', at: at * day, ok })
  expect(dueAt([])).toBe(0)
  expect(dueAt([r(10, true)])).toBe(11 * day)
  expect(dueAt([r(11, true), r(10, true)])).toBe(14 * day)
  expect(dueAt([r(10, true), r(11, true), r(14, false)])).toBe(14 * day)
  expect(parseReview(formatReview(r(3, true)))).toEqual(r(3, true))
})

it('kırılma anını bulur ve doğru açıklar', () => {
  // 1.e4 e5 2.Qh5 Nc6 3.Qxe5+?? Nxe5: beyaz vezirini veriyor.
  const game = { id: 7, color: 'w' as const, level: 0, resigned: false, moves: 'e2e4 e7e5 d1h5 b8c6 h5e5 c6e5'.split(' ') }
  const ev = (score: number, best: string): Eval => ({ score, best })
  const evals = [ev(30, 'e2e4'), ev(-30, 'e7e5'), ev(30, 'g1f3'), ev(20, 'b8c6'), ev(-10, 'f1c4'), ev(850, 'c6e5'), ev(-850, 'd2d4')]
  const [m, ...rest] = findMoments(game, evals)
  expect(rest).toEqual([])
  expect(m).toMatchObject({ id: '7-4', played: 'h5e5', best: 'f1c4' })
  expect(m.note).toBe('3. hamlede Vxe5+ oynadın. Bundan sonra rakip vezirini alabilirdi.')
  expect(parseMistake(JSON.stringify(m))).toEqual(m)
  expect(mistakePuzzle(m).own).toBe('w')
  expect(new Chess(m.fen).turn()).toBe('w')
  expect(parseMistake('{"fen":"x"}')).toBeNull()
})
