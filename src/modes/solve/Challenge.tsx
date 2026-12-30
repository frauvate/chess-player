import { useEffect, useMemo, useState } from 'react'
import { useApp } from '../../app.ts'
import { Board, PIECE_NAMES } from '../../board/Board.tsx'
import type { Marker } from '../../board/Board.tsx'
import { areaOf, knightMoves, levelState, seesQueen, solveLevel } from '../../core/challenge.ts'
import { challengeOf } from '../../content/challenges.ts'
import type { ChallengeId } from '../../content/challenges.ts'
import type { Move, Square } from '../../core/position.ts'
import { useSolve } from './store.ts'

const TOTAL_QUEENS = 92

export function Challenge({ id }: { id: ChallengeId }) {
  const { challenges, challengeDone, playLevel, openLevel } = useSolve()
  const aids = useApp((a) => a.aids.solve)
  const { levels } = challengeOf(id)!
  const { level: levelId, moves } = challenges[id]
  const index = levels.findIndex((l) => l.id === levelId)
  const level = levels[index]
  const state = useMemo(() => levelState(level, moves)!, [level, moves])
  const area = useMemo(() => new Set(areaOf(level)), [level])
  const [files, ranks] = level.kind === 'queens' ? [level.size, level.size] : level.kind === 'tour' ? [level.files, level.ranks] : [8, 8]
  const [picked, setPicked] = useState<Square | null>(null)
  const [hint, setHint] = useState<0 | 1 | 2>(0)
  const [feedback, setFeedback] = useState<{ text: string; square: Square; key: number } | null>(null)
  useEffect(() => {
    setPicked(null)
    setHint(0)
    setFeedback(null)
  }, [level, moves])
  // Çözücü yalnızca istenince çalışır.
  const answer = useMemo(() => (hint === 2 ? solveLevel(level, moves) : undefined), [hint, level, moves])

  const capturing = level.kind === 'pawn' || level.kind === 'solo'
  // Tek oynayan taş varsa seçmek gerekmez.
  const only = level.kind === 'solo' || level.kind === 'queens'
    ? null
    : [...state.position].find(([, p]) => p.color === 'w')![0]
  const selected = state.over ? null : only ?? picked

  const play = (next: string[]) => playLevel(id, next)
  const refuse = (text: string, square: Square) => setFeedback((f) => ({ text, square, key: (f?.key ?? 0) + 1 }))

  const tryMove = ({ from, to }: Move) => {
    if (state.over || !area.has(to)) return
    const move = capturing ? from + to : to
    if (state.next.includes(move)) return play([...moves, move])
    if (level.kind === 'tour') return refuse(moves.includes(to) || to === level.start ? 'O kareye uğradın.' : `At ${to} karesine gidemez.`, to)
    const target = state.position.get(to)
    refuse(
      !target ? 'Her hamle bir taş almalı.'
        : target.type === 'k' ? 'Şah alınamaz.'
          : `Bu ${PIECE_NAMES[state.position.get(from)!.type]} ${to} karesindekini alamaz.`,
      to,
    )
  }

  const tapSquare = (square: Square) => {
    if (state.over || !area.has(square)) return
    if (level.kind === 'queens') {
      if (level.given.includes(square)) return refuse('Bu vezir sabit.', square)
      if (moves.includes(square)) return play(moves.filter((s) => s !== square))
      const by = [...state.position.keys()].find((q) => seesQueen(q, square))
      return by ? refuse(`${by} karesindeki vezir burayı görüyor.`, square) : play([...moves, square])
    }
    if (square === selected) return setPicked(null)
    if (selected && (level.kind !== 'solo' || state.next.includes(selected + square))) return tryMove({ from: selected, to: square })
    const piece = state.position.get(square)
    if (piece?.color === 'w') {
      setPicked(square)
      setFeedback(null)
    } else if (selected) tryMove({ from: selected, to: square })
    else if (piece) refuse('Bu taşın alma hakkı bitti, ama alınabilir.', square)
  }

  const markers = new Map<Square, Marker>()
  const labels = new Map<Square, string>()
  if (level.kind === 'tour') {
    for (const s of [level.start, ...moves]) markers.set(s, 'seen')
    if (!state.over && aids) {
      const visited = new Set([level.start, ...moves])
      for (const s of state.next) {
        if (level.guide) labels.set(s, String(knightMoves(s, [...area]).filter((t) => !visited.has(t)).length))
        else markers.set(s, 'dot')
      }
    }
  } else if (level.kind === 'queens') {
    if (level.guide && aids) for (const s of area) if (!state.next.includes(s) && !state.position.has(s)) markers.set(s, 'covered')
  } else if (selected && aids) {
    for (const m of state.next) if (m.startsWith(selected)) markers.set(m.slice(2), 'capture')
  }
  if (Array.isArray(answer) && answer.length) {
    if (capturing) markers.set(answer[0].slice(0, 2), 'hint').set(answer[0].slice(2), 'hint')
    else markers.set(answer[0], 'hint')
  }

  const stuck = !state.over && state.next.length === 0
  const isDone = (l: string) => challengeDone.has(`${id}/${l}`)
  const last = index === levels.length - 1
  const found = [...challengeDone].filter((x) => x.startsWith('92/')).length
  const isNewest = level.id === 'vezir-8b' && state.over
  const undo = () => play(moves.slice(0, -1))
  const tally = level.kind === 'queens' ? `${state.left} vezir kaldı`
    : level.kind === 'tour' ? `${area.size - state.left}/${area.size} kare` : `${state.left} taş kaldı`

  return (
    <>
      <Board
        key={level.id} files={files} ranks={ranks} labels={labels}
        position={state.position} markers={markers} selected={selected}
        error={feedback} draggable={level.kind !== 'queens' && !state.over}
        onSquare={tapSquare} onMove={tryMove}
      />
      <section className="panel">
        <div className="copy">
          <p className="stats"><span>Seviye {index + 1}/{levels.length}{isDone(level.id) && !state.over ? ', bitti' : ''}</span><span>{tally}</span></p>
          {!state.over && hint === 0 && <p>{level.text}</p>}
          {!state.over && hint === 0 && !aids && 'guide' in level && level.guide && <p className="tally">Yardım işaretleri kapalı.</p>}
        </div>
        <div className="feedback" aria-live="polite">
          {hint > 0 && !state.over && (
            <p className="hint">
              {hint === 1 ? `İpucu: ${level.hint}`
                : answer === null ? 'Buradan çözüme gidilmiyor. Son hamleni geri al.'
                  : answer === 'unknown' ? 'Buradan bir yol bulamadım. Birkaç hamle geri al.'
                    : capturing ? `Sıradaki: ${answer![0].slice(0, 2)} karesindeki, ${answer![0].slice(2)} karesindekini alsın.`
                      : `Sıradaki kare: ${answer![0]}.`}
            </p>
          )}
          {feedback && <p className="wrong">{feedback.text}</p>}
          {stuck && !feedback && hint !== 2 && (
            <p className="wrong">
              {level.kind === 'queens' ? 'Boş yer kalmadı. Bir veziri kaldır.'
                : level.kind === 'tour' ? 'At sıkıştı. Geri al ve başka bir yol dene.'
                  : 'Alınacak taş kalmadı. Geri al ve başka bir sıra dene.'}
            </p>
          )}
          {state.over && <p className="right">{level.done}</p>}
          {isNewest && <p className="tally">92 çözümden {found} tanesini buldun.</p>}
        </div>
        <div className={`actions ${state.over ? '' : 'three'}`}>
          {state.over ? (
            <>
              <button type="button" className="btn" onClick={() => play([])}>Yeniden</button>
              {last ? (
                <button
                  type="button" className="btn primary" disabled={!isNewest || found >= TOTAL_QUEENS}
                  onClick={() => play([])}
                >
                  {isNewest ? 'Başka çözüm' : 'Tamamlandı'}
                </button>
              ) : (
                <button type="button" className="btn primary" onClick={() => openLevel(id, levels[index + 1].id)}>Sonraki</button>
              )}
            </>
          ) : (
            <>
              {moves.length ? (
                <>
                  <button type="button" className="btn" onClick={undo}>Geri al</button>
                  <button type="button" className="btn" onClick={() => play([])}>Baştan</button>
                </>
              ) : (
                <>
                  <button type="button" className="btn" disabled={index === 0} onClick={() => openLevel(id, levels[index - 1].id)}>Önceki</button>
                  <button type="button" className="btn" disabled={last} onClick={() => openLevel(id, levels[index + 1].id)}>Atla</button>
                </>
              )}
              <button type="button" className="btn" disabled={hint === 2} onClick={() => { setFeedback(null); setHint(hint === 0 ? 1 : 2) }}>
                {hint === 0 ? 'İpucu' : 'Göster'}
              </button>
            </>
          )}
        </div>
      </section>
    </>
  )
}
