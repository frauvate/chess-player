import { expect, it, vi } from 'vitest'
import { LESSONS } from '../../content/index.ts'
import { replay, solve } from '../../core/lesson.ts'
import { playSolution } from '../../core/play.ts'

const disk = new Map<string, unknown>()
vi.mock('../../storage/db.ts', () => ({
  loadAll: async () => new Map(structuredClone([...disk])),
  save: async (id: string, data: unknown) => void disk.set(id, structuredClone(data)),
}))
const { restore, useLearn, isDone, isLessonDone, locate } = await import('./store.ts')
const s = () => useLearn.getState()

it('yarım kalan adım yeniden açılışta aynı konumdan sürer', async () => {
  await s().boot()
  s().openLesson('kale')
  s().next()
  s().tapSquare('a1')
  s().tapSquare('a6')
  expect(isDone(s().session)).toBe(true)
  s().next()
  s().tryMove({ from: 'b2', to: 'b7' })
  const before = s().session
  expect(before).toMatchObject({ lessonId: 'kale', stepId: 'iki', moves: [{ from: 'b2', to: 'b7' }] })

  useLearn.setState({ session: restore(undefined), progress: {} })
  await s().boot()
  expect(s().session).toEqual(before)
  expect(s().progress.kale).toEqual(['hareket', 'ilk'])
})

it('yanlış hamle konumu değiştirmez', () => {
  const before = s().session
  s().tryMove({ from: 'b7', to: 'c8' })
  expect(s().session).toEqual(before)
  expect(s().feedback?.square).toBe('c8')
})

it('bozuk ya da eski kayıt uygulamayı kilitlemez', () => {
  expect(restore({ lessonId: 'yok' }).lessonId).toBe('tahta')
  expect(restore({ lessonId: 'kale', stepId: 'yok' }).stepId).toBe('hareket')
  expect(
    restore({ lessonId: 'kale', stepId: 'ilk', moves: [{ from: 'a1', to: 'h8' }], found: [] }).moves,
  ).toEqual([])
})

it('bütün dersler baştan sona bitirilebilir', () => {
  vi.useFakeTimers()
  useLearn.setState({ session: restore(undefined), progress: {} })
  const total = LESSONS.reduce((n, l) => n + l.steps.length, 0)
  for (let i = 0; i < total; i++) {
    const { step } = locate(s().session)
    if (step.kind === 'tap') step.targets.forEach((t) => s().tapSquare(t))
    if (step.kind === 'reach') solve(replay(step, [])!)!.forEach((m) => s().tryMove(m))
    if (step.kind === 'choice') s().choose(step.answer)
    if (step.kind === 'play' || step.kind === 'finish') {
      while (!isDone(s().session)) {
        s().tryMove(playSolution(step, s().session.moves)!)
        expect(s().feedback).toBeNull()
        vi.runAllTimers()
      }
    }
    expect(isDone(s().session)).toBe(true)
    s().next()
  }
  expect(LESSONS.every((l) => isLessonDone(l, s().progress))).toBe(true)
})

it('terfi taş seçtirir, pat yapan seçim reddedilir, cevap kayıttan sonra da durur', async () => {
  vi.useRealTimers()
  useLearn.setState({ session: { lessonId: 'terfi', stepId: 'kale', moves: [], found: [], hint: 0 }, progress: {} })
  s().tryMove({ from: 'f7', to: 'f8' })
  expect(s().promoting).toEqual({ from: 'f7', to: 'f8' })
  s().promote('q')
  expect(s().feedback?.text).toContain('pat')
  expect(s().session.moves).toEqual([])
  s().tryMove({ from: 'f7', to: 'f8' })
  s().promote('r')
  expect(s().replying).toBe(true)
  const { session } = s()
  expect(restore(structuredClone(session))).toEqual(session)
  expect(replay(locate(session).step, session.moves)!.position.has('h6')).toBe(true)
})
