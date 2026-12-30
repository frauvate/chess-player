import { create } from 'zustand'
import { useApp } from '../../app.ts'
import { LEVELS, pickMove } from '../../core/bot.ts'
import { gameState, outcome, restoreGame, takeBack, toUci } from '../../core/game.ts'
import type { Game } from '../../core/game.ts'
import { mistakePuzzle, parseMistake } from '../../core/analysis.ts'
import type { Puzzle } from '../../core/puzzle.ts'
import { isPromotion, playTargets } from '../../core/play.ts'
import type { Color, Move, PieceType, Square } from '../../core/position.ts'
import { reviewGame } from '../../engine/review.ts'
import { analyse } from '../../engine/stockfish.ts'
import { append, loadAll, save } from '../../storage/db.ts'
import { useSolve } from '../solve/store.ts'

/** Hemen gelen cevap okunmuyor; rakip en az bu kadar bekler. */
const MIN_THINK = 600
const HINT_DEPTH = 12

type State = {
  game: Game | null
  selected: Square | null
  promoting: Move | null
  feedback: { text: string; square?: Square; key: number } | null
  /** 1: oynanacak taş, 2: hamlenin tamamı */
  hint: { move: Move; level: 1 | 2 } | null
  busy: 'bot' | 'hint' | null
  engineFailed: boolean
  /** İncelenen konum yüzdesi */
  analysing: number | null
  /** Bu maçın kırılma anları; incelenmediyse null */
  moments: Puzzle[] | null
  hydrate: () => Promise<void>
  start: (color: Color, level: number) => void
  tapSquare: (square: Square) => void
  tryMove: (move: Move) => void
  promote: (type: PieceType) => void
  undo: () => void
  hintUp: () => Promise<void>
  resign: () => void
  /** Sıra rakipteyse düşünmesini başlatır; tekrar çağrılması zararsızdır. */
  wake: () => Promise<void>
  analyseGame: () => Promise<void>
}

/** Kayıt birleştirilince sırası değişebilir; maç sırasına konur. */
const readMoments = (list: unknown[]): Puzzle[] =>
  [...new Map(list.map((x) => parseMistake(String(x))).filter((m) => m !== null).map((m) => [m.id, m])).values()]
    .sort((a, b) => Number(a.id.split('-')[1]) - Number(b.id.split('-')[1]))
    .map(mistakePuzzle)

let key = 0
const say = (text: string, square?: Square) => ({ text, square, key: ++key })
const clear = { selected: null, promoting: null, feedback: null, hint: null }

export const usePlay = create<State>()((set, get) => {
  const update = (game: Game) => {
    set({ game, ...clear, busy: null, analysing: null, moments: null })
    save('session:play', game).catch(() => {})
    void get().wake()
  }
  /** Sırası gelen, bitmemiş maç. */
  const turn = (who: 'me' | 'bot') => {
    const { game } = get()
    if (!game) return null
    const state = gameState(game.moves)!
    if (outcome(game, state.chess)) return null
    return (state.chess.turn() === game.color) === (who === 'me') ? { game, ...state } : null
  }

  return {
    game: null,
    ...clear,
    busy: null,
    engineFailed: false,
    analysing: null,
    moments: null,

    async hydrate() {
      const before = get().game
      const records = await loadAll()
      const game = restoreGame(records.get('session:play'))
      if (get().game !== before) return
      const found = game && records.get(`progress:game-${game.id}`)
      const moments = Array.isArray(found) ? readMoments(found) : null
      if (JSON.stringify(game) === JSON.stringify(before)) {
        if (moments && !get().moments) set({ moments })
        return
      }
      set({ game, ...clear, busy: null, analysing: null, moments })
      void get().wake()
    },

    start: (color, level) => update({ id: Date.now(), color, level, moves: [], resigned: false }),

    async wake() {
      const { game: current, moments } = get()
      const ended = current && outcome(current, gameState(current.moves)!.chess)
      if (ended && !moments && current.moves.length > 1 && useApp.getState().mode === 'play') void get().analyseGame()
      const now = turn('bot')
      if (!now || get().busy === 'bot' || useApp.getState().mode !== 'play') return
      const { game } = now
      set({ busy: 'bot', engineFailed: false })
      const level = LEVELS[game.level]
      try {
        const [candidates] = await Promise.all([
          analyse({ moves: game.moves, depth: level.depth, all: !!level.sloppy }),
          new Promise((r) => setTimeout(r, MIN_THINK)),
        ])
        // Bu arada geri alınmış ya da yeni maç başlamış olabilir.
        if (get().game !== game) return
        update({ ...game, moves: [...game.moves, pickMove(candidates, level, game.moves.length)] })
      } catch {
        if (get().game === game) set({ busy: null, engineFailed: true })
      }
    },

    tapSquare(square) {
      const { selected, promoting } = get()
      const now = turn('me')
      if (!now) return
      if (promoting) return set({ promoting: null, selected: null })
      if (now.position.get(square)?.color === now.game.color) {
        set({ selected: selected === square ? null : square, feedback: null })
      } else if (selected) get().tryMove({ from: selected, to: square })
    },

    tryMove(move) {
      const now = turn('me')
      if (!now) return
      if (!playTargets(now.chess, move.from).includes(move.to)) {
        const text = now.chess.isCheck()
          ? 'Şahın hâlâ saldırı altında kalır. Önce onu kurtar.'
          : `Bu taş ${move.to} karesine gidemez.`
        return set({ feedback: say(text, move.to), selected: null })
      }
      if (!move.promotion && isPromotion(now.chess, move)) {
        return set({ promoting: move, selected: move.from, feedback: null })
      }
      update({ ...now.game, moves: [...now.game.moves, toUci(move)] })
    },

    promote(type) {
      const { promoting } = get()
      if (promoting) get().tryMove({ ...promoting, promotion: type })
    },

    undo() {
      const { game } = get()
      if (game) update(takeBack(game))
    },

    async hintUp() {
      const { hint, busy } = get()
      const { game } = get()
      if (!game || !LEVELS[game.level].hints) return
      if (hint) return set({ hint: { ...hint, level: 2 } })
      const now = turn('me')
      if (!now || busy) return
      set({ busy: 'hint', engineFailed: false })
      try {
        const [{ uci }] = await analyse({ moves: now.game.moves, depth: HINT_DEPTH, all: false })
        if (get().game !== now.game) return
        set({ busy: null, hint: { move: { from: uci.slice(0, 2), to: uci.slice(2, 4) }, level: 1 } })
      } catch {
        if (get().game === now.game) set({ busy: null, engineFailed: true })
      }
    },

    async analyseGame() {
      const { game, analysing } = get()
      if (!game || analysing !== null) return
      set({ analysing: 0, engineFailed: false })
      try {
        const found = await reviewGame(game, (done) => {
          const open = get().game
          // Geri alınan maç bırakılır; yeni maç başladıysa eskisinin analizi arkada biter.
          if (open !== game) return open?.id !== game.id
          set({ analysing: Math.round((100 * done) / (game.moves.length + 1)) })
          return true
        })
        if (!found) return
        const list = found.map((m) => JSON.stringify(m))
        await append(`progress:game-${game.id}`, list).catch(() => {})
        void useSolve.getState().hydrate()
        if (get().game === game) set({ analysing: null, moments: readMoments(list) })
      } catch {
        if (get().game === game) set({ analysing: null, engineFailed: true })
      }
    },

    resign() {
      const { game } = get()
      if (game) update({ ...game, resigned: true })
    },
  }
})
