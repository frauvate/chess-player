import { expect, it } from 'vitest'
import { gameState, outcome, restoreGame, takeBack, turkishSan } from './game.ts'
import type { Game } from './game.ts'

const game = (moves: string, color: 'w' | 'b' = 'w'): Game => ({
  id: 1, color, level: 0, moves: moves ? moves.split(' ') : [], resigned: false,
})
const FOOLS = 'f2f3 e7e5 g2g4 d8h4'

it('mat, terk ve üç tekrar sonuçları', () => {
  const end = (g: Game) => outcome(g, gameState(g.moves)!.chess)
  expect(end(game(FOOLS))).toMatchObject({ won: false })
  expect(end(game(FOOLS, 'b'))).toMatchObject({ won: true })
  expect(end(game('e2e4'))).toBeNull()
  expect(end({ ...game('e2e4'), resigned: true })).toMatchObject({ won: false })
  expect(end(game('g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8'))?.text).toContain('üç kez')
})

it('geri alma her iki renkte sırayı oyuncuya verir', () => {
  expect(takeBack(game('e2e4 e7e5')).moves).toEqual([])
  expect(takeBack(game('e2e4 e7e5 g1f3')).moves).toEqual(['e2e4', 'e7e5'])
  expect(takeBack(game('e2e4', 'b')).moves).toEqual(['e2e4'])
  expect(takeBack(game('e2e4 e7e5 g1f3', 'b')).moves).toEqual(['e2e4'])
})

it('kayıt doğrulanır, taş kimlikleri rokta korunur', () => {
  expect(restoreGame({ ...game('e2e4 e2e4') })).toBeNull()
  expect(restoreGame(undefined)).toBeNull()
  expect(restoreGame({ ...game('e2e4'), level: 99 })?.level).toBe(0)
  const { position, san } = gameState('e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 e1g1'.split(' '))!
  expect(position.get('g1')?.id).toBe('e1')
  expect(position.get('f1')?.id).toBe('h1')
  expect(san.map(turkishSan)).toEqual(['e4', 'e5', 'Af3', 'Ac6', 'Fc4', 'Fc5', 'O-O'])
})
