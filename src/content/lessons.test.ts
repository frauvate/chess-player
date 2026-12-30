import { Chess } from 'chess.js'
import { describe, expect, it } from 'vitest'
import { acceptedMoves, judge, playState } from '../core/play.ts'
import type { PlayStep } from '../core/lesson.ts'
import type { Move } from '../core/position.ts'
import { parsePlacement } from '../core/position.ts'
import { LESSONS } from './index.ts'

const all = LESSONS.flatMap((l) => l.steps.map((s) => ({ name: `${l.id}/${s.id}`, step: s })))
const step = (name: string) => all.find((x) => x.name === name)!.step
const black = (name: string) => new Chess(`${step(name).board} b - - 0 1`)

it('ders kimlikleri bütün bölümlerde benzersiz', () => {
  expect(new Set(LESSONS.map((l) => l.id)).size).toBe(LESSONS.length)
})

describe('oynanan adımlar', () => {
  for (const { name, step } of all) {
    if (step.kind !== 'play') continue
    it(name, () => {
      const used = new Set<string>()
      // Kabul edilen her yol sonuna kadar gidebilmeli; rakibin cevabı her birinde yasal olmalı.
      const walk = (moves: Move[]) => {
        if (moves.length === step.turns.length) return
        const good = acceptedMoves(step, moves)
        expect(good.length).toBeGreaterThan(0)
        const { chess } = playState(step, moves)!
        for (const move of good) {
          used.add(`${moves.length}:${chess.move(move).san}`)
          chess.undo()
          walk([...moves, move])
        }
      }
      walk([])
      step.turns.forEach((turn, i) => {
        if (Array.isArray(turn.goal)) for (const san of turn.goal) expect(used).toContain(`${i}:${san}`)
      })
    })
  }
})

it('seçmeli sorular geçerli', () => {
  for (const { step } of all) {
    parsePlacement(step.board.split(' ')[0])
    if (step.kind === 'choice') expect(step.options).toContain(step.answer)
  }
})

it('metinlerin iddiaları kurallarla uyuşuyor', () => {
  expect(black('sah-cekme/nedir').isCheck()).toBe(true)
  expect(black('sah-cekme/gorme').isCheck()).toBe(false)
  expect(black('mat/nedir').isCheckmate()).toBe(true)
  expect(black('mat/kacis').isCheck()).toBe(true)
  expect(black('mat/kacis').moves()).toEqual(['Kh7'])
  for (const n of ['pat/nedir', 'pat/ayirt-1', 'karisik/durum']) expect(black(n).isStalemate()).toBe(true)
  expect(black('pat/ayirt-2').isCheckmate()).toBe(true)

  const white = (n: string) => new Chess(step(n).board)
  expect(white('sahtan-cikma/araya-gir').moves()).toEqual(['Bf1'])
  expect(white('sahtan-cikma/al').moves()).toEqual(['Bxe1'])
  expect(new Chess(`${step('rok/gecis').board} w K - 0 1`).moves()).not.toContain('O-O')
  expect(white('rok/taraf').moves()).not.toContain('O-O')
  expect(white('karisik/coban').moves().filter((m) => m.endsWith('#'))).toEqual(['Qxf7#'])
  expect(judge(step('pat/kacin') as PlayStep, [], { from: 'g1', to: 'g6' })).toBe('stalemate')
  expect(judge(step('terfi/kale') as PlayStep, [], { from: 'f7', to: 'f8', promotion: 'q' })).toBe('stalemate')
  // Rakibin cevabı zorunlu ya da doğal: merdivenin sonunda gerçekten mat olmalı.
  const ladder = new Chess(step('mat/merdiven').board)
  for (const m of ['Rb6+', 'Ke7', 'Ra7+', 'Ke8', 'Rb8#']) ladder.move(m)
  expect(ladder.isCheckmate()).toBe(true)
})

