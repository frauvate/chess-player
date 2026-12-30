// Uygulama ikonlarını at sprite'ından üretir: npm run icons
import { writeFileSync } from 'node:fs'
import { crc32, deflateSync } from 'node:zlib'
import { SPRITE_SIZE, spritePixels } from '../src/board/sprites.ts'

const chunk = (type: string, data: Buffer) => {
  const body = Buffer.concat([Buffer.from(type), data])
  const out = Buffer.alloc(body.length + 8)
  out.writeUInt32BE(data.length, 0)
  body.copy(out, 4)
  out.writeUInt32BE(crc32(body), body.length + 4)
  return out
}

function png(size: number): Buffer {
  const scale = Math.floor((size * 0.72) / SPRITE_SIZE)
  const start = Math.floor((size - scale * SPRITE_SIZE) / 2)
  const pixels = spritePixels('n', 'w')
  const raw = Buffer.alloc(size * (size * 3 + 1))
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const fill = pixels[Math.floor((y - start) / scale)]?.[Math.floor((x - start) / scale)]
      raw.write((fill ?? '#3A3448').slice(1), y * (size * 3 + 1) + 1 + x * 3, 'hex')
    }
  }
  const head = Buffer.alloc(13)
  head.writeUInt32BE(size, 0)
  head.writeUInt32BE(size, 4)
  head.set([8, 2, 0, 0, 0], 8)
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', head), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0)),
  ])
}

for (const [name, size] of [['icon-192', 192], ['icon-512', 512], ['apple-touch-icon', 180]] as const) {
  writeFileSync(new URL(`../public/${name}.png`, import.meta.url), png(size))
}
