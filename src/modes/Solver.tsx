import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useApp } from '../app.ts'
import { Board, PIECE_NAMES } from '../board/Board.tsx'
import type { Marker } from '../board/Board.tsx'
import { toUci } from '../core/game.ts'
import { isPromotion, playTargets } from '../core/play.ts'
import type { Move, Square } from '../core/position.ts'
import { fromUci, isSolution, isSolved, puzzleState } from '../core/puzzle.ts'
import type { Puzzle } from '../core/puzzle.ts'
import { isGoodTry } from '../engine/review.ts'
import { Promotion } from './Promotion.tsx'

const THEMES: Record<string, string> = {
  hangingPiece: 'asılı taş', fork: 'çatal', pin: 'açmaz', skewer: 'şiş', discoveredAttack: 'açarak saldırı',
  capturingDefender: 'savunucuyu almak', deflection: 'savunucuyu uzaklaştırmak', attraction: 'taşı kötü kareye çekmek',
  trappedPiece: 'taşı kapana kıstırmak', backRankMate: 'son yatay matı', smotheredMate: 'boğmaca mat',
}

export type Attempt = { moves: string[]; clean: boolean }

type Props = {
  puzzle: Puzzle
  start?: Attempt
  /** Her kabul edilen hamleden ve ilk hatadan sonra */
  onProgress?: (a: Attempt) => void
  onSolved: (clean: boolean) => void
  /** Verilirse yanlış hamle bulmacayı bitirir (hızlı tur) */
  onFail?: () => void
  onNext: () => void
  nextLabel?: string
  onSkip?: () => void
  info?: ReactNode
}

const REPLY_DELAY = 500

