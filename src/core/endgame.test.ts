import { Chess } from 'chess.js'
import { expect, it } from 'vitest'
import { LESSONS } from '../content/index.ts'
import { defend, distance, remaining } from './endgame.ts'
import { acceptedMoves, playSolution, playState, shortest } from './play.ts'
import type { Move } from './position.ts'

const at = (fen: string) => distance(new Chess(fen))
/** Seed'li rastgele: test her koşuda aynı. */
let seed = 7
const random = (n: number) => (seed = (seed * 1103515245 + 12345) % 2147483648) % n

const place = (pieces: [string, number][], turn: string) => {
  const rows = Array.from({ length: 8 }, (_, r) =>
    Array.from({ length: 8 }, (_, f) => pieces.find(([, s]) => s === (7 - r) * 8 + f)?.[0] ?? '1').join(''))
  return `${rows.join('/').replace(/1+/g, (m) => String(m.length))} ${turn} - - 0 1`
}

it('bilinen en uzun yollar: vezirle 10, kaleyle 16 hamle', () => {
  for (const [piece, longest] of [['Q', 19], ['R', 31]] as const) {
    let max = 0
    for (let wk = 0; wk < 64; wk += 1) for (let p = 0; p < 64; p += 5) for (let bk = 0; bk < 64; bk += 9) {
      if (new Set([wk, p, bk]).size < 3) continue
      max = Math.max(max, at(place([['K', wk], [piece, p], ['k', bk]], 'w')))
    }
    expect(max).toBeLessThanOrEqual(longest)
    expect(max).toBeGreaterThan(longest - 6)
  }
})

it('tablo, kurallarla tek adımda tutarlı', () => {
  let checked = 0
  while (checked < 600) {
    const piece = 'QRP'[random(3)]
    const squares = [random(64), piece === 'P' ? 8 + random(48) : random(64), random(64)]
    if (new Set(squares).size < 3) continue
    const turn = 'wb'[random(2)]
    const pieces: [string, number][] = [['K', squares[0]], [piece, squares[1]], ['k', squares[2]]]
    const chess = new Chess(place(pieces, turn))
    const f = (s: number) => [s & 7, s >> 3]
    const [a, b] = [f(squares[0]), f(squares[2])]
    if (Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) < 2) continue
    if (turn === 'w' && new Chess(place(pieces, 'b')).isCheck()) continue
    checked++
    const moves = chess.moves({ verbose: true })
    const d = distance(chess)
    if (turn === 'w') {
      const left = moves.map(remaining).filter((x) => x >= 0)
      expect(d, chess.fen()).toBe(left.length ? Math.min(...left) + 1 : -1)
    } else if (chess.isCheckmate()) expect(d).toBe(0)
    else {
      const left = moves.map((m) => distance(new Chess(m.after)))
      expect(d, chess.fen()).toBe(!left.length || left.includes(-1) ? -1 : Math.max(...left) + 1)
    }
  }
})

it('oyunsonu adımları ipucuyla en kısa yoldan biter', () => {
  for (const step of LESSONS.flatMap((l) => l.steps)) {
    if (step.kind !== 'finish') continue
    const moves: Move[] = []
    while (!playState(step, moves)!.over) moves.push(playSolution(step, moves)!)
    expect(moves.length).toBe(shortest(step))
  }
})

it('bölüm 5 metinlerinin iddiaları doğru', () => {
  const step = (l: string, s: string) => LESSONS.find((x) => x.id === l)!.steps.find((x) => x.id === s)!
  const board = (l: string, s: string) => step(l, s).board.split(' ')[0]
  const black = (l: string, s: string) => new Chess(`${board(l, s)} b - - 0 1`)
  // Vezir kilidi: iki kare arasında gidip gelir.
  expect(black('vezir-mat', 'kilit').moves()).toEqual(['Kh8'])
  expect(new Chess('7k/4Q3/8/8/8/8/8/4K3 b - - 0 1').moves()).toEqual(['Kg8'])
  // Kale şahından sonra yalnızca geri kareler.
  expect(new Chess('8/8/3k3R/8/3K4/8/8/8 b - - 0 1').moves().every((m) => m.endsWith('7'))).toBe(true)
  expect(new Chess('k7/7R/1K6/8/8/8/8/8 b - - 0 1').moves()).toEqual(['Kb8'])
  const wins = (fen: string) => at(fen) >= 0
  for (const [l, s, w, b] of [
    ['gecer', 'sira-siyahta', true, false], ['opozisyon', 'kimde', false, true], ['opozisyon', 'kenar', false, false],
  ] as const) {
    expect(wins(`${board(l, s)} w - - 0 1`), s).toBe(w)
    expect(wins(`${board(l, s)} b - - 0 1`), s).toBe(b)
  }
  const only = (l: string, s: string) => {
    const x = step(l, s)
    const chess = new Chess(x.board)
    return chess.moves({ verbose: true }).filter((m) => remaining(m) >= 0).map((m) => m.san)
  }
  expect(only('opozisyon', 'al')).toEqual(['Ke4'])
  expect(only('piyon-sonu', 'son')).toContain('d3')
  expect(only('gecer', 'kos')).toEqual(['a5'])
  // Beraberlik dersi (renkler ve yataylar ters): yalnızca dümdüz geri çekilmek kurtarır.
  const holds = ['d8', 'e8', 'f8', 'f6'].filter((s) => {
    const sq = (x: string) => (Number(x[1]) - 1) * 8 + x.charCodeAt(0) - 97
    return !wins(place([['K', sq('d5')], ['P', sq('e6')], ['k', sq(s)]], 'w'))
  })
  expect(holds).toEqual(['e8'])
  const draw = new Chess(step('piyon-sonu', 'berabere').board)
  for (const m of ['Ke1', 'Kd3', 'Kd1', 'e2+', 'Ke1', 'Ke3']) draw.move(m)
  expect(draw.isStalemate()).toBe(true)
})

it('savunma her zaman yasal ve hızlı', () => {
  const chess = new Chess('8/8/8/3k4/8/8/8/R3K3 w - - 0 1')
  chess.move('Kd2')
  expect(chess.moves()).toContain(defend(chess))
  const long = LESSONS.find((l) => l.id === 'kale-sah')!.steps.at(-1)!
  if (long.kind !== 'finish') throw new Error()
  // Aynı iki hamleyle oyalanan biri de kabul edilir.
  const moves: Move[] = []
  for (let i = 0; i < 20; i++) moves.push(acceptedMoves(long, moves).at(-1)!)
  const t = performance.now()
  expect(playState(long, moves)).not.toBeNull()
  console.log('20 hamlelik kayıt', Math.round(performance.now() - t), 'ms')
})
