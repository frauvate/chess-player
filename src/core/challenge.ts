import { ALL_SQUARES, applyMove, attacksFrom, fileOf, parsePlacement, rankOf } from './position.ts'
import type { Move, Position, Square } from './position.ts'

type Base = { id: string; text: string; hint: string; done: string }

/** Her hamle bir taş alır. `pawn`: tek beyaz piyon hepsini toplar. `solo`: taşların birbirini alır, biri kalır. */
export type CaptureLevel = Base & ({ kind: 'pawn'; board: string } | { kind: 'solo'; board: string })
/** Vezirleri birbirini görmeyecek şekilde yerleştir. `guide` tutulan kareleri gösterir. */
export type QueensLevel = Base & { kind: 'queens'; size: number; given: Square[]; guide: boolean }
/** Atla her kareye bir kez uğra. `guide` her adayın çıkış sayısını gösterir. */
export type TourLevel = Base & { kind: 'tour'; files: number; ranks: number; start: Square; guide: boolean }
export type Level = CaptureLevel | QueensLevel | TourLevel

/** Çözücünün cevabı: devam hamleleri, çözüm yok (null) ya da süre yetmedi. */
export type Answer = string[] | null | 'unknown'

export type LevelState = {
  position: Position
  /** Oynanabilen hamleler: alma için "e2d3", ötekiler için kare adı */
  next: string[]
  left: number
  over: boolean
}

export const areaOf = (level: Level): Square[] => {
  if (level.kind === 'pawn' || level.kind === 'solo') return ALL_SQUARES
  const [files, ranks] = level.kind === 'queens' ? [level.size, level.size] : [level.files, level.ranks]
  return ALL_SQUARES.filter((s) => fileOf(s) < files && rankOf(s) < ranks)
}

/* Alma bulmacaları */

/** Solo satrançta iki kez alan taş yorulur; siyaha döner, artık alamaz ama alınabilir. */
const MAX_CAPTURES = 2
type Captures = { position: Position; used: Record<string, number> }

function captures({ position }: Captures, solo: boolean): Move[] {
  const out: Move[] = []
  for (const [from, piece] of position) {
    if (piece.color !== 'w') continue
    for (const to of attacksFrom(position, from, piece)) {
      const target = position.get(to)
      if (target && target.type !== 'k' && (solo || target.color === 'b')) out.push({ from, to })
    }
  }
  return out
}

function capture(state: Captures, move: Move, solo: boolean): Captures {
  const position = applyMove(state.position, move)
  if (!solo) return { position, used: state.used }
  const piece = position.get(move.to)!
  const used = { ...state.used, [piece.id]: (state.used[piece.id] ?? 0) + 1 }
  if (used[piece.id] >= MAX_CAPTURES) position.set(move.to, { ...piece, color: 'b' })
  return { position, used }
}

function solveCaptures(state: Captures, solo: boolean): Answer {
  const dead = new Set<string>()
  let budget = 30_000
  const search = (s: Captures): string[] | null => {
    if (s.position.size === 1) return []
    const key = [...s.position].map(([sq, p]) => sq + p.type + (s.used[p.id] ?? 0)).sort().join()
    if (dead.has(key) || --budget < 0) return null
    for (const move of captures(s, solo)) {
      const rest = search(capture(s, move, solo))
      if (rest) return [move.from + move.to, ...rest]
    }
    dead.add(key)
    return null
  }
  return search(state) ?? (budget < 0 ? 'unknown' : null)
}

/* Vezirler */

export const seesQueen = (a: Square, b: Square): boolean => {
  const df = Math.abs(fileOf(a) - fileOf(b))
  const dr = Math.abs(rankOf(a) - rankOf(b))
  return df === 0 || dr === 0 || df === dr
}

