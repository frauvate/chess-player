import { useEffect, useState } from 'react'
import { Board } from '../../board/Board.tsx'
import { ALL_SQUARES } from '../../core/position.ts'
import type { Color, Square } from '../../core/position.ts'
import { useSolve } from './store.ts'

const SECONDS = 30

const other = (not?: Square): Square => {
  const pool = ALL_SQUARES.filter((s) => s !== not)
  return pool[Math.floor(Math.random() * pool.length)]
}

type Run = { ends: number; score: number; target: Square; side: Color }

export function Coords() {
  const { scores, score: saveScore } = useSolve()
  const [run, setRun] = useState<Run | null>(null)
  const [side, setSide] = useState<Color>('w')
  const [wrong, setWrong] = useState<{ square: Square; key: number } | null>(null)
  const [result, setResult] = useState<{ score: number; record: boolean } | null>(null)
  const [now, setNow] = useState(Date.now)
  const left = run ? Math.max(0, Math.ceil((run.ends - now) / 1000)) : SECONDS

  useEffect(() => {
    if (!run) return
    const t = setInterval(() => setNow(Date.now()), 200)
    return () => clearInterval(t)
  }, [run])
  useEffect(() => {
    if (!run || left > 0) return
    setResult({ score: run.score, record: saveScore('coords', run.score) })
    setRun(null)
  }, [run, left, saveScore])

  const tap = (square: Square) => {
    if (!run) return
    if (square === run.target) setRun({ ...run, score: run.score + 1, target: other(run.target) })
    else setWrong((w) => ({ square, key: (w?.key ?? 0) + 1 }))
  }
  const begin = (color: Color) => {
    setSide(color)
    setWrong(null)
    setNow(Date.now())
    setRun({ ends: Date.now() + SECONDS * 1000, score: 0, target: other(), side: color })
  }

  return (
    <>
      <Board
        orientation={side} coords={!run} position={new Map()} markers={new Map()} selected={null}
        error={run ? wrong : null} draggable={false} onSquare={tap} onMove={() => {}}
      />
      <section className="panel">
        {run ? (
          <div className="copy">
            <p className="stats"><span>{left} sn</span><span>{run.score} doğru</span></p>
            <p className="target" aria-live="assertive">{run.target}</p>
          </div>
        ) : (
          <div className="copy">
            {result ? (
              <p className="right">{result.score} kare buldun.{result.record ? ' Yeni rekorun.' : ''}</p>
            ) : (
              <p>30 saniyede, adı yazan karelere dokun. Kenardaki harf ve sayılar tur boyunca gizlenir.</p>
            )}
            {scores.coords > 0 && <p className="tally">Rekorun: {scores.coords}</p>}
          </div>
        )}
        {!run && (
          <div className="actions">
            <button type="button" className="btn" onClick={() => begin('b')}>Siyahtan</button>
            <button type="button" className="btn primary" onClick={() => begin('w')}>Beyazdan</button>
          </div>
        )}
      </section>
    </>
  )
}
