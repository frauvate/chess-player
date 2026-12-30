import { applyMove, destinations, parsePlacement } from './position.ts'
import { playState } from './play.ts'
import type { Move, PieceType, Position, Square } from './position.ts'

type Base = {
  id: string
  /** FEN taş dizilimi; `play` ve `finish` adımlarında tam FEN */
  board: string
  text: string
  marks?: Square[]
}

/** Göster: oku ve geç. `showMoves` verilen taşın gidebileceği kareleri işaretler. */
export type ShowStep = Base & { kind: 'show'; showMoves?: Square }
/** İşaretle: hedef karelerin hepsini bul. */
export type TapStep = Base & {
  kind: 'tap'
  targets: Square[]
  hint: string
  wrong: string
  done: string
}
/** Götür: beyaz taşı hedef karelerin hepsine ulaştır; hedefte rakip taş varsa alınır. */
export type ReachStep = Base & { kind: 'reach'; targets: Square[]; hint: string; done: string }

/** Seç: tahtaya bakıp seçeneklerden birini işaretle. */
export type ChoiceStep = Base & { kind: 'choice'; options: string[]; answer: string; wrong: string; done: string }
/** Oyna: tam kurallarla, gerekirse rakibin cevaplarıyla. Hamleler SAN olarak yazılır. */
export type PlayStep = Base & {
  kind: 'play'
  /** Hamleye özel metinler verilirse adımın genel metinlerinin yerine geçer. */
  turns: {
    goal: 'any' | 'check' | 'mate' | string[]
    reply?: string
    text?: string
    hint?: string
    wrong?: string
  }[]
  hint: string
  wrong: string
  done: string
}

/** Sürdür: tek taşla kalan oyunsonunu, en iyi savunan şaha karşı sonuna kadar oyna. */
export type FinishStep = Base & { kind: 'finish'; goal: 'mate' | 'promote'; hint: string; done: string }

export type Step = ShowStep | TapStep | ReachStep | ChoiceStep | PlayStep | FinishStep
export type Lesson = { id: string; icon: PieceType; title: string; summary: string; steps: Step[] }

export type ReachState = { position: Position; remaining: Square[] }

/** Hamle listesini baştan oynatır. Yasal olmayan hamlede null döner (bozuk kayıt). */
export function replay(step: Step, moves: Move[]): ReachState | null {
  if (step.kind === 'play' || step.kind === 'finish') {
    const state = playState(step, moves)
    return state && { position: state.position, remaining: [] }
  }
  let position = parsePlacement(step.board)
  let remaining = step.kind === 'reach' ? step.targets : []
  for (const move of moves) {
    if (!destinations(position, move.from).includes(move.to)) return null
    position = applyMove(position, move)
    remaining = remaining.filter((t) => t !== move.to)
  }
  return { position, remaining }
}

function stateKey({ position, remaining }: ReachState): string {
  const pieces = [...position].map(([s, p]) => s + p.color + p.type).sort()
  return pieces.join() + '|' + remaining.join()
}

/** En kısa çözüm. Çözüm yoksa null. İpucu, çıkmaz uyarısı ve içerik testleri bunu kullanır. */
export function solve(start: ReachState, limit = 20000): Move[] | null {
  if (start.remaining.length === 0) return []
  const seen = new Set([stateKey(start)])
  const queue: { state: ReachState; path: Move[] }[] = [{ state: start, path: [] }]
  for (let i = 0; i < queue.length && seen.size < limit; i++) {
    const { state, path } = queue[i]
    for (const [from, piece] of state.position) {
      if (piece.color !== 'w') continue
      for (const to of destinations(state.position, from)) {
        const next: ReachState = {
          position: applyMove(state.position, { from, to }),
          remaining: state.remaining.filter((t) => t !== to),
        }
        const nextPath = [...path, { from, to }]
        if (next.remaining.length === 0) return nextPath
        const key = stateKey(next)
        if (seen.has(key)) continue
        seen.add(key)
        queue.push({ state: next, path: nextPath })
      }
    }
  }
  return null
}