function solveQueens(size: number, placed: Square[]): Answer {
  const file = [...'abcdefgh'].slice(0, size).find((f) => !placed.some((s) => s[0] === f))
  if (!file) return []
  for (let rank = 1; rank <= size; rank++) {
    const square = file + rank
    if (placed.some((s) => seesQueen(s, square))) continue
    const rest = solveQueens(size, [...placed, square])
    if (rest) return [square, ...rest]
  }
  return null
}

/** Aynı diziliş hangi sırayla kurulursa kurulsun aynı imzayı verir. */
export const signature = (squares: Square[]): string => squares.toSorted().map((s) => s[1]).join('')

/* At turu */

export const knightMoves = (from: Square, area: readonly Square[]): Square[] =>
  area.filter((s) => Math.abs(fileOf(s) - fileOf(from)) * Math.abs(rankOf(s) - rankOf(from)) === 2)

/** Önce çıkışı en az olan kareyi dener; dar köşeler sona kalmaz. */
function solveTour(area: Square[], path: Square[]): Answer {
  const graph = area.map((s) => knightMoves(s, area).map((t) => area.indexOf(t)))
  const seen = area.map((s) => path.includes(s))
  const exits = (i: number) => graph[i].reduce((n, t) => n + (seen[t] ? 0 : 1), 0)
  let budget = 60_000
  const search = (at: number, left: number): number[] | null => {
    if (left === 0) return []
    if (--budget < 0) return null
    const options = graph[at].filter((t) => !seen[t]).map((t) => [t, exits(t)]).sort((a, b) => a[1] - b[1])
    for (const [t] of options) {
      seen[t] = true
      const rest = search(t, left - 1)
      if (rest) return [t, ...rest]
      seen[t] = false
    }
    return null
  }
  const found = search(area.indexOf(path.at(-1)!), area.length - path.length)
  return found?.map((i) => area[i]) ?? (budget < 0 ? 'unknown' : null)
}

/* Ortak */

function replayCaptures(level: CaptureLevel, moves: string[]): Captures | null {
  const solo = level.kind === 'solo'
  let state: Captures = { position: parsePlacement(level.board), used: {} }
  for (const m of moves) {
    const move = captures(state, solo).find((x) => x.from + x.to === m)
    if (!move) return null
    state = capture(state, move, solo)
  }
  return state
}

/** Kayıtlı hamlelerden durumu kurar; uymayan kayıtta null. */
export function levelState(level: Level, moves: string[]): LevelState | null {
  if (level.kind === 'pawn' || level.kind === 'solo') {
    const state = replayCaptures(level, moves)
    if (!state) return null
    const left = state.position.size - 1
    return { position: state.position, next: captures(state, level.kind === 'solo').map((m) => m.from + m.to), left, over: left === 0 }
  }
  const area = areaOf(level)
  const position: Position = new Map()
  if (level.kind === 'queens') {
    const placed: Square[] = []
    for (const s of [...level.given, ...moves]) {
      if (!area.includes(s) || placed.some((q) => seesQueen(q, s))) return null
      placed.push(s)
      position.set(s, { id: s, type: 'q', color: level.given.includes(s) ? 'b' : 'w' })
    }
    const left = level.size - placed.length
    return { position, next: area.filter((s) => !placed.some((q) => seesQueen(q, s))), left, over: left === 0 }
  }
  const path = [level.start]
  for (const s of moves) {
    if (path.includes(s) || !knightMoves(path.at(-1)!, area).includes(s)) return null
    path.push(s)
  }
  const at = path.at(-1)!
  position.set(at, { id: 'at', type: 'n', color: 'w' })
  const left = area.length - path.length
  return { position, next: knightMoves(at, area).filter((s) => !path.includes(s)), left, over: left === 0 }
}

export function solveLevel(level: Level, moves: string[]): Answer {
  if (level.kind === 'queens') return solveQueens(level.size, [...level.given, ...moves])
  if (level.kind === 'tour') return solveTour(areaOf(level), [level.start, ...moves])
  return solveCaptures(replayCaptures(level, moves)!, level.kind === 'solo')
}
