import { useEffect, useMemo, useState } from 'react'
import { Board } from '../../board/Board.tsx'
import { START } from '../../core/game.ts'
import { parsePuzzle, pickPuzzle } from '../../core/puzzle.ts'
import type { Puzzle } from '../../core/puzzle.ts'
import { Solver } from '../Solver.tsx'
import { POOLS, useSolve } from './store.ts'

const SECONDS = 180
const MAX_FAILS = 3
const ALL = [...POOLS.best, ...POOLS.mate]

type Run = { ends: number; score: number; fails: number; used: Set<string>; puzzle: Puzzle }

/** Her doğru cevapta biraz zorlaşır. */
function deal(used: Set<string>, score: number): Pick<Run, 'used' | 'puzzle'> {
  const row = pickPuzzle(ALL, used, 400 + score * 35, 14)
  return { used: new Set([...used, row.id]), puzzle: parsePuzzle(row.row) }
}

export function Rush() {
  const { scores, score: saveScore } = useSolve()
  const [run, setRun] = useState<Run | null>(null)
  const [result, setResult] = useState<{ score: number; record: boolean } | null>(null)
  const [now, setNow] = useState(Date.now)
  const start = useMemo(() => START(), [])
  const left = run ? Math.max(0, Math.ceil((run.ends - now) / 1000)) : SECONDS

  useEffect(() => {
    if (!run) return
    const t = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(t)
  }, [run])

  const over = !!run && (left === 0 || run.fails >= MAX_FAILS)
  useEffect(() => {
    if (!over || !run) return
    setResult({ score: run.score, record: saveScore('rush', run.score) })
    setRun(null)
  }, [over, run, saveScore])

  if (run && !over) {
    return (
      <Solver
        key={run.puzzle.id} puzzle={run.puzzle}
        info={
          <p className="stats">
            <span>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>
            <span>{run.score} doğru</span>
            <span>{run.fails}/{MAX_FAILS} yanlış</span>
          </p>
        }
        onSolved={() => setTimeout(() => setRun((r) => r && { ...r, score: r.score + 1, ...deal(r.used, r.score + 1) }), 350)}
        onFail={() => setRun({ ...run, fails: run.fails + 1, ...deal(run.used, run.score) })}
        onNext={() => {}}
      />
    )
  }
  return (
    <>
      <Board position={start} markers={new Map()} selected={null} error={null} draggable={false} onSquare={() => {}} onMove={() => {}} />
      <section className="panel">
        <div className="copy">
          {result ? (
            <p className="right">{result.score} bulmaca çözdün.{result.record ? ' Yeni rekorun.' : ''}</p>
          ) : (
            <p>3 dakikan var. Bulmacalar gittikçe zorlaşır, 3 yanlışta tur biter. İpucu yok.</p>
          )}
          {scores.rush > 0 && <p className="tally">Rekorun: {scores.rush}</p>}
        </div>
        <div className="actions">
          <button
            type="button" className="btn primary"
            onClick={() => {
              setNow(Date.now())
              setRun({ ends: Date.now() + SECONDS * 1000, score: 0, fails: 0, ...deal(new Set(), 0) })
            }}
          >
            {result ? 'Yeniden' : 'Başla'}
          </button>
        </div>
      </section>
    </>
  )
}
