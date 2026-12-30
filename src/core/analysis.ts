import { Chess } from 'chess.js'
import { gameState, turkishSan } from './game.ts'
import type { Game } from './game.ts'
import type { PieceType } from './position.ts'
import { fromUci } from './puzzle.ts'
import type { Puzzle } from './puzzle.ts'

/** Bir konumun değeri, sırası gelen taraf açısından. */
export type Eval = { score: number; best: string | null }

const KINDS = ['into-danger', 'left-hanging', 'allowed-mate', 'missed-mate', 'missed-capture', 'quiet'] as const
export type MistakeKind = (typeof KINDS)[number]
export const isKind = (x: unknown): x is MistakeKind => KINDS.includes(x as MistakeKind)

/** Kaydedilen kırılma anı. */
export type Mistake = {
  id: string
  fen: string
  last: string | null
  played: string
  best: string
  score: number
  note: string
  /** Eski kayıtlarda yoktur, bkz. kindOf */
  kind?: MistakeKind
}

const MAX_MOMENTS = 3
const MIN_LOSS = 0.12
/** Kendi denemen, en iyi hamleden en fazla bu kadar kötüyse doğru sayılır. */
const CLOSE_ENOUGH = 0.05

/** Yüzde piyonu kazanma şansına çevirir; zaten kazanılmış oyunda küçük kayıplar önemsizleşir. */
export const winChance = (score: number) => 1 / (1 + Math.exp(-0.00368208 * score))
export const isCloseEnough = (best: number, tried: number) => winChance(best) - winChance(tried) <= CLOSE_ENOUGH

/** Bitmiş konumda motora sorulmaz. */
export function terminalEval(chess: Chess): Eval | null {
  if (chess.isCheckmate()) return { score: -10000, best: null }
  return chess.isGameOver() ? { score: 0, best: null } : null
}

const MINE: Record<PieceType, string> = {
  p: 'bir piyonunu', n: 'bir atını', b: 'bir filini', r: 'bir kaleni', q: 'vezirini', k: 'şahını',
}
const THEIRS: Record<PieceType, string> = {
  p: 'bir piyon', n: 'bir at', b: 'bir fil', r: 'bir kale', q: 'vezir', k: 'şah',
}

function explain(before: Chess, after: Chess, played: string, now: Eval, next: Eval): { kind: MistakeKind; why: string } {
  const captured = (chess: Chess, uci: string | null) =>
    uci ? chess.moves({ verbose: true }).find((m) => uci.startsWith(m.from + m.to))?.captured : undefined
  if (now.score > 9000) return { kind: 'missed-mate', why: `${10000 - now.score} hamlede mat vardı.` }
  if (next.score > 9000) return { kind: 'allowed-mate', why: `Bundan sonra rakip ${10000 - next.score} hamlede mat edebilirdi.` }
  const lost = captured(after, next.best)
  if (lost) {
    const same = next.best!.slice(2, 4) === played.slice(2, 4)
    return { kind: same ? 'into-danger' : 'left-hanging', why: `Bundan sonra rakip ${MINE[lost]} alabilirdi.` }
  }
  const missed = captured(before, now.best)
  if (missed) return { kind: 'missed-capture', why: `Oysa ${THEIRS[missed]} alabilirdin.` }
  return { kind: 'quiet', why: 'Bu hamle rakibin işini kolaylaştırdı.' }
}

/** Türü yazılmamış eski kayıtlarda tür açıklamadan çıkarılır. */
export function kindOf({ kind, note }: Mistake): MistakeKind {
  if (kind && KINDS.includes(kind)) return kind
  if (note.includes('mat vardı')) return 'missed-mate'
  if (note.includes('mat edebilirdi')) return 'allowed-mate'
  if (note.includes('alabilirdin')) return 'missed-capture'
  return note.includes('alabilirdi') ? 'left-hanging' : 'quiet'
}

/** `evals[i]`, i hamle oynandıktan sonraki konumdur. En pahalı hataları maç sırasıyla döndürür. */
export function findMoments(game: Game, evals: Eval[]): Mistake[] {
  const { san } = gameState(game.moves)!
  const first = game.color === 'w' ? 0 : 1
  return game.moves
    .flatMap((played, i) => {
      const { best, score } = evals[i]
      if (i % 2 !== first || !best || best === played) return []
      const loss = winChance(score) - winChance(-evals[i + 1].score)
      return loss >= MIN_LOSS ? [{ i, played, best, score, loss }] : []
    })
    .toSorted((a, b) => b.loss - a.loss)
    .slice(0, MAX_MOMENTS)
    .toSorted((a, b) => a.i - b.i)
    .map(({ i, played, best, score }) => {
      const before = gameState(game.moves.slice(0, i))!.chess
      const after = gameState(game.moves.slice(0, i + 1))!.chess
      const { kind, why } = explain(before, after, played, evals[i], evals[i + 1])
      return {
        id: `${game.id}-${i}`, fen: before.fen(), last: game.moves[i - 1] ?? null, played, best, score, kind,
        note: `${Math.floor(i / 2) + 1}. hamlede ${turkishSan(san[i])} oynadın. ${why}`,
      }
    })
}

export function parseMistake(text: string): Mistake | null {
  try {
    const m = JSON.parse(text) as Mistake
    const chess = new Chess(m.fen)
    chess.move({ from: m.best.slice(0, 2), to: m.best.slice(2, 4), promotion: m.best[4] })
    return typeof m.id === 'string' && typeof m.note === 'string' && typeof m.score === 'number' ? m : null
  } catch {
    return null
  }
}

export const mistakePuzzle = (m: Mistake): Puzzle => ({
  id: m.id, fen: m.fen, own: new Chess(m.fen).turn(), last: m.last ? fromUci(m.last) : null,
  moves: [m.best], mate: false, rating: 0, theme: 'mistake',
  mistake: { played: fromUci(m.played), note: m.note, score: m.score },
})
