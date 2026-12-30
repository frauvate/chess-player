import { useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { ALL_SQUARES, fileOf, isLight, rankOf } from '../core/position.ts'
import type { Color, Move, PieceType, Position, Square } from '../core/position.ts'
import { SPRITE_SIZE, spriteUrl } from './sprites.ts'

export const PIECE_NAMES: Record<PieceType, string> = {
  p: 'piyon', n: 'at', b: 'fil', r: 'kale', q: 'vezir', k: 'şah',
}

export type Marker = 'mark' | 'found' | 'dot' | 'capture' | 'target' | 'hint' | 'last' | 'check' | 'bad' | 'seen' | 'covered'

type Props = {
  position: Position
  markers: Map<Square, Marker>
  selected: Square | null
  error: { square: Square; key: number } | null
  draggable: boolean
  /** Altta duran taraf */
  orientation?: Color
  /** Kenardaki harf ve sayılar */
  coords?: boolean
  /** Küçük tahta bulmacalarında a1'den başlayan boyut */
  files?: number
  ranks?: number
  /** Karenin ortasına yazılan rakamlar */
  labels?: Map<Square, string>
  /** Sürüklenebilen taşların rengi */
  own?: Color
  onSquare: (s: Square) => void
  onMove: (m: Move) => void
}

type Drag = { from: Square; startX: number; startY: number; x: number; y: number; moved: boolean }

const MARKER_LABEL: Record<Marker, string> = {
  mark: 'işaretli', found: 'bulundu', dot: 'gidilebilir', capture: 'alınabilir',
  target: 'hedef', hint: 'ipucu', last: 'son hamle', check: 'şah çekildi', bad: 'oynadığın hamle',
  seen: 'uğrandı', covered: 'vezir görüyor',
}

/* 16×16 ızgarada çizilir; taşlarla aynı piksel boyutunu paylaşır. */
const CORNERS = 'M0 0h5v2h-3v3h-2zM11 0h5v5h-2v-3h-3zM0 11h2v3h3v2h-5zM14 11h2v5h-5v-2h3z'
const SHAPES: Partial<Record<Marker | 'select', string>> = {
  dot: 'M6 6h4v4h-4z',
  capture: 'M0 0h4v1h-1v1h-1v1h-1v1h-1zM12 0h4v4h-1v-1h-1v-1h-1v-1h-1zM0 12h1v1h1v1h1v1h1v1h-4zM15 12h1v4h-4v-1h1v-1h1v-1h1z',
  target: 'M7 3h2v2h2v2h2v2h-2v2h-2v2h-2v-2h-2v-2h-2v-2h2v-2h2z',
  hint: CORNERS,
  select: CORNERS,
}

function Overlay({ kind }: { kind: Marker | 'select' }) {
  const d = SHAPES[kind]
  if (!d) return null
  return (
    <svg className="overlay" viewBox="-1 -1 18 18" shapeRendering="crispEdges" aria-hidden>
      <path d={d} fill="none" stroke="var(--ink)" strokeWidth="2" />
      <path d={d} fill="var(--sulfur)" />
    </svg>
  )
}

export function Board({ position, markers, selected, error, draggable, orientation = 'w', coords = true, files = 8, ranks = 8, labels, own = 'w', onSquare, onMove }: Props) {
  const flipped = orientation === 'b'
  const column = (s: Square) => (flipped ? files - 1 - fileOf(s) : fileOf(s))
  const row = (s: Square) => (flipped ? rankOf(s) : ranks - 1 - rankOf(s))
  const place = (s: Square) => ({ transform: `translate(${column(s) * cell}px, ${row(s) * cell}px)` })
  const slot = useRef<HTMLDivElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ cell: 0, px: 0 })
  const [drag, setDrag] = useState<Drag | null>(null)
  const [dropped, setDropped] = useState<string | null>(null)
  const [focus, setFocus] = useState<Square>(files === 8 && ranks === 8 ? 'e4' : 'a1')

  // Kare ve sprite cihaz pikselinin tam katı olmalı, yoksa pikseller eşit görünmez.
  useLayoutEffect(() => {
    const el = slot.current!
    const measure = () => {
      const dpr = window.devicePixelRatio || 1
      const cell = Math.floor((el.clientWidth * dpr) / Math.max(files, ranks))
      setSize({ cell: cell / dpr, px: Math.max(1, Math.floor(cell / SPRITE_SIZE)) / dpr })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [files, ranks])

  const squareAt = (x: number, y: number): Square | null => {
    const r = grid.current!.getBoundingClientRect()
    const f = Math.floor(((x - r.left) / r.width) * files)
    const down = Math.floor(((y - r.top) / r.height) * ranks)
    if (f < 0 || f >= files || down < 0 || down >= ranks) return null
    return 'abcdefgh'[flipped ? files - 1 - f : f] + (flipped ? down + 1 : ranks - down)
  }

  const down = (e: PointerEvent) => {
    if (!e.isPrimary || e.button !== 0) return
    const from = squareAt(e.clientX, e.clientY)
    if (!from) return
    grid.current!.setPointerCapture(e.pointerId)
    setDropped(null)
    setDrag({ from, startX: e.clientX, startY: e.clientY, x: e.clientX, y: e.clientY, moved: false })
  }

  const move = (e: PointerEvent) => {
    if (!drag || !e.isPrimary) return
    const far = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 8
    const mine = draggable && position.get(drag.from)?.color === own
    setDrag({ ...drag, x: e.clientX, y: e.clientY, moved: drag.moved || (far && mine) })
  }

  const up = (e: PointerEvent) => {
    if (!drag || !e.isPrimary) return
    const to = squareAt(e.clientX, e.clientY)
    setDrag(null)
    if (!drag.moved) {
      if (to === drag.from) onSquare(to)
    } else if (to && to !== drag.from) {
      // Bırakılan taş zaten hedefte; ayrıca kaydırma animasyonu oynatma.
      setDropped(position.get(drag.from)?.id ?? null)
      onMove({ from: drag.from, to })
    }
  }

  const keys = (e: KeyboardEvent) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]
    if (!d) return
    e.preventDefault()
    const f = Math.min(files - 1, Math.max(0, fileOf(focus) + (flipped ? -d[0] : d[0])))
    const r = Math.min(ranks - 1, Math.max(0, rankOf(focus) + (flipped ? -d[1] : d[1])))
    const next = 'abcdefgh'[f] + (r + 1)
    setFocus(next)
    grid.current!.querySelector<HTMLElement>(`[data-square="${next}"]`)?.focus()
  }

  const { cell, px } = size
  const inset = (cell - SPRITE_SIZE * px) / 2

  return (
    <div className="board-slot" ref={slot}>
      <div
        className="board" ref={grid} role="group" aria-label="Satranç tahtası"
        style={{ width: cell * files, height: cell * ranks, '--files': files, '--ranks': ranks, '--px': `${px}px`, '--cell': `${cell}px` } as object}
        onPointerDown={down} onPointerMove={move} onPointerUp={up}
        onPointerCancel={() => setDrag(null)} onKeyDown={keys}
      >
        {(flipped ? ALL_SQUARES.toReversed() : ALL_SQUARES).filter((s) => fileOf(s) < files && rankOf(s) < ranks).map((s) => {
          const piece = position.get(s)
          const marker = markers.get(s)
          const label = [
            s,
            piece && `${piece.color === 'w' ? 'beyaz' : 'siyah'} ${PIECE_NAMES[piece.type]}`,
            marker && MARKER_LABEL[marker],
            labels?.has(s) && `${labels.get(s)} çıkış`,
            s === selected && 'seçili',
          ].filter(Boolean).join(', ')
          return (
            <button
              key={s} type="button" data-square={s} aria-label={label}
              tabIndex={s === focus ? 0 : -1}
              className={`square ${isLight(s) ? 'light' : 'dark'} ${marker ?? ''}`}
              onFocus={() => setFocus(s)}
              // Parmak ve fare pointer olaylarıyla işlenir; buraya yalnızca klavye ve ekran okuyucu düşer.
              onClick={(e) => e.detail === 0 && onSquare(s)}
            >
              {error?.square === s && <span key={error.key} className="error" />}
              {labels?.has(s) && <span className="label" aria-hidden>{labels.get(s)}</span>}
              {coords && row(s) === ranks - 1 && <span className="coord file" aria-hidden>{s[0]}</span>}
              {coords && column(s) === 0 && <span className="coord rank" aria-hidden>{s[1]}</span>}
            </button>
          )
        })}

        {/* Ölçüm bitmeden çizilirse taşlar köşeden kayarak gelir. */}
        {cell > 0 && [...position].sort(([, a], [, b]) => a.id.localeCompare(b.id)).map(([s, p]) => {
          const dragging = drag?.moved && drag.from === s
          let x = column(s) * cell + inset
          let y = row(s) * cell + inset
          if (dragging) {
            x += drag.x - drag.startX
            y += drag.y - drag.startY
          }
          return (
            <img
              key={p.id} src={spriteUrl(p.type, p.color)} alt="" draggable={false}
              className={`piece ${dragging ? 'dragging' : ''} ${dropped === p.id ? 'dropped' : ''}`}
              style={{ width: SPRITE_SIZE * px, height: SPRITE_SIZE * px, transform: `translate(${x}px, ${y}px)` }}
            />
          )
        })}

        {[...markers].map(([s, kind]) => (
          <div key={s} className="marker" style={place(s)}><Overlay kind={kind} /></div>
        ))}
        {selected && <div className="marker" style={place(selected)}><Overlay kind="select" /></div>}
      </div>
    </div>
  )
}