/** Bir konumda doğru hamleyi buldurur. Her bulmaca için `key` ile yeniden kurulur. */
export function Solver({ puzzle, start, onProgress, onSolved, onFail, onNext, nextLabel = 'Sonraki', onSkip, info }: Props) {
  const aids = useApp((a) => a.aids.solve)
  const [moves, setMoves] = useState(start?.moves ?? [])
  const [clean, setClean] = useState(start?.clean ?? true)
  const [solved, setSolved] = useState(() => isSolved(puzzle, start?.moves ?? []))
  const [replying, setReplying] = useState(false)
  const [checking, setChecking] = useState(false)
  const [selected, setSelected] = useState<Square | null>(null)
  const [promoting, setPromoting] = useState<Move | null>(null)
  const [hint, setHint] = useState<0 | 1 | 2>(0)
  const [feedback, setFeedback] = useState<{ text: string; square?: Square; key: number } | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
      clearTimeout(timer.current)
    }
  }, [])

  // Rakibin cevabı bir an sonra görünür; hamlelerin ikisi birden oynarsa takip edilmez.
  const { chess, position, last } = puzzleState(puzzle, replying ? moves.slice(0, -1) : moves)!
  const active = !solved && !replying && !checking
  const say = (text: string, square?: Square) => setFeedback((f) => ({ text, square, key: (f?.key ?? 0) + 1 }))

  const accept = (uci: string, alternative: boolean) => {
    const mine = [...moves, uci]
    const done = alternative || isSolved(puzzle, mine)
    const next = done ? mine : [...mine, puzzle.moves[mine.length]]
    setMoves(next)
    setHint(0)
    setFeedback(null)
    onProgress?.({ moves: next, clean })
    if (done) {
      setSolved(true)
      onSolved(clean)
      return
    }
    setReplying(true)
    timer.current = setTimeout(() => setReplying(false), REPLY_DELAY)
  }

  const reject = (to: Square) => {
    if (onFail) return onFail()
    setClean(false)
    onProgress?.({ moves, clean: false })
    say(puzzle.mate ? 'Bu, matı getirmiyor. Bir daha bak.' : 'Daha iyisi var. Bir daha bak.', to)
  }

  const tryMove = async (move: Move) => {
    if (!active) return
    setSelected(null)
    setPromoting(null)
    if (!playTargets(chess, move.from).includes(move.to)) {
      return say(
        chess.isCheck() ? 'Şahın saldırı altında kalır. Önce onu kurtar.' : `Bu taş ${move.to} karesine gidemez.`,
        move.to,
      )
    }
    if (!move.promotion && isPromotion(chess, move)) {
      setSelected(move.from)
      return setPromoting(move)
    }
    const uci = toUci(move)
    if (isSolution(puzzle, moves, uci)) return accept(uci, false)
    if (!puzzle.mistake || uci === toUci(puzzle.mistake.played)) return reject(move.to)
    setChecking(true)
    const good = await isGoodTry(puzzle, uci).catch(() => false)
    if (!alive.current) return
    setChecking(false)
    if (good) accept(uci, true)
    else reject(move.to)
  }

  const tapSquare = (square: Square) => {
    if (!active) return
    if (promoting) {
      setPromoting(null)
      setSelected(null)
    } else if (position.get(square)?.color === puzzle.own) {
      setSelected(selected === square ? null : square)
      setFeedback(null)
    } else if (selected) void tryMove({ from: selected, to: square })
  }

  const markers = new Map<Square, Marker>()
  if (last) markers.set(last.from, 'last').set(last.to, 'last')
  if (puzzle.mistake && moves.length === 0) markers.set(puzzle.mistake.played.from, 'bad').set(puzzle.mistake.played.to, 'bad')
  if (chess.isCheck()) {
    for (const [square, p] of position) if (p.type === 'k' && p.color === chess.turn()) markers.set(square, 'check')
  }
  if (selected && aids) for (const to of playTargets(chess, selected)) markers.set(to, position.has(to) ? 'capture' : 'dot')
  const answer = fromUci(puzzle.moves[moves.length] ?? puzzle.moves[0])
  if (hint && active) {
    markers.set(answer.from, 'hint')
    if (hint === 2) markers.set(answer.to, 'hint')
  }

  const left = Math.ceil((puzzle.moves.length - moves.length) / 2)
  const side = puzzle.own === 'w' ? 'Beyazsın' : 'Siyahsın'
  const task = puzzle.mistake
    ? `${puzzle.mistake.note} Daha iyisini bul.`
    : puzzle.mate
      ? `${side}. ${left > 1 ? `${left} hamlede` : 'Tek hamlede'} mat et.`
      : moves.length > 0 && !solved ? 'Doğru. Şimdi devamını bul.' : `${side}. En iyi hamleyi bul.`
  const theme = THEMES[puzzle.theme]

  return (
    <>
      <Board
        orientation={puzzle.own} own={puzzle.own}
        position={position} markers={markers} selected={selected}
        error={feedback?.square ? { square: feedback.square, key: feedback.key } : null}
        draggable={active} onSquare={tapSquare} onMove={(m) => void tryMove(m)}
      />
      <section className="panel">
        <div className="copy">
          {info}
          <p>{task}</p>
        </div>
        <div className="feedback" aria-live="polite">
          {hint > 0 && active && (
            <p className="hint">
              İpucu: {hint === 1
                ? `${answer.from} karesindeki ${PIECE_NAMES[position.get(answer.from)!.type]}.`
                : `${answer.from} karesinden ${answer.to} karesine.`}
            </p>
          )}
          {promoting && <p>Piyon neye dönüşsün?</p>}
          {checking && <p className="hint">Hamlene bakılıyor.</p>}
          {feedback && <p className="wrong">{feedback.text}</p>}
          {solved && <p className="right">{clean ? 'Doğru.' : 'Buldun.'}{theme && ` Yöntem: ${theme}.`}</p>}
        </div>
        <div className={`actions ${promoting ? 'four' : ''}`}>
          {promoting ? (
            <Promotion color={puzzle.own} onPick={(promotion) => void tryMove({ ...promoting, promotion })} />
          ) : solved ? (
            <button type="button" className="btn primary" onClick={onNext}>{nextLabel}</button>
          ) : (
            <>
              {onSkip && <button type="button" className="btn" onClick={onSkip}>Atla</button>}
              {!onFail && (
                <button
                  type="button" className="btn" disabled={hint === 2 || !active}
                  onClick={() => {
                    setHint(hint === 0 ? 1 : 2)
                    setClean(false)
                    onProgress?.({ moves, clean: false })
                  }}
                >
                  {hint === 0 ? 'İpucu' : 'Göster'}
                </button>
              )}
            </>
          )}
        </div>
      </section>
    </>
  )
}
