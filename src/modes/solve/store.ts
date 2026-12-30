import { create } from 'zustand'
import { CHALLENGES, challengeOf } from '../../content/challenges.ts'
import type { ChallengeId } from '../../content/challenges.ts'
import data from '../../content/puzzles.json'
import { levelState, signature } from '../../core/challenge.ts'
import { mistakePuzzle, parseMistake } from '../../core/analysis.ts'
import type { Mistake } from '../../core/analysis.ts'
import { dueAt, formatReview, isSolved, nextTarget, parsePuzzle, parseReview, pickPuzzle, puzzleState } from '../../core/puzzle.ts'
import type { Puzzle, Review } from '../../core/puzzle.ts'
import { append, loadAll, save } from '../../storage/db.ts'

export type GameId = 'best' | 'mate' | 'rush' | 'coords' | 'mistakes' | ChallengeId
export type Pool = 'best' | 'mate'
type Row = { id: string; rating: number; row: string }

/** Satırlar ancak gösterileceği zaman çözümlenir. */
const rows = (list: string[]): Row[] => list.map((row) => ({ id: row.split('|')[0], rating: Number(row.split('|')[3]), row }))
export const POOLS: Record<Pool, Row[]> = { best: rows(data.best), mate: rows(data.mate) }
const BY_ID = new Map([...POOLS.best, ...POOLS.mate].map((r) => [r.id, r]))

type Track = { id: string; moves: string[]; clean: boolean; target: number }
type LevelRun = { level: string; moves: string[] }
type Challenges = Record<ChallengeId, LevelRun>
type Session = { game: GameId; best: Track; mate: Track; challenges: Challenges }

const deal = (pool: Pool, solved: ReadonlySet<string>, target: number): Track => ({
  id: pickPuzzle(POOLS[pool], solved, target).id, moves: [], clean: true, target,
})

const GAMES: GameId[] = ['best', 'mate', 'rush', 'coords', 'mistakes', ...CHALLENGES.map((c) => c.id)]
const START_TARGET = { best: 600, mate: 450 }

function restoreTrack(pool: Pool, raw: Partial<Track> | undefined, solved: ReadonlySet<string>): Track {
  const target = typeof raw?.target === 'number' ? raw.target : START_TARGET[pool]
  const row = BY_ID.get(raw?.id ?? '')
  if (!row || !Array.isArray(raw?.moves) || !puzzleState(parsePuzzle(row.row), raw.moves)) return deal(pool, solved, target)
  return { id: row.id, moves: raw.moves, clean: raw.clean !== false, target }
}

/** Kayıt uymuyorsa seviyeyi, o da yoksa bitmemiş ilk seviyeyi baştan açar. */
function restoreChallenges(raw: Partial<Challenges> | undefined, done: ReadonlySet<string>): Challenges {
  return Object.fromEntries(CHALLENGES.map(({ id, levels }) => {
    const run = raw?.[id]
    const level = levels.find((l) => l.id === run?.level)
    if (!level) return [id, { level: (levels.find((l) => !done.has(`${id}/${l.id}`)) ?? levels[0]).id, moves: [] }]
    return [id, { level: level.id, moves: Array.isArray(run?.moves) && levelState(level, run.moves) ? run.moves : [] }]
  })) as Challenges
}

type State = {
  session: Session
  challenges: Challenges
  /** "tour/tur-5" biten seviye, "92/15863724" bulunan sekiz vezir çözümü */
  challengeDone: ReadonlySet<string>
  playLevel: (id: ChallengeId, moves: string[]) => void
  openLevel: (id: ChallengeId, level: string) => void
  solved: ReadonlySet<string>
  scores: { rush: number; coords: number }
  mistakes: Mistake[]
  reviews: Review[]
  hydrate: () => Promise<void>
  setGame: (game: GameId) => void
  progress: (pool: Pool, moves: string[], clean: boolean) => void
  solve: (pool: Pool, clean: boolean) => void
  next: (pool: Pool) => void
  score: (game: 'rush' | 'coords', value: number) => boolean
  review: (id: string, ok: boolean) => void
}

const strings = (raw: unknown): string[] => (Array.isArray(raw) ? raw.filter((x) => typeof x === 'string') : [])

