import { Chess } from 'chess.js'
import { advance } from './play.ts'
import { parsePlacement } from './position.ts'
import type { Color, Move, Position } from './position.ts'

export type Puzzle = {
  id: string
  /** Sıra çözende */
  fen: string
  own: Color
  /** Rakibin bu konuma getiren hamlesi */
  last: Move | null
  /** Çözen ve rakip sırayla, UCI */
  moves: string[]
  mate: boolean
  rating: number
  theme: string
  /** Kendi maçlarından gelenlerde: oynanan hamle, açıklama ve en iyi hamlenin puanı */
  mistake?: { played: Move; note: string; score: number }
}

export const fromUci = (uci: string): Move => ({ from: uci.slice(0, 2), to: uci.slice(2, 4) })

const play = (chess: Chess, uci: string) =>
  chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })

/** Lichess satırında FEN, rakibin hamlesinden öncesidir; ilk hamle onundur. */
export function parsePuzzle(row: string): Puzzle {
  const [id, before, list, rating, theme] = row.split('|')
  const [first, ...moves] = list.split(' ')
  const chess = new Chess(before)
  play(chess, first)
  return {
    id, fen: chess.fen(), own: chess.turn(), last: fromUci(first), moves,
    mate: /mate/i.test(theme), rating: Number(rating), theme,
  }
}

export type PuzzleState = { chess: Chess; position: Position; last: Move | null }

export function puzzleState(puzzle: Puzzle, moves: string[]): PuzzleState | null {
  const chess = new Chess(puzzle.fen)
  let position = parsePlacement(puzzle.fen.split(' ')[0])
  let last = puzzle.last
  try {
    for (const uci of moves) {
      position = advance(position, play(chess, uci))
      last = fromUci(uci)
    }
  } catch {
    return null
  }
  return { chess, position, last }
}

/** Beklenen hamle ya da mat eden başka bir hamle kabul edilir. */
export function isSolution(puzzle: Puzzle, moves: string[], uci: string): boolean {
  if (puzzle.moves[moves.length] === uci) return true
  return puzzleState(puzzle, [...moves, uci])?.chess.isCheckmate() ?? false
}

export const isSolved = (puzzle: Puzzle, moves: string[]): boolean =>
  moves.length >= puzzle.moves.length || (puzzleState(puzzle, moves)?.chess.isCheckmate() ?? false)

type Rated = { id: string; rating: number }

/** Hedef puana en yakın çözülmemişlerden birini seçer. Hepsi bittiyse baştan verir. */
export function pickPuzzle<T extends Rated>(
  pool: T[], solved: ReadonlySet<string>, target: number, spread = 8, random = Math.random,
): T {
  const open = pool.filter((p) => !solved.has(p.id))
  const near = (open.length ? open : pool)
    .toSorted((a, b) => Math.abs(a.rating - target) - Math.abs(b.rating - target))
    .slice(0, spread)
  return near[Math.floor(random() * near.length)]
}

export const nextTarget = (target: number, clean: boolean): number =>
  Math.max(400, Math.min(1600, target + (clean ? 25 : -40)))

/* Tekrar takvimi saklanmaz, cevap kayıtlarından hesaplanır; iki cihazın kayıtları böylece çakışmaz. */
const DAY = 86_400_000
const GAPS = [1, 3, 7, 16, 35]

export type Review = { id: string; at: number; ok: boolean }

export const formatReview = (r: Review) => `${r.id}@${r.at}:${r.ok ? 1 : 0}`
export function parseReview(text: string): Review | null {
  const m = text.match(/^(.+)@(\d+):([01])$/)
  return m && { id: m[1], at: Number(m[2]), ok: m[3] === '1' }
}

/** Son yanlıştan beri kaç temiz çözüm? Aynı gün içindeki tekrarlar tek sayılır. */
export function streakOf(reviews: Review[]): number {
  let days = new Set<number>()
  for (const r of reviews.toSorted((a, b) => a.at - b.at)) {
    if (r.ok) days.add(Math.floor(r.at / DAY))
    else days = new Set()
  }
  return days.size
}

/** Hiç sorulmamış konum hemen, bilinenler giderek uzayan aralıklarla gelir. Yanlış, diziyi başa alır. */
export function dueAt(reviews: Review[]): number {
  const last = Math.max(0, ...reviews.map((r) => r.at))
  const streak = streakOf(reviews)
  if (!last) return 0
  return streak === 0 ? last : last + GAPS[Math.min(streak, GAPS.length) - 1] * DAY
}
