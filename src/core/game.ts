import { Chess } from 'chess.js'
import { LEVELS } from './bot.ts'
import { advance } from './play.ts'
import { parsePlacement } from './position.ts'
import type { Color, Move, Position } from './position.ts'

export type Game = {
  /** Başlangıç zamanı; iki cihazdaki maçları ayırt eder. */
  id: number
  color: Color
  level: number
  /** UCI biçiminde: e2e4, e7e8q */
  moves: string[]
  resigned: boolean
}

export type GameState = { chess: Chess; position: Position; last: Move | null; san: string[] }

/** Başlangıç dizilişi, boşta duran tahtalar için. */
export const START = (): Position => gameState([])!.position

export const toUci = (m: Move) => m.from + m.to + (m.promotion ?? '')

/** Hamleleri baştan oynatır; yasal olmayan bir kayıtta null döner. */
export function gameState(moves: string[]): GameState | null {
  const chess = new Chess()
  let position = parsePlacement(chess.fen().split(' ')[0])
  const san: string[] = []
  let last: Move | null = null
  try {
    for (const uci of moves) {
      const m = chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })
      position = advance(position, m)
      san.push(m.san)
      last = { from: m.from, to: m.to }
    }
  } catch {
    return null
  }
  return { chess, position, last, san }
}

export function restoreGame(raw: unknown): Game | null {
  const g = raw as Partial<Game> | undefined
  if (!g || typeof g.id !== 'number' || (g.color !== 'w' && g.color !== 'b')) return null
  if (!Array.isArray(g.moves) || !g.moves.every((m) => typeof m === 'string') || !gameState(g.moves)) return null
  const level = LEVELS[g.level ?? -1] ? g.level! : 0
  return { id: g.id, color: g.color, level, moves: g.moves, resigned: g.resigned === true }
}

export type Outcome = { won: boolean | null; text: string }

export function outcome(game: Game, chess: Chess): Outcome | null {
  if (game.resigned) return { won: false, text: 'Maçı bıraktın. Rakip kazandı.' }
  if (chess.isCheckmate()) {
    return chess.turn() === game.color
      ? { won: false, text: 'Mat. Rakip kazandı.' }
      : { won: true, text: 'Mat. Kazandın.' }
  }
  if (chess.isStalemate()) return { won: null, text: 'Pat. Berabere bitti.' }
  if (chess.isThreefoldRepetition()) return { won: null, text: 'Aynı konum üç kez oluştu. Berabere.' }
  if (chess.isInsufficientMaterial()) return { won: null, text: 'Mat edecek taş kalmadı. Berabere.' }
  if (chess.isDraw()) return { won: null, text: '50 hamledir taş alınmadı, piyon oynamadı. Berabere.' }
  return null
}

/** Son kendi hamleni ve varsa rakibin cevabını siler. */
export function takeBack(game: Game): Game {
  const first = game.color === 'w' ? 0 : 1
  const mine = game.moves.findLastIndex((_, i) => i % 2 === first)
  return mine < 0 ? game : { ...game, moves: game.moves.slice(0, mine), resigned: false }
}

const LETTERS: Record<string, string> = { K: 'Ş', Q: 'V', R: 'K', B: 'F', N: 'A' }

/** Türkçe gösterim: Nf3 → Af3, Bxc6 → Fxc6, e8=Q → e8=V */
export const turkishSan = (san: string) => san.replace(/[KQRBN]/g, (c) => LETTERS[c])
