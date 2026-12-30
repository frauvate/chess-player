import { useMemo, useRef, useState } from 'react'
import { useApp } from '../../app.ts'
import { Board } from '../../board/Board.tsx'
import type { Marker } from '../../board/Board.tsx'
import { LESSONS } from '../../content/index.ts'
import { TOPICS } from '../../content/topics.ts'
import { kindOf, mistakePuzzle } from '../../core/analysis.ts'
import type { MistakeKind } from '../../core/analysis.ts'
import { START } from '../../core/game.ts'
import type { Square } from '../../core/position.ts'
import { puzzleState } from '../../core/puzzle.ts'
import type { Puzzle } from '../../core/puzzle.ts'
import { summarise } from '../../core/topics.ts'
import { Solver } from '../Solver.tsx'
import { useSolve } from '../solve/store.ts'
import { Tabs } from '../Tabs.tsx'
import { LessonList, nextReview, openList } from './LessonList.tsx'
import { useLearn } from './store.ts'

const PER_RUN = 5

/** 7. bölümün bir dersi: bir hata türü, kendi maçlarından konumlarla. */
export function Review({ kind }: { kind: MistakeKind }) {
  const { mistakes, reviews, review } = useSolve()
  const setReview = useApp((a) => a.setReview)
  const openLesson = useLearn((l) => l.openLesson)
  const list = useRef<HTMLDialogElement>(null)
  const topic = TOPICS.find((t) => t.kind === kind)!
  const lesson = LESSONS.find((l) => l.id === topic.lesson)!
  const state = useMemo(() => summarise(mistakes, reviews).find((t) => t.kind === kind), [mistakes, reviews, kind])
  // Çözülen konum listeden düşer; süren tekrarın sırası bu yüzden başta dondurulur.
  const [run, setRun] = useState<{ queue: Puzzle[]; at: number; clean: number } | null>(null)
  const current = run?.queue[run.at]
  const due = state?.due ?? []

  const sample = useMemo(() => {
    const m = state?.due[0] ?? mistakes.findLast((x) => kindOf(x) === kind)
    return m && mistakePuzzle(m)
  }, [state, mistakes, kind])
  const markers = new Map<Square, Marker>()
  if (sample) markers.set(sample.mistake!.played.from, 'bad').set(sample.mistake!.played.to, 'bad')
  const step = () => setRun((r) => r && { ...r, at: r.at + 1 })

  return (
    <main className="app">
      <header className="status">
        <button type="button" className="crumb" onClick={() => openList(list)}>
          <span className="menu-icon" aria-hidden />
          <span>{topic.title}</span>
          {current && <span className="count">{run!.at + 1}/{run!.queue.length}</span>}
        </button>
        <div className="pips" aria-hidden>
          {run ? run.queue.map((p, i) => <i key={p.id} className={i === run.at ? 'now' : i < run.at ? 'done' : ''} />) : <i />}
        </div>
      </header>

      {current ? (
        <Solver
          key={current.id} puzzle={current}
          onSolved={(clean) => {
            review(current.id, clean)
            if (clean) setRun((r) => r && { ...r, clean: r.clean + 1 })
          }}
          onNext={step} onSkip={step}
        />
      ) : (
        <>
          <Board
            position={sample ? puzzleState(sample, [])!.position : START()} orientation={sample?.own}
            markers={markers} selected={null} error={null} draggable={false} onSquare={() => {}} onMove={() => {}}
          />
          <section className="panel">
            <div className="copy">
              {run && <p className="right">Tekrar bitti. {run.queue.length} konumdan {run.clean} tanesini ilk denemede buldun.</p>}
              {!run && <p>{topic.text}</p>}
              <p className="tally">
                {!state ? 'Bu türden kayıtlı hatan yok.'
                  : due.length ? `${due.length} konum hazır.`
                    : state.next ? `Sıradaki tekrar ${nextReview(state.next)}.`
                      : 'Bu hatayı düzelttin. Yeni bir maçta yaparsan burası yeniden dolar.'}
              </p>
            </div>
            <div className="actions">
              <button type="button" className="btn" onClick={() => { setReview(null); openLesson(lesson.id) }}>İlgili ders</button>
              {due.length ? (
                <button
                  type="button" className="btn primary"
                  onClick={() => setRun({ queue: due.slice(0, PER_RUN).map(mistakePuzzle), at: 0, clean: 0 })}
                >
                  {run ? 'Devam' : 'Başla'}
                </button>
              ) : (
                <button type="button" className="btn primary" onClick={() => openList(list)}>Dersler</button>
              )}
            </div>
          </section>
        </>
      )}
      <Tabs />
      <LessonList list={list} />
    </main>
  )
}
