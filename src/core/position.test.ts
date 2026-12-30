import { expect, it } from 'vitest'
import { replay, solve } from './lesson.ts'
import type { Step } from './lesson.ts'
import { applyMove, destinations, isLight, parsePlacement } from './position.ts'

it('kare renkleri', () => {
  expect(isLight('a1')).toBe(false)
  expect(isLight('h1')).toBe(true)
})

it('başlangıç konumunda beyazın 20 hamlesi var', () => {
  const pos = parsePlacement('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR')
  const n = [...pos].filter(([, p]) => p.color === 'w').flatMap(([s]) => destinations(pos, s)).length
  expect(n).toBe(20)
})

it('açmazdaki taş şahı açığa çıkaramaz', () => {
  const pos = parsePlacement('4r3/8/8/8/8/8/4B3/4K3')
  expect(destinations(pos, 'e2')).toEqual([])
})

it('piyon başlangıçta engelin üstünden atlayamaz, terfide vezir olur', () => {
  expect(destinations(parsePlacement('8/8/8/8/8/4p3/4P3/8'), 'e2')).toEqual([])
  const pos = applyMove(parsePlacement('8/P7/8/8/8/8/8/8'), { from: 'a7', to: 'a8' })
  expect(pos.get('a8')).toMatchObject({ type: 'q', color: 'w' })
})

it('bozuk hamle kaydı null döner, çıkmaz konum çözümsüzdür', () => {
  const step: Step = {
    id: 'x', kind: 'reach', board: '8/8/4p3/3p4/4P3/8/8/8', targets: ['d5', 'e6'],
    text: '', hint: '', done: '',
  }
  expect(replay(step, [{ from: 'e4', to: 'h8' }])).toBeNull()
  expect(solve(replay(step, [{ from: 'e4', to: 'e5' }])!)).toBeNull()
})
