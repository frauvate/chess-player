import { Chess } from 'chess.js'
import type { Move as ChessMove } from 'chess.js'

/**
 * Şah ve tek taşa karşı yalnız şah: bütün konumların kesin sonucu.
 * Sondan geriye doğru hesaplanır: önce bitmiş konumlar, sonra onlara götürenler.
 * Değerler yarım hamle sayısıdır, -1 beyazın kazanamadığı konumdur.
 * Vezir ve kalede hedef mat, piyonda güvenle terfidir.
 */
type Kind = 'q' | 'r' | 'p'
type Table = { white: Int8Array; black: Int8Array }

const index = (wk: number, piece: number, bk: number) => (wk << 12) | (piece << 6) | bk
const near = (a: number, b: number) =>
  Math.abs((a & 7) - (b & 7)) <= 1 && Math.abs((a >> 3) - (b >> 3)) <= 1

const STRAIGHT = [[1, 0], [-1, 0], [0, 1], [0, -1]]
const DIAGONAL = [[1, 1], [1, -1], [-1, 1], [-1, -1]]
const DIRS = { q: [...STRAIGHT, ...DIAGONAL], r: STRAIGHT, p: [] }

const NEIGHBOURS = Array.from({ length: 64 }, (_, s) =>
  Array.from({ length: 64 }, (_, t) => t).filter((t) => t !== s && near(s, t)))

/** Taşın çizgileri üzerindeki kareler, yakından uzağa. */
const raysOf = (kind: Kind) => Array.from({ length: 64 }, (_, s) =>
  DIRS[kind].map(([df, dr]) => {
    const ray: number[] = []
    for (let f = (s & 7) + df, r = (s >> 3) + dr; f >= 0 && f < 8 && r >= 0 && r < 8; f += df, r += dr) ray.push(r * 8 + f)
    return ray
  }))

function build(kind: Kind): Table {
  const white = new Int8Array(64 ** 3).fill(-1)
  const black = new Int8Array(64 ** 3).fill(-1)
  /** Siyahın henüz kaybettiği gösterilmemiş hamleleri */
  const open = new Uint8Array(64 ** 3)
  const rays = raysOf(kind)
  /** Taşın saldırdığı kareler; çizgiyi yalnızca beyaz şah keser. */
  const seen = Array.from({ length: 64 * 64 }, (_, i) => {
    const hit = new Uint8Array(64)
    const wk = i >> 6, piece = i & 63
    if (kind === 'p') {
      if ((piece & 7) > 0 && piece < 56) hit[piece + 7] = 1
      if ((piece & 7) < 7 && piece < 56) hit[piece + 9] = 1
    }
    for (const ray of rays[piece]) {
      for (const to of ray) {
        hit[to] = 1
        if (to === wk) break
      }
    }
    return hit
  })
  const placed = (wk: number, piece: number, bk: number) =>
    wk !== piece && piece !== bk && !near(wk, bk) && (kind !== 'p' || (piece >= 8 && piece < 56))

  let lost: number[] = []
  let won: number[] = []
  for (let wk = 0; wk < 64; wk++) for (let piece = 0; piece < 64; piece++) {
    const hit = seen[(wk << 6) | piece]
    for (let bk = 0; bk < 64; bk++) {
      if (!placed(wk, piece, bk)) continue
      const i = index(wk, piece, bk)
      let n = 0
      for (const to of NEIGHBOURS[bk]) {
        if (near(to, wk) || (to !== piece && hit[to])) continue
        // Taşı alabiliyorsa beyaz kazanamaz.
        n = to === piece ? 100 : n + 1
      }
      if (n === 0 && hit[bk]) {
        black[i] = 0
        lost.push(i)
      }
      open[i] = n
      const goal = piece + 8
      if (kind === 'p' && goal >= 56 && !hit[bk] && goal !== wk && goal !== bk && (!near(goal, bk) || near(goal, wk))) {
        white[i] = 1
        won.push(i)
      }
    }
  }

  for (let depth = 1; lost.length || won.length; depth += 2) {
    const reach = (wk: number, piece: number, bk: number) => {
      const i = index(wk, piece, bk)
      if (white[i] >= 0 || !placed(wk, piece, bk) || seen[(wk << 6) | piece][bk]) return
      white[i] = depth
      won.push(i)
    }
    for (const i of lost) {
      const wk = i >> 12, piece = (i >> 6) & 63, bk = i & 63
      for (const from of NEIGHBOURS[wk]) reach(from, piece, bk)
      for (const ray of rays[piece]) {
        for (const from of ray) {
          if (from === wk || from === bk) break
          reach(wk, from, bk)
        }
      }
      if (kind === 'p') {
        reach(wk, piece - 8, bk)
        if (piece >> 3 === 3 && piece - 8 !== wk && piece - 8 !== bk) reach(wk, piece - 16, bk)
      }
    }
    lost = []
    for (const i of won) {
      const wk = i >> 12, piece = (i >> 6) & 63, bk = i & 63
      for (const from of NEIGHBOURS[bk]) {
        const p = index(wk, piece, from)
        if (!placed(wk, piece, from) || --open[p] > 0) continue
        black[p] = depth + 1
        lost.push(p)
      }
    }
    won = []
  }
  return { white, black }
}

const tables: Partial<Record<Kind, Table>> = {}

/** Bitişe kaç yarım hamle kaldı? Beyaz kazanamıyorsa ya da tabloya uymuyorsa -1. */
export function distance(chess: Chess): number {
  let wk = 0, bk = 0, piece = -1
  let kind: Kind | undefined
  for (const p of chess.board().flat()) {
    if (!p) continue
    const s = (Number(p.square[1]) - 1) * 8 + p.square.charCodeAt(0) - 97
    if (p.type === 'k') p.color === 'w' ? (wk = s) : (bk = s)
    else if (p.color === 'b' || kind || p.type === 'n' || p.type === 'b') return -1
    else [kind, piece] = [p.type, s]
  }
  if (!kind) return -1
  const table = (tables[kind] ??= build(kind))
  return table[chess.turn() === 'w' ? 'white' : 'black'][index(wk, piece, bk)]
}

/** Beyazın hamlesinden sonra kalan yol. Terfi, taş alınamıyorsa yolun sonudur. */
export function remaining(m: ChessMove): number {
  const after = new Chess(m.after)
  if (after.isStalemate()) return -1
  if (!m.promotion) return distance(after)
  return (m.promotion === 'q' || m.promotion === 'r') && !after.moves({ verbose: true }).some((r) => r.captured) ? 0 : -1
}

/** Siyahın en uzun dayanan hamlesi. */
export function defend(chess: Chess): string {
  const options = chess.moves({ verbose: true }).map((m) => ({ san: m.san, left: distance(new Chess(m.after)) }))
  return options.reduce((a, b) => (b.left > a.left ? b : a)).san
}
