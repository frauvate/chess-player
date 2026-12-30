import { useRef } from 'react'
import { useApp } from '../../app.ts'
import { Board } from '../../board/Board.tsx'
import type { Marker } from '../../board/Board.tsx'
import { CHAPTERS, LESSONS } from '../../content/index.ts'
import { replay, solve } from '../../core/lesson.ts'
import { playSolution, playState, playTargets, shortest } from '../../core/play.ts'
import { destinations, isAttacked } from '../../core/position.ts'
import type { Position, Square } from '../../core/position.ts'
import { Promotion } from '../Promotion.tsx'
import { Tabs } from '../Tabs.tsx'
import { LessonList, openList } from './LessonList.tsx'
import { Review } from './Review.tsx'
import { isDone, isLessonDone, locate, useLearn } from './store.ts'

export function Learn() {
  const review = useApp((a) => a.review)
  return review ? <Review key={review} kind={review} /> : <LessonView />
}

function LessonView() {
  const s = useLearn()
  const list = useRef<HTMLDialogElement>(null)
  const { session, selected, feedback, progress } = s
  const { lesson, index, step } = locate(session)
  const game = step.kind === 'play' || step.kind === 'finish'
  const play = game ? playState(step, session.moves)! : null
  const turn = step.kind === 'play' ? step.turns[Math.min(session.moves.length, step.turns.length - 1)] : null
  const state = replay(step, session.moves)!
  const position = play && s.replying ? play.beforeReply : state.position
  const done = isDone(session)
  const lastStep = index === lesson.steps.length - 1
  const lastLesson = lesson === LESSONS.at(-1)
  const chapter = CHAPTERS.find((c) => c.lessons.includes(lesson))!
  const chapterDone = lesson === chapter.lessons.at(-1) && chapter.lessons.every((l) => isLessonDone(l, progress))

  const markers = new Map<Square, Marker>()
  const markMoves = (pos: Position, from: Square) => {
    for (const to of play ? playTargets(play.chess, from) : destinations(pos, from)) markers.set(to, pos.has(to) ? 'capture' : 'dot')
  }
  if (play?.reply && !s.replying && !done) markers.set(play.reply.from, 'last').set(play.reply.to, 'last')
  for (const [square, p] of position) {
    if (p.type === 'k' && isAttacked(position, square, p.color === 'w' ? 'b' : 'w')) markers.set(square, 'check')
  }
  for (const m of step.marks ?? []) markers.set(m, 'mark')
  if (step.kind === 'show' && step.showMoves) markMoves(state.position, step.showMoves)
  if (selected) markMoves(state.position, selected)
  for (const t of state.remaining) markers.set(t, 'target')
  if (step.kind === 'tap') for (const f of session.found) markers.set(f, 'found')
  if (session.hint === 2 && !done) {
    if (step.kind === 'tap') {
      const missing = step.targets.find((t) => !session.found.includes(t))
      if (missing) markers.set(missing, 'hint')
    }
    if (step.kind === 'reach' || game) {
      const move = game ? playSolution(step, session.moves) : solve(state)?.[0]
      if (move) markers.set(move.from, 'hint').set(move.to, 'hint')
    }
  }

  return (
    <main className="app">
      <header className="status">
        <button type="button" className="crumb" onClick={() => openList(list)}>
          <span className="menu-icon" aria-hidden />
          <span>{lesson.title}</span>
          <span className="count">{index + 1}/{lesson.steps.length}</span>
        </button>
        <div className="pips" aria-hidden>
          {lesson.steps.map((x, i) => (
            <i key={x.id} className={i === index ? 'now' : progress[lesson.id]?.includes(x.id) ? 'done' : ''} />
          ))}
        </div>
      </header>

      <Board
        key={`${lesson.id}/${step.id}`}
        position={position} markers={markers} selected={selected}
        error={feedback?.square ? { square: feedback.square, key: feedback.key } : null}
        draggable={(step.kind === 'reach' || game) && !done && !s.replying}
        onSquare={s.tapSquare} onMove={s.tryMove}
      />

      <section className="panel">
        <div className="copy">
          <p>{turn?.text ?? step.text}</p>
          {step.kind === 'tap' && step.targets.length > 1 && !done && (
            <p className="tally">{session.found.length} / {step.targets.length}</p>
          )}
          {step.kind === 'finish' && session.moves.length > 0 && !done && (
            <p className="tally">{session.moves.length} hamle</p>
          )}
        </div>

        <div className="feedback" aria-live="polite">
          {step.kind !== 'show' && step.kind !== 'choice' && session.hint > 0 && !done && (
            <p className="hint">İpucu: {turn?.hint ?? step.hint}</p>
          )}
          {s.promoting && <p>Piyon neye dönüşsün?</p>}
          {feedback && <p className="wrong">{feedback.text}</p>}
          {step.kind !== 'show' && done && <p className="right">{step.done}</p>}
          {step.kind === 'finish' && done && (
            <p className="tally">{session.moves.length} hamle sürdü, en kısası {shortest(step)}.</p>
          )}
          {done && lastStep && chapterDone && (
            <p className="right">{chapter.done}</p>
          )}
          {s.storageFailed && <p className="wrong">Bu tarayıcı kayda izin vermiyor. İlerlemen kapanınca silinir.</p>}
        </div>

        <div className={`actions ${s.promoting ? 'four' : step.kind === 'choice' && !done && step.options.length === 3 ? 'three' : ''}`}>
          {s.promoting ? (
            <Promotion color="w" onPick={s.promote} />
          ) : step.kind === 'choice' && !done ? (
            step.options.map((o) => (
              <button key={o} type="button" className="btn" onClick={() => s.choose(o)}>{o}</button>
            ))
          ) : done || step.kind === 'show' ? (
            <>
              <button type="button" className="btn" onClick={s.back} disabled={index === 0}>Önceki</button>
              {lastStep && lastLesson ? (
                <button type="button" className="btn primary" onClick={() => { s.next(); openList(list) }}>Dersler</button>
              ) : (
                <button type="button" className="btn primary" onClick={s.next}>{lastStep ? 'Sonraki ders' : 'Devam'}</button>
              )}
            </>
          ) : (
            <>
              {(step.kind === 'reach' || step.kind === 'finish') && session.moves.length > 0 ? (
                <button type="button" className="btn" onClick={s.undo}>Geri al</button>
              ) : (
                <button type="button" className="btn" onClick={s.back} disabled={index === 0}>Önceki</button>
              )}
              <button type="button" className="btn" onClick={s.hintUp} disabled={session.hint === 2}>
                {session.hint === 0 ? 'İpucu' : 'Göster'}
              </button>
            </>
          )}
        </div>
      </section>

      <Tabs />

      <LessonList list={list} />
    </main>
  )
}