export const useSolve = create<State>()((set, get) => {
  const update = (patch: Partial<Session>) => {
    const session = { ...get().session, ...patch }
    set({ session, challenges: session.challenges })
    save('session:puzzle', session).catch(() => {})
  }
  const none = new Set<string>()
  const blank = restoreChallenges(undefined, none)
  const run = (id: ChallengeId, next: LevelRun) => update({ challenges: { ...get().session.challenges, [id]: next } })
  return {
    session: { game: 'best', best: deal('best', none, START_TARGET.best), mate: deal('mate', none, START_TARGET.mate), challenges: blank },
    challenges: blank,
    challengeDone: none,
    solved: none,
    scores: { rush: 0, coords: 0 },
    mistakes: [],
    reviews: [],

    async hydrate() {
      const before = get().session
      const records = await loadAll()
      const solved = new Set(strings(records.get('progress:puzzles')))
      const scores = { rush: 0, coords: 0 }
      for (const s of strings(records.get('progress:scores'))) {
        const [game, value] = s.split(':')
        if (game === 'rush' || game === 'coords') scores[game] = Math.max(scores[game], Number(value) || 0)
      }
      const from = (prefix: string) =>
        [...records].filter(([id]) => id.startsWith(prefix)).flatMap(([, list]) => strings(list))
      // İki cihaz aynı maçı incelediyse aynı konum iki kez gelebilir.
      const mistakes = [
        ...new Map(from('progress:game-').map(parseMistake).filter((m) => m !== null).map((m) => [m.id, m])).values(),
      ]
      const reviews = from('progress:reviews-').map(parseReview).filter((r) => r !== null)
      const challengeDone = new Set(strings(records.get('progress:challenges')))
      set({ solved, scores, mistakes, reviews, challengeDone })
      const raw = records.get('session:puzzle') as Partial<Session> | undefined
      if (!raw || get().session !== before || JSON.stringify(raw) === JSON.stringify(before)) return
      const challenges = restoreChallenges(raw.challenges, challengeDone)
      set({
        challenges,
        session: {
          challenges,
          game: GAMES.includes(raw.game!) ? raw.game! : 'best',
          best: restoreTrack('best', raw.best, solved),
          mate: restoreTrack('mate', raw.mate, solved),
        },
      })
    },

    playLevel(id, moves) {
      const { level: levelId } = get().session.challenges[id]
      run(id, { level: levelId, moves })
      const level = challengeOf(id)!.levels.find((l) => l.id === levelId)!
      if (!levelState(level, moves)!.over) return
      const items = [`${id}/${levelId}`]
      if (level.kind === 'queens' && level.size === 8) items.push(`92/${signature([...level.given, ...moves])}`)
      set({ challengeDone: new Set([...get().challengeDone, ...items]) })
      append('progress:challenges', items).catch(() => {})
    },

    openLevel: (id, level) => run(id, { level, moves: [] }),

    setGame: (game) => update({ game }),

    progress: (pool, moves, clean) => update({ [pool]: { ...get().session[pool], moves, clean } }),

    solve(pool, clean) {
      const track = get().session[pool]
      update({ [pool]: { ...track, target: nextTarget(track.target, clean) } })
      set({ solved: new Set([...get().solved, track.id]) })
      append('progress:puzzles', [track.id]).catch(() => {})
    },

    next(pool) {
      const track = get().session[pool]
      const skipped = !isSolved(parsePuzzle(BY_ID.get(track.id)!.row), track.moves)
      // Atlanan bulmaca hemen geri gelmesin.
      const avoid = new Set([...get().solved, track.id])
      update({ [pool]: deal(pool, avoid, skipped ? nextTarget(track.target, false) : track.target) })
    },

    score(game, value) {
      if (value <= get().scores[game]) return false
      set({ scores: { ...get().scores, [game]: value } })
      append('progress:scores', [`${game}:${value}`]).catch(() => {})
      return true
    },

    review(id, ok) {
      const r = { id, at: Date.now(), ok }
      set({ reviews: [...get().reviews, r] })
      append(`progress:reviews-${new Date(r.at).toISOString().slice(0, 7)}`, [formatReview(r)]).catch(() => {})
    },
  }
})

export const currentPuzzle = (track: Track): Puzzle => parsePuzzle(BY_ID.get(track.id)!.row)

/** Zamanı gelmiş hatalar, en eskisi önde. */
export function dueMistakes(mistakes: Mistake[], reviews: Review[], now = Date.now()): Puzzle[] {
  return mistakes
    .map((m) => ({ m, due: dueAt(reviews.filter((r) => r.id === m.id)) }))
    .filter((x) => x.due <= now)
    .sort((a, b) => a.due - b.due)
    .map((x) => mistakePuzzle(x.m))
}