it('her hamlenin ipucu, uyarı ve metni var', () => {
  for (const { name, step } of all) {
    if (step.kind !== 'play') continue
    for (const turn of step.turns) {
      for (const text of [turn.text ?? step.text, turn.hint ?? step.hint, turn.wrong ?? step.wrong]) {
        expect(text, name).not.toBe('')
      }
    }
  }
})

it('bölüm 2-4 iddiaları kurallarla uyuşuyor', () => {
  // Korunmayan siyah taşlar gerçekten yalnızca hedefler mi?
  const hang = step('asili/bul')
  const chess = black('asili/bul')
  const loose = chess.board().flat().filter((p) => p?.color === 'b' && p.type !== 'k' && !chess.isAttacked(p.square, 'b'))
  expect(loose.map((p) => p!.square).sort()).toEqual('targets' in hang && [...hang.targets].sort())

  expect(black('sayma/nedir').attackers('d5', 'w')).toHaveLength(2)
  expect(black('sayma/nedir').attackers('d5', 'b')).toHaveLength(1)
  expect(black('sayma/esit').attackers('d5', 'b')).toHaveLength(2)
  expect(black('sayma/say').attackers('d5', 'b')).toHaveLength(3)
  expect(black('savunucu/bul').attackers('d5', 'b')).toEqual(['f6'])
  expect(black('ispanyol/fikir').attackers('e5', 'b')).toEqual(['c6'])
  expect(black('acmaz/oynar-mi').moves({ square: 'd7' })).toEqual([])
  expect(black('acmaz/nedir').moves({ square: 'e5' })).toEqual([])
  expect(black('catal/nedir').isCheck()).toBe(true)
  expect(black('sis/nedir').isCheck()).toBe(true)
})

it('bölüm 6 iddiaları kurallarla uyuşuyor', () => {
  const board = (n: string) => step(n).board.split(' ')[0]
  const pawns = (n: string, color: string) =>
    new Chess(`${board(n)} w - - 0 1`).board().flat().filter((p) => p?.type === 'p' && p.color === color).map((p) => p!.square as string)
  const files = (s: string) => [-1, 1].map((d) => String.fromCharCode(s.charCodeAt(0) + d))
  // Siyah piyon bir gün bu kareye saldırabilir mi?
  const canHit = (n: string, s: string) => pawns(n, 'b').some((p) => files(s).includes(p[0]) && Number(p[1]) > Number(s[1]))
  expect(['b5', 'd5', 'g5'].map((s) => canHit('zayif-kare/hangisi', s))).toEqual([true, false, true])
  expect([canHit('zayif-kare/bekciyi-al', 'd5'), canHit('plan/sec', 'd5'), canHit('plan/uygula', 'd4')]).toEqual([false, false, false])
  const isolated = (n: string) => {
    const all = pawns(n, 'b')
    return all.filter((p) => !all.some((q) => files(p).includes(q[0]))).sort()
  }
  expect(isolated('piyon-yapisi/yalniz')).toEqual(['d5'])
  expect(isolated('piyon-yapisi/bul')).toEqual(['a7', 'c7'])
  expect(isolated('plan/zayiflik')).toEqual(['d5'])

  const white = new Chess(`${board('kotu-tas/bul')} w - - 0 1`)
  const reach = (s: string) => white.moves({ verbose: true }).filter((m) => m.from === s).length
  expect(reach('a1')).toBe(2)
  for (const s of ['c4', 'd1', 'f3']) expect(reach(s)).toBeGreaterThan(4)

  const siege = new Chess(step('piyon-yapisi/kusat').board)
  expect([siege.attackers('d5', 'w').length, siege.attackers('d5', 'b').length]).toEqual([2, 2])
  siege.move('Bf3')
  expect(siege.attackers('d5', 'w')).toHaveLength(3)

  const back = new Chess(step('plan/once-guven').board)
  back.move('Rd7')
  back.move('Rc1+')
  expect(back.moves()).toEqual(['Rd1'])
  back.move('Rd1')
  expect(back.moves()).toContain('Rxd1#')
})
