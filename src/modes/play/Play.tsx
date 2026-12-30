import { useEffect, useMemo, useRef, useState } from 'react'
import { useApp } from '../../app.ts'
import { Board, PIECE_NAMES } from '../../board/Board.tsx'
import type { Marker } from '../../board/Board.tsx'
import { spriteUrl } from '../../board/sprites.ts'
import { LEVELS } from '../../core/bot.ts'
import { gameState, outcome, turkishSan } from '../../core/game.ts'
import { playTargets } from '../../core/play.ts'
import type { Color, Square } from '../../core/position.ts'
import { AidSwitch } from '../AidSwitch.tsx'
import { Promotion } from '../Promotion.tsx'
import { useSolve } from '../solve/store.ts'
import { Solver } from '../Solver.tsx'
import { Tabs } from '../Tabs.tsx'
import { usePlay } from './store.ts'

export function Play() {
  const s = usePlay()
  const { game, selected, moments } = s
  const canHint = !!game && LEVELS[game.level].hints
  const hint = canHint ? s.hint : null
  const aids = useApp((a) => a.aids.play) && !!game && LEVELS[game.level].aids
  const [reviewing, setReviewing] = useState<number | null>(null)
  const setup = useRef<HTMLDialogElement>(null)
  const list = useRef<HTMLParagraphElement>(null)
  const state = useMemo(() => gameState(game?.moves ?? [])!, [game])
  const { chess, position, last, san } = state
  const end = game && outcome(game, chess)
  const color = game?.color ?? 'w'
  const myTurn = !!game && !end && chess.turn() === color
  const moved = game?.moves.some((_, i) => i % 2 === (color === 'w' ? 0 : 1)) ?? false

  useEffect(() => void usePlay.getState().wake(), [])
  // Hamle listesi hep son hamleyi göstersin.
  useEffect(() => list.current?.scrollTo(list.current.scrollWidth, 0), [san.length, reviewing])
  useEffect(() => setReviewing(null), [game])

  const markers = new Map<Square, Marker>()
  if (last) markers.set(last.from, 'last').set(last.to, 'last')
  if (chess.isCheck()) {
    for (const [square, p] of position) if (p.type === 'k' && p.color === chess.turn()) markers.set(square, 'check')
  }
  if (selected && aids) for (const to of playTargets(chess, selected)) markers.set(to, position.has(to) ? 'capture' : 'dot')
  if (hint) {
    markers.set(hint.move.from, 'hint')
    if (hint.level === 2) markers.set(hint.move.to, 'hint')
  }

  const status = !game
    ? 'Stockfish’e karşı oyna. Gücünü ve rengini sen seçersin, yarım kalan maç seni bekler.'
    : end
      ? end.text
      : !myTurn
        ? 'Rakip düşünüyor.'
        : chess.isCheck()
          ? 'Şahına saldırı var. Sıra sende.'
          : 'Sıra sende.'

  return (
    <main className="app">
      <header className="status">
          <button type="button" className="crumb" onClick={() => setup.current?.showModal()}>
            <span className="menu-icon" aria-hidden />
            <span>Maç</span>
            {game && <span className="count">{LEVELS[game.level].name}</span>}
          </button>
        <div className="pips" aria-hidden><i /></div>
      </header>

      {reviewing !== null && moments?.[reviewing] ? (
        <Solver
          key={moments[reviewing].id} puzzle={moments[reviewing]}
          info={<p className="tally">Kırılma anı {reviewing + 1}/{moments.length}</p>}
          onSolved={(clean) => useSolve.getState().review(moments[reviewing].id, clean)}
          onNext={() => setReviewing(reviewing + 1 < moments.length ? reviewing + 1 : null)}
          nextLabel={reviewing + 1 < moments.length ? 'Sonraki' : 'Maça dön'}
          onSkip={() => setReviewing(reviewing + 1 < moments.length ? reviewing + 1 : null)}
        />
      ) : (<>
      <Board
        key={game?.id} orientation={color} own={color}
        position={position} markers={markers} selected={selected}
        error={s.feedback?.square ? { square: s.feedback.square, key: s.feedback.key } : null}
        draggable={myTurn} onSquare={s.tapSquare} onMove={s.tryMove}
      />

      <section className="panel">
        {san.length > 0 && (
          <p className="moves" ref={list} tabIndex={0} aria-label="Hamleler">
            {san.map((m, i) => (
              <span key={i}>{i % 2 === 0 && <i>{i / 2 + 1}.</i>}{turkishSan(m)}</span>
            ))}
          </p>
        )}
        <div className="copy" aria-live="polite">
          <p className={end ? 'right' : ''}>{status}</p>
          {s.promoting && <p>Piyon neye dönüşsün?</p>}
          {s.analysing !== null && <p className="hint">Maç inceleniyor: %{s.analysing}</p>}
          {end && moments && (
            <p>
              {moments.length
                ? `${moments.length} kırılma anı buldum. Bunlar Öğren modundaki Tekrar bölümüne eklendi.`
                : 'Oyunu değiştiren bir hatanı bulamadım.'}
            </p>
          )}
          {s.busy === 'hint' && <p className="hint">İpucu aranıyor.</p>}
          {hint && !s.promoting && (
            <p className="hint">
              İpucu: {hint.level === 1
                ? `${hint.move.from} karesindeki ${PIECE_NAMES[position.get(hint.move.from)!.type]} iyi bir hamle yapabilir.`
                : `${hint.move.from}, ${hint.move.to} karesine.`}
            </p>
          )}
          {s.feedback && <p className="wrong">{s.feedback.text}</p>}
          {s.engineFailed && (
            <p className="wrong">Motor yüklenemedi. İlk maç için internet gerekir.</p>
          )}
        </div>
        <div className={`actions ${s.promoting ? 'four' : end ? 'three' : ''}`}>
          {s.promoting ? (
            <Promotion color={color} onPick={s.promote} />
          ) : (
            <>
              {game && <button type="button" className="btn" onClick={s.undo} disabled={!moved}>Geri al</button>}
              {s.engineFailed && !myTurn && !end ? (
                <button type="button" className="btn primary" onClick={() => void s.wake()}>Yeniden dene</button>
              ) : game && !end ? canHint && (
                <button type="button" className="btn" onClick={() => void s.hintUp()} disabled={!myTurn || !!s.busy || hint?.level === 2}>
                  {hint ? 'Göster' : 'İpucu'}
                </button>
              ) : (
                <button type="button" className={`btn ${game ? '' : 'primary'}`} onClick={() => setup.current?.showModal()}>Yeni maç</button>
              )}
              {end && (moments ? (
                <button type="button" className="btn primary" disabled={!moments.length} onClick={() => setReviewing(0)}>İncele</button>
              ) : (
                <button type="button" className="btn primary" disabled={s.analysing !== null || !moved} onClick={() => void s.analyseGame()}>Analiz et</button>
              ))}
            </>
          )}
        </div>
      </section>

      </>)}
      <Tabs />

      <dialog ref={setup} className="lessons" aria-labelledby="setup-title">
        <header>
          <h1 id="setup-title">Yeni maç</h1>
          <button type="button" className="btn" onClick={() => setup.current?.close()}>Kapat</button>
        </header>
        <Setup running={!!game && !end} close={() => setup.current?.close()} />
      </dialog>
    </main>
  )
}

