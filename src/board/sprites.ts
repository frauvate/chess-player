import type { Color, PieceType } from '../core/position.ts'

export const SPRITE_SIZE = 16

/*
 * f: gövde, s: gölge, x: iç çizgi, e: göz.
 * Dış kontur çizilmez, gövdeden hesaplanır; bu yüzden en dıştaki satır ve sütunlar boş kalmalı.
 */
export const SPRITES: Record<PieceType, string[]> = {
  p: [
    '................',
    '................',
    '................',
    '................',
    '......fffs......',
    '.....ffffss.....',
    '.....ffffss.....',
    '.....ffffss.....',
    '......fffs......',
    '....ffffffss....',
    '......fffs......',
    '......fffs......',
    '.....ffffss.....',
    '...ffffffffss...',
    '...ffffffffss...',
    '................',
  ],
  r: [
    '................',
    '................',
    '...ff.fffs.ss...',
    '...ff.fffs.ss...',
    '...ffffffffss...',
    '....ffffffss....',
    '.....xxxxxx.....',
    '.....ffffss.....',
    '.....ffffss.....',
    '.....ffffss.....',
    '.....ffffss.....',
    '....ffffffss....',
    '....xxxxxxxx....',
    '..ffffffffffss..',
    '..ffffffffffss..',
    '................',
  ],
  b: [
    '................',
    '.......fs.......',
    '......fffs......',
    '.....ffffxs.....',
    '....ffffxfss....',
    '....fffxffss....',
    '....ffxfffss....',
    '.....ffffss.....',
    '......fffs......',
    '....ffffffss....',
    '......fffs......',
    '......fffs......',
    '.....ffffss.....',
    '...ffffffffss...',
    '...ffffffffss...',
    '................',
  ],
  n: [
    '................',
    '........f.......',
    '.......ff.s.....',
    '.....fffffss....',
    '....ffffffffs...',
    '...ffefffffffs..',
    '..ffffffffffss..',
    '..fffffxfffffs..',
    '..xfff.xffffss..',
    '..ff..xfffffss..',
    '.....fffffffss..',
    '....fffffffss...',
    '....xxxxxxxxx...',
    '..ffffffffffss..',
    '..ffffffffffss..',
    '................',
  ],
  q: [
    '................',
    '.......fs.......',
    '..f....fs.......',
    '..f..f.fs.s.....',
    '..ff.f.fs.s..s..',
    '..ffffffffffss..',
    '...ffffffffss...',
    '...ffffffffss...',
    '....xxxxxxxx....',
    '....ffffffss....',
    '.....ffffss.....',
    '.....ffffss.....',
    '....ffffffss....',
    '...ffffffffss...',
    '..ffffffffffss..',
    '................',
  ],
  k: [
    '................',
    '.......fs.......',
    '.....ffffss.....',
    '.......fs.......',
    '.......fs.......',
    '...fff.fs.sss...',
    '..ffffxffxffss..',
    '..fffffxxfffss..',
    '..ffffffffffss..',
    '...ffffffffss...',
    '....ffffffss....',
    '....xxxxxxxx....',
    '....ffffffss....',
    '...ffffffffss...',
    '..ffffffffffss..',
    '................',
  ],
}

type Paint = 'f' | 's' | 'x' | 'e' | 'o'

const PALETTE: Record<Color, Record<Paint, string>> = {
  w: { f: '#EFE6D0', s: '#BDAF9A', x: '#0B0A0F', e: '#F0485A', o: '#0B0A0F' },
  b: { f: '#0B0A0F', s: '#29232F', x: '#A79FB5', e: '#F0485A', o: '#A79FB5' },
}

/** Satır satır renk; boş piksel null. */
export function spritePixels(type: PieceType, color: Color): (string | null)[][] {
  const rows = SPRITES[type]
  const at = (x: number, y: number) => rows[y]?.[x] ?? '.'
  return rows.map((row, y) =>
    [...row].map((ch, x) => {
      if (ch !== '.') return PALETTE[color][ch as Paint]
      const touches = [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)].some((c) => c !== '.')
      return touches ? PALETTE[color].o : null
    }),
  )
}

const cache = new Map<string, string>()

export function spriteUrl(type: PieceType, color: Color): string {
  const key = color + type
  const hit = cache.get(key)
  if (hit) return hit
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SPRITE_SIZE
  const ctx = canvas.getContext('2d')!
  spritePixels(type, color).forEach((row, y) =>
    row.forEach((fill, x) => {
      if (!fill) return
      ctx.fillStyle = fill
      ctx.fillRect(x, y, 1, 1)
    }),
  )
  const url = canvas.toDataURL()
  cache.set(key, url)
  return url
}
