import { Chess } from 'chess.js'
import type { Move as ChessMove } from 'chess.js'
import { defend, distance, remaining } from './endgame.ts'
import type { FinishStep, PlayStep } from './lesson.ts'
import { parsePlacement } from './position.ts'
import type { Move, Position, Square } from './position.ts'

/** Tam kurallı adımın durumu. `beforeReply`, rakibin son cevabından önceki tahtadır. */
export type PlayState = {
  chess: Chess
  position: Position
  beforeReply: Position
  reply: Move | null
  /** Adım tamamlandı */
  over: boolean
}

export type Verdict = 'ok' | 'illegal' | 'wrong' | 'stalemate'
type GameStep = PlayStep | FinishStep

/** Taş kimliklerini koruyarak hamleyi uygular; tahta animasyonu buna dayanır. */
export function advance(pos: Position, m: ChessMove): Position {
  const next = new Map(pos)
  const piece = next.get(m.from)!
  next.delete(m.from)
  if (m.isEnPassant()) next.delete(m.to[0] + m.from[1])
  next.set(m.to, m.promotion ? { ...piece, type: m.promotion } : piece)
  if (m.isKingsideCastle() || m.isQueensideCastle()) {
    const [from, to] = m.isKingsideCastle() ? ['h', 'f'] : ['a', 'd']
    const rook = next.get(from + m.from[1])!
    next.delete(from + m.from[1])
    next.set(to + m.from[1], rook)
  }
  return next
}

const legal = (chess: Chess, move: Move) =>
  chess.moves({ verbose: true }).find(
    (m) => m.from === move.from && m.to === move.to && m.promotion === move.promotion,
  )

function accepts(step: GameStep, i: number, m: ChessMove): boolean {
  // Oyunsonunda kazancı elden kaçırmayan her hamle kabul edilir.
  if (step.kind === 'finish') return remaining(m) >= 0
  const goal = step.turns[i]?.goal
  if (!goal) return false
  if (goal === 'any') return true
  const after = new Chess(m.after)
  if (goal === 'mate') return after.isCheckmate()
  if (goal === 'check') return after.isCheck()
  return goal.includes(m.san)
}

/** Son hamleyle iş bitti mi? */
const ends = (step: FinishStep, m: ChessMove) => (step.goal === 'mate' ? m.san.endsWith('#') : !!m.promotion)

function extend(step: GameStep, before: PlayState, i: number, move: Move): PlayState | null {
  const chess = new Chess(before.chess.fen())
  const m = legal(chess, move)
  if (before.over || !m || !accepts(step, i, m)) return null
  chess.move(m.san)
  const over = step.kind === 'finish' ? ends(step, m) : i === step.turns.length - 1
  const beforeReply = advance(before.position, m)
  const answer = step.kind === 'play' ? step.turns[i].reply : over ? undefined : defend(chess)
  if (!answer) return { chess, position: beforeReply, beforeReply, reply: null, over }
  const r = chess.move(answer)
  return { chess, position: advance(beforeReply, r), beforeReply, reply: { from: r.from, to: r.to }, over }
}

/** Son hesaplanan durum; uzun oyunsonlarında her dokunuş bütün hamleleri yeniden oynatmasın. */
let cache: { step: GameStep; moves: Move[]; state: PlayState } | null = null

/** Kayıtlı hamleleri baştan oynatır; biri artık kabul edilmiyorsa null. */
export function playState(step: GameStep, moves: Move[]): PlayState | null {
  const same = (m: Move, i: number) =>
    m.from === moves[i].from && m.to === moves[i].to && m.promotion === moves[i].promotion
  let state: PlayState
  let done = 0
  if (cache?.step === step && cache.moves.length <= moves.length && cache.moves.every(same)) {
    state = cache.state
    done = cache.moves.length
  } else {
    const position = parsePlacement(step.board.split(' ')[0])
    state = { chess: new Chess(step.board), position, beforeReply: position, reply: null, over: false }
  }
  for (; done < moves.length; done++) {
    const next = extend(step, state, done, moves[done])
    if (!next) return null
    state = next
  }
  cache = { step, moves: [...moves], state }
  return state
}

export function judge(step: GameStep, moves: Move[], move: Move): Verdict {
  const { chess } = playState(step, moves)!
  const m = legal(chess, move)
  if (!m) return 'illegal'
  if (accepts(step, moves.length, m)) return 'ok'
  return new Chess(m.after).isStalemate() ? 'stalemate' : 'wrong'
}

export const playTargets = (chess: Chess, from: Square): Square[] =>
  [...new Set(chess.moves({ verbose: true }).filter((m) => m.from === from).map((m) => m.to as Square))]

export const isPromotion = (chess: Chess, { from, to }: Move): boolean =>
  chess.moves({ verbose: true }).some((m) => m.from === from && m.to === to && m.promotion)

/** Sıradaki hamlede kabul edilenlerin hepsi; oyunsonunda en kısa yol önde. */
export function acceptedMoves(step: GameStep, moves: Move[]): Move[] {
  const { chess, over } = playState(step, moves)!
  if (over) return []
  const good = chess.moves({ verbose: true }).filter((m) => accepts(step, moves.length, m))
  if (step.kind === 'finish') good.sort((a, b) => remaining(a) - remaining(b))
  return good
    .map((m) => ({ from: m.from, to: m.to, ...(m.promotion && { promotion: m.promotion }) }))
}

/** İpucunun gösterdiği hamle. */
export const playSolution = (step: GameStep, moves: Move[]): Move | null => acceptedMoves(step, moves)[0] ?? null

/** Oyunsonu en az kaç hamlede biter? */
export const shortest = (step: FinishStep): number => (distance(new Chess(step.board)) + 1) / 2
