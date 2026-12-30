import { useMemo, useRef, useState } from 'react'
import { useApp } from '../../app.ts'
import { Board } from '../../board/Board.tsx'
import { spriteUrl } from '../../board/sprites.ts'
import { CHALLENGES, challengeOf } from '../../content/challenges.ts'
import { START } from '../../core/game.ts'
import type { PieceType } from '../../core/position.ts'
import { AidSwitch } from '../AidSwitch.tsx'
import { Solver } from '../Solver.tsx'
import { Tabs } from '../Tabs.tsx'
import { Challenge } from './Challenge.tsx'
import { Coords } from './Coords.tsx'
import { Rush } from './Rush.tsx'
import { currentPuzzle, dueMistakes, POOLS, useSolve } from './store.ts'
import type { GameId, Pool } from './store.ts'

type Entry = { id: GameId; title: string; summary: string; icon: PieceType }
const GAMES: Entry[] = [
  { id: 'best', title: 'En iyi hamle', summary: 'Gerçek oyunlardan konumlar', icon: 'n' },
  { id: 'mate', title: 'Mat bul', summary: '1 ya da 2 hamlede mat', icon: 'k' },
  { id: 'rush', title: 'Hızlı tur', summary: '3 dakika, 3 yanlış hakkı', icon: 'q' },
  { id: 'coords', title: 'Kare bul', summary: '30 saniyede kare adları', icon: 'p' },
  { id: 'mistakes', title: 'Hatalarım', summary: 'Kendi maçlarından konumlar', icon: 'r' },
]

export function Solve() {
  const s = useSolve()
  const { session, solved, scores } = s
  const { aids, setAids } = useApp()
  const list = useRef<HTMLDialogElement>(null)
  const game = [...GAMES, ...CHALLENGES].find((g) => g.id === session.game)!
  const due = useMemo(() => dueMistakes(s.mistakes, s.reviews).length, [s.mistakes, s.reviews])
  const challenge = challengeOf(session.game)
  const count = (id: GameId) => {
    const levels = challengeOf(id)?.levels
    if (levels) return `${levels.filter((l) => s.challengeDone.has(`${id}/${l.id}`)).length}/${levels.length}`
    if (id === 'best' || id === 'mate') return `${POOLS[id].filter((p) => solved.has(p.id)).length}/${POOLS[id].length}`
    if (id === 'mistakes') return due ? `${due} hazır` : ''
    if (id !== 'rush' && id !== 'coords') return ''
    return scores[id] ? `Rekor ${scores[id]}` : ''
  }

  const entries = (items: Entry[]) => (
    <ol>
      {items.map((g) => (
        <li key={g.id}>
          <button
            type="button" aria-current={g.id === game.id || undefined}
            onClick={() => { s.setGame(g.id); list.current?.close() }}
          >
            <img src={spriteUrl(g.icon, 'w')} alt="" />
            <span className="name">{g.title}<small>{g.summary}</small></span>
            <span className="count">{count(g.id)}</span>
          </button>
        </li>
      ))}
    </ol>
  )

  return (
    <main className="app">
      <header className="status">
        <button type="button" className="crumb" onClick={() => list.current?.showModal()}>
          <span className="menu-icon" aria-hidden />
          <span>{game.title}</span>
          <span className="count">{count(game.id)}</span>
        </button>
        <div className="pips" aria-hidden>
          {challenge ? challenge.levels.map((l) => (
            <i key={l.id} className={l.id === s.challenges[challenge.id].level ? 'now' : s.challengeDone.has(`${challenge.id}/${l.id}`) ? 'done' : ''} />
          )) : <i />}
        </div>
      </header>

      {challenge ? <Challenge key={challenge.id} id={challenge.id} />
        : game.id === 'best' || game.id === 'mate' ? <Endless key={game.id} pool={game.id} />
        : game.id === 'rush' ? <Rush />
        : game.id === 'coords' ? <Coords />
        : <Mistakes key={s.mistakes.length} />}
      <Tabs />

      <dialog ref={list} className="lessons" aria-labelledby="games-title">
        <header>
          <h1 id="games-title">Oyunlar</h1>
          <button type="button" className="btn" onClick={() => list.current?.close()}>Kapat</button>
        </header>
        <AidSwitch on={aids.solve} onChange={(solve) => setAids({ solve })} note="Gidilecek kareler, karartma ve rakamlar" />
        {entries(GAMES)}
        <h2 className="chapter">Meydan okumalar</h2>
        {entries(CHALLENGES)}
      </dialog>
    </main>
  )
}

function Endless({ pool }: { pool: Pool }) {
  const { session, progress, solve, next } = useSolve()
  const track = session[pool]
  const puzzle = useMemo(() => currentPuzzle(track), [track.id])
  return (
    <Solver
      key={track.id} puzzle={puzzle} start={track}
      onProgress={(a) => progress(pool, a.moves, a.clean)}
      onSolved={(clean) => solve(pool, clean)}
      onNext={() => next(pool)} onSkip={() => next(pool)}
    />
  )
}

function Mistakes() {
  const { mistakes, reviews, review } = useSolve()
  // Cevaplanan konum listeden düşer; ekrandaki, "Sonraki"ye basılana kadar sabit kalmalı.
  const [puzzle, setPuzzle] = useState(() => dueMistakes(mistakes, reviews)[0])
  const start = useMemo(() => START(), [])
  if (!puzzle) {
    return (
      <>
        <Board position={start} markers={new Map()} selected={null} error={null} draggable={false} onSquare={() => {}} onMove={() => {}} />
        <section className="panel">
          <div className="copy">
            <p>
              {mistakes.length
                ? 'Şu an tekrar edilecek konum yok. Bildiklerin birkaç gün sonra yeniden sorulur.'
                : 'Burası maçlarındaki kırılma anlarıyla dolar. Bir maç bitir, gerisi kendiliğinden gelir.'}
            </p>
          </div>
        </section>
      </>
    )
  }
  return (
    <Solver
      key={puzzle.id} puzzle={puzzle}
      onSolved={(clean) => review(puzzle.id, clean)}
      onNext={() => {
        const state = useSolve.getState()
        const queue = dueMistakes(state.mistakes, state.reviews)
        setPuzzle(queue.find((p) => p.id !== puzzle.id) ?? queue[0])
      }}
    />
  )
}
