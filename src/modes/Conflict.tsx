import { useEffect, useRef } from 'react'
import { restoreGame } from '../core/game.ts'
import type { Game } from '../core/game.ts'
import { settleConflict, useSync } from '../storage/sync.ts'
import { locate, restore, useLearn } from './learn/store.ts'
import type { Session } from './learn/store.ts'
import { usePlay } from './play/store.ts'

const lessonPlace = (session: Session) => {
  const { lesson, index } = locate(session)
  return `${lesson.title} ${index + 1}/${lesson.steps.length}`
}
const gamePlace = (game: Game | null) => (game ? `${Math.floor(game.moves.length / 2) + 1}. hamlede` : 'başlamamış')

/** İki cihazda da ilerlenmişse hangisinden sürüleceğini sorar. */
export function Conflict() {
  const conflict = useSync((s) => s.conflicts[0])
  const lesson = useLearn((s) => s.session)
  const game = usePlay((s) => s.game)
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (conflict) ref.current?.showModal()
    else ref.current?.close()
  }, [conflict])
  return (
    <dialog ref={ref} className="ask" aria-labelledby="conflict-title" onCancel={(e) => e.preventDefault()}>
      <h2 id="conflict-title">Nereden devam edelim?</h2>
      {conflict && (
        <p>
          {conflict.id === 'session:play'
            ? `Diğer cihazdaki maç ${gamePlace(restoreGame(conflict.data))}, buradaki ${gamePlace(game)}. Yalnızca biri kalır.`
            : `Diğer cihazda ${lessonPlace(restore(conflict.data))}, burada ${lessonPlace(lesson)} adımındasın. Biten adımların ikisinde de korunur.`}
        </p>
      )}
      <div className="row">
        <button type="button" className="btn" onClick={() => void settleConflict('mine')}>Buradan</button>
        <button type="button" className="btn primary" onClick={() => void settleConflict('theirs')}>Diğerinden</button>
      </div>
    </dialog>
  )
}
