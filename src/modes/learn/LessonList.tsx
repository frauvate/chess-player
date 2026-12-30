import { useMemo } from 'react'
import type { RefObject } from 'react'
import { useApp } from '../../app.ts'
import { spriteUrl } from '../../board/sprites.ts'
import { CHAPTERS } from '../../content/index.ts'
import { TOPICS } from '../../content/topics.ts'
import { summarise } from '../../core/topics.ts'
import type { TopicState } from '../../core/topics.ts'
import { useSolve } from '../solve/store.ts'
import { SyncPanel } from './SyncPanel.tsx'
import { isLessonDone, useLearn } from './store.ts'

const DAY = 86_400_000

export function nextReview(at: number): string {
  const days = Math.max(1, Math.ceil((at - Date.now()) / DAY))
  return days === 1 ? 'yarın' : `${days} gün sonra`
}

const topicCount = (t: TopicState) =>
  t.due.length ? `${t.due.length} hazır` : t.next ? nextReview(t.next) : 'Düzeldi'

export function openList(list: RefObject<HTMLDialogElement | null>) {
  list.current?.showModal()
  list.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'center' })
}

export function LessonList({ list }: { list: RefObject<HTMLDialogElement | null> }) {
  const { session, progress, openLesson } = useLearn()
  const { mistakes, reviews } = useSolve()
  const { review, setReview } = useApp()
  const topics = useMemo(() => summarise(mistakes, reviews), [mistakes, reviews])
  const close = () => list.current?.close()

  return (
    <dialog ref={list} className="lessons" aria-labelledby="lessons-title">
      <header>
        <h1 id="lessons-title">Dersler</h1>
        <button type="button" className="btn" onClick={close}>Kapat</button>
      </header>
      {CHAPTERS.map((c, i) => (
        <section key={c.title} aria-labelledby={`chapter-${i}`}>
          <h2 id={`chapter-${i}`} className="chapter">{i}. {c.title}</h2>
          <ol>
            {c.lessons.map((l) => (
              <li key={l.id}>
                <button
                  type="button" aria-current={(!review && l.id === session.lessonId) || undefined}
                  onClick={() => { setReview(null); openLesson(l.id); close() }}
                >
                  <img src={spriteUrl(l.icon, 'w')} alt="" />
                  <span className="name">{l.title}<small>{l.summary}</small></span>
                  <span className="count">
                    {isLessonDone(l, progress) ? 'Bitti' : `${progress[l.id]?.length ?? 0}/${l.steps.length}`}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </section>
      ))}
      <section aria-labelledby="chapter-review">
        <h2 id="chapter-review" className="chapter">{CHAPTERS.length}. Tekrar</h2>
        <p className="note">
          {topics.length
            ? 'Maçlarında en sık yaptığın hatalar. Düzelttikçe ve yeni maç oynadıkça değişir.'
            : 'Burası maçlarındaki hatalarla dolar. Oyna modunda bir maç bitir, gerisi kendiliğinden gelir.'}
        </p>
        <ol>
          {topics.map((t) => {
            const topic = TOPICS.find((x) => x.kind === t.kind)!
            return (
              <li key={t.kind}>
                <button
                  type="button" aria-current={review === t.kind || undefined}
                  onClick={() => { setReview(t.kind); close() }}
                >
                  <img src={spriteUrl(topic.icon, 'w')} alt="" />
                  <span className="name">
                    {topic.title}
                    <small>{t.total} kez{t.open < t.total ? `, ${t.total - t.open} düzeldi` : ''}</small>
                  </span>
                  <span className="count">{topicCount(t)}</span>
                </button>
              </li>
            )
          })}
        </ol>
      </section>
      <SyncPanel />
    </dialog>
  )
}
