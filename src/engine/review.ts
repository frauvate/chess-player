import { findMoments, isCloseEnough, terminalEval } from '../core/analysis.ts'
import type { Eval, Mistake } from '../core/analysis.ts'
import { gameState } from '../core/game.ts'
import type { Game } from '../core/game.ts'
import { puzzleState } from '../core/puzzle.ts'
import type { Puzzle } from '../core/puzzle.ts'
import { analyse } from './stockfish.ts'

const DEPTH = 12

/** Maçın her konumunu değerlendirir. `onStep` false dönerse yarıda bırakır ve null verir. */
export async function reviewGame(game: Game, onStep: (done: number) => boolean): Promise<Mistake[] | null> {
  const evals: Eval[] = []
  for (let i = 0; i <= game.moves.length; i++) {
    const moves = game.moves.slice(0, i)
    const end = terminalEval(gameState(moves)!.chess)
    if (end) evals.push(end)
    else {
      const [c] = await analyse({ moves, depth: DEPTH, all: false })
      evals.push({ score: c.score, best: c.uci })
    }
    if (!onStep(i + 1)) return null
  }
  return findMoments(game, evals)
}

/** Kendi hatanda motorun hamlesinden başka iyi hamleler de olabilir; denemeyi motora sorar. */
export async function isGoodTry(puzzle: Puzzle, uci: string): Promise<boolean> {
  const { chess } = puzzleState(puzzle, [uci])!
  const reply = terminalEval(chess) ?? (await analyse({ fen: chess.fen(), moves: [], depth: DEPTH, all: false }))[0]
  return isCloseEnough(puzzle.mistake!.score, -reply.score)
}