type Pick = Color | 'random'

function Setup({ running, close }: { running: boolean; close: () => void }) {
  const { game, start, resign } = usePlay()
  const { aids, setAids } = useApp()
  const [color, setColor] = useState<Pick>('w')
  const [level, setLevel] = useState(game?.level ?? 0)
  const colors: [Pick, string][] = [['w', 'Beyaz'], ['b', 'Siyah'], ['random', 'Rastgele']]
  return (
    <form
      className="setup"
      onSubmit={(e) => {
        e.preventDefault()
        start(color === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : color, level)
        close()
      }}
    >
      <fieldset>
        <legend>Rengin</legend>
        <div className="colors">
        {colors.map(([value, label]) => (
          <label key={value}>
            <input type="radio" name="color" checked={color === value} onChange={() => setColor(value)} />
            <span className="pair" aria-hidden>
              {value !== 'b' && <img src={spriteUrl('k', 'w')} alt="" />}
              {value !== 'w' && <img src={spriteUrl('k', 'b')} alt="" />}
            </span>
            {label}
          </label>
        ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Rakibin gücü</legend>
        {LEVELS.map((l, i) => (
          <label key={l.name}>
            <input type="radio" name="level" checked={level === i} onChange={() => setLevel(i)} />
            <span className="name">{l.name}<small>{l.note}</small></span>
          </label>
        ))}
      </fieldset>
      <AidSwitch
        on={aids.play} locked={!LEVELS[level].aids} onChange={(play) => setAids({ play })}
        note={LEVELS[level].aids ? 'Taşın gidebileceği kareleri gösterir' : 'Orta ve üstünde hep kapalı'}
      />
      {running && <p>Süren bir maçın var. Yenisi onun yerine geçer.</p>}
      <div className="row">
        {running && (
          <button type="button" className="btn" onClick={() => { resign(); close() }}>Maçı bırak</button>
        )}
        <button type="submit" className="btn primary">Başla</button>
      </div>
    </form>
  )
}
