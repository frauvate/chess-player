import { expect, it } from 'vitest'
import { LEVELS, parseInfo, pickMove } from './bot.ts'

const moves = [{ uci: 'a', score: 100 }, { uci: 'b', score: 40 }, { uci: 'c', score: -1300 }]

it('en güçlü seviye hep en iyi hamleyi oynar', () => {
  for (const r of [0, 0.5, 0.999]) expect(pickMove(moves, LEVELS.at(-1)!, 30, () => r)).toBe('a')
})

it('en alt seviye bile sınırın üstünde kayıp veren hamleyi seçmez', () => {
  for (let r = 0; r < 1; r += 0.01) expect(pickMove(moves, LEVELS[0], 30, () => r)).not.toBe('c')
})

it('seviye düştükçe ikinci hamle daha sık seçilir', () => {
  const share = (i: number) =>
    Array.from({ length: 1000 }, (_, k) => pickMove(moves, LEVELS[i], 30, () => k / 1000)).filter((m) => m === 'b').length
  expect(share(0)).toBeGreaterThan(share(1))
  expect(share(1)).toBeGreaterThan(share(2))
  expect(share(2)).toBeGreaterThan(share(3))
})

it('motor çıktısını okur', () => {
  expect(parseInfo('info depth 5 multipv 1 score cp -34 nodes 9 pv e2e4 e7e5')).toEqual({ uci: 'e2e4', score: -34 })
  expect(parseInfo('info depth 5 score mate -2 pv e1d1')).toEqual({ uci: 'e1d1', score: -9998 })
  expect(parseInfo('info depth 5 currmove e2e4')).toBeNull()
  expect(parseInfo('info depth 5 score cp 10 lowerbound nodes 3 pv e2e4')).toBeNull()
})

it('yardım işaretleri Orta ve üstünde yok', () => {
  expect(LEVELS.filter((l) => l.aids).map((l) => l.name)).toEqual(['Çırak', 'Acemi', 'Kolay'])
})
