/*
 * Ders tahtası. Taş tanıtım derslerinde şah bulunmayabilir ve rakip hamle yapmaz;
 * chess.js bu konumları reddettiği için hareket kuralları burada sade biçimde durur.
 * Tam maç kuralları (sıra, mat, rok, geçerken alma) bu dosyanın işi değildir.
 */
export type Color = 'w' | 'b'
export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k'
export type Square = string
export type Piece = { id: string; type: PieceType; color: Color }
export type Position = Map<Square, Piece>
export type Move = { from: Square; to: Square; promotion?: PieceType }

export const ALL_SQUARES: Square[] = [8, 7, 6, 5, 4, 3, 2, 1].flatMap((r) =>
  [...'abcdefgh'].map((f) => f + r),
)

export const fileOf = (s: Square) => s.charCodeAt(0) - 97
export const rankOf = (s: Square) => Number(s[1]) - 1
export const isLight = (s: Square) => (fileOf(s) + rankOf(s)) % 2 === 1

function step(s: Square, df: number, dr: number): Square | null {
  const f = fileOf(s) + df
  const r = rankOf(s) + dr
  return f < 0 || f > 7 || r < 0 || r > 7 ? null : String.fromCharCode(97 + f) + (r + 1)
}

/** FEN'in yalnızca taş dizilimi kısmını okur. */
export function parsePlacement(placement: string): Position {
  const pos: Position = new Map()
  const rows = placement.split('/')
  if (rows.length !== 8) throw new Error(`Geçersiz dizilim: ${placement}`)
  rows.forEach((row, i) => {
    let file = 0
    for (const ch of row) {
      if (/[1-8]/.test(ch)) {
        file += Number(ch)
        continue
      }
      if (!/[pnbrqk]/i.test(ch)) throw new Error(`Bilinmeyen taş "${ch}": ${placement}`)
      const square = String.fromCharCode(97 + file) + (8 - i)
      const type = ch.toLowerCase() as PieceType
      pos.set(square, { id: square, type, color: ch === type ? 'b' : 'w' })
      file++
    }
    if (file !== 8) throw new Error(`Satır 8 kare değil: ${placement}`)
  })
  return pos
}

const ROOK = [[1, 0], [-1, 0], [0, 1], [0, -1]]
const BISHOP = [[1, 1], [1, -1], [-1, 1], [-1, -1]]
const KNIGHT = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]]
const VECTORS = { r: ROOK, b: BISHOP, q: [...ROOK, ...BISHOP], k: [...ROOK, ...BISHOP], n: KNIGHT }

/** Taşın vurduğu kareler; kendi taşını koruduğu kareler de dahil. */
export function attacksFrom(pos: Position, from: Square, piece: Piece): Square[] {
  if (piece.type === 'p') {
    const dr = piece.color === 'w' ? 1 : -1
    return [step(from, -1, dr), step(from, 1, dr)].filter((s) => s !== null)
  }
  const slides = piece.type === 'r' || piece.type === 'b' || piece.type === 'q'
  const out: Square[] = []
  for (const [df, dr] of VECTORS[piece.type]) {
    let s = step(from, df, dr)
    while (s) {
      out.push(s)
      if (!slides || pos.has(s)) break
      s = step(s, df, dr)
    }
  }
  return out
}

export function isAttacked(pos: Position, target: Square, by: Color): boolean {
  for (const [from, piece] of pos) {
    if (piece.color === by && attacksFrom(pos, from, piece).includes(target)) return true
  }
  return false
}

export function applyMove(pos: Position, { from, to }: Move): Position {
  const piece = pos.get(from)
  if (!piece) throw new Error(`${from} karesinde taş yok`)
  const next = new Map(pos)
  next.delete(from)
  const promotes = piece.type === 'p' && (to[1] === '8' || to[1] === '1')
  next.set(to, promotes ? { ...piece, type: 'q' } : piece)
  return next
}

export function destinations(pos: Position, from: Square): Square[] {
  const piece = pos.get(from)
  if (!piece) return []
  const enemy: Color = piece.color === 'w' ? 'b' : 'w'
  let out: Square[]
  if (piece.type === 'p') {
    const dr = piece.color === 'w' ? 1 : -1
    out = attacksFrom(pos, from, piece).filter((s) => pos.get(s)?.color === enemy)
    const one = step(from, 0, dr)
    if (one && !pos.has(one)) {
      out.push(one)
      const two = step(one, 0, dr)
      if (two && !pos.has(two) && rankOf(from) === (piece.color === 'w' ? 1 : 6)) out.push(two)
    }
  } else {
    out = attacksFrom(pos, from, piece).filter((s) => pos.get(s)?.color !== piece.color)
  }
  return out.filter((to) => {
    const next = applyMove(pos, { from, to })
    const king = [...next].find(([, p]) => p.type === 'k' && p.color === piece.color)
    return !king || !isAttacked(next, king[0], enemy)
  })
}
