import { create } from 'zustand'
import { LESSONS } from '../../content/index.ts'
import { replay, solve } from '../../core/lesson.ts'
import type { Lesson, Step } from '../../core/lesson.ts'
import { isPromotion, judge, playState } from '../../core/play.ts'
import { destinations } from '../../core/position.ts'
import type { Move, PieceType, Square } from '../../core/position.ts'
import { loadAll, save } from '../../storage/db.ts'

export type Session = {
  lessonId: string
  stepId: string
  moves: Move[]
  found: Square[]
  hint: 0 | 1 | 2
}
type Progress = Record<string, string[]>
type Feedback = { text: string; square?: Square; key: number }

type State = {
  ready: boolean
  storageFailed: boolean
  session: Session
  progress: Progress
  selected: Square | null
  feedback: Feedback | null
  /** Taş seçimi bekleyen terfi hamlesi */
  promoting: Move | null
  /** Rakibin cevabı henüz tahtada gösterilmedi */
  replying: boolean
  boot: () => Promise<void>
  /** Eşitleme diski değiştirdiğinde ekranı ona uydurur. */
  hydrate: () => Promise<void>
  tapSquare: (square: Square) => void
  tryMove: (move: Move) => void
  promote: (type: PieceType) => void
  choose: (option: string) => void
  undo: () => void
  hintUp: () => void
  next: () => void
  back: () => void
  openLesson: (lessonId: string) => void
}

const fresh = (lesson: Lesson, step: Step = lesson.steps[0]): Session => ({
  lessonId: lesson.id, stepId: step.id, moves: [], found: [], hint: 0,
})

export function locate(session: Session) {
  const lesson = LESSONS.find((l) => l.id === session.lessonId)!
  const index = lesson.steps.findIndex((s) => s.id === session.stepId)
  return { lesson, index, step: lesson.steps[index] }
}

export function isDone(session: Session): boolean {
  const { step } = locate(session)
  if (step.kind === 'show') return true
  if (step.kind === 'tap') return step.targets.every((t) => session.found.includes(t))
  if (step.kind === 'choice') return session.found.includes(step.answer)
  if (step.kind === 'play' || step.kind === 'finish') return playState(step, session.moves)!.over
  return replay(step, session.moves)!.remaining.length === 0
}

export const isLessonDone = (lesson: Lesson, progress: Progress) =>
  lesson.steps.every((s) => progress[lesson.id]?.includes(s.id))

/** Diskten gelen kayıt eski bir içerik sürümüne ait olabilir; uymuyorsa adımı baştan başlatır. */
export function restore(raw: unknown): Session {
  const s = raw as Partial<Session> | undefined
  const lesson = LESSONS.find((l) => l.id === s?.lessonId)
  if (!s || !lesson) return fresh(LESSONS[0])
  const step = lesson.steps.find((x) => x.id === s.stepId)
  if (!step) return fresh(lesson)
  if (!Array.isArray(s.moves) || !Array.isArray(s.found) || !replay(step, s.moves)) {
    return fresh(lesson, step)
  }
  return {
    lessonId: lesson.id, stepId: step.id, moves: s.moves, found: s.found,
    hint: s.hint === 1 || s.hint === 2 ? s.hint : 0,
  }
}

const REPLY_DELAY = 600
let replyTimer: ReturnType<typeof setTimeout> | undefined

let feedbackKey = 0
const say = (text: string, square?: Square): Feedback => ({ text, square, key: ++feedbackKey })

export const useLearn = create<State>()((set, get) => {
  const persist = (id: string, data: unknown) => {
    save(id, data).catch(() => set({ storageFailed: true }))
  }

  const update = (patch: Partial<Session>, feedback: Feedback | null = null) => {
    const session = { ...get().session, ...patch }
    clearTimeout(replyTimer)
    set({ session, feedback, selected: null, promoting: null, replying: false })
    persist('session:learn', session)
    const { step } = locate(session)
    if (step.kind !== 'show' && isDone(session)) complete(session)
  }

  const complete = ({ lessonId, stepId }: Session) => {
    const done = get().progress[lessonId] ?? []
    if (done.includes(stepId)) return
    const steps = [...done, stepId]
    set({ progress: { ...get().progress, [lessonId]: steps } })
    persist(`progress:${lessonId}`, steps)
  }

  return {
    ready: false,
    storageFailed: false,
    session: fresh(LESSONS[0]),
    progress: {},
    selected: null,
    feedback: null,
    promoting: null,
    replying: false,

    async boot() {
      try {
        await get().hydrate()
        set({ ready: true })
      } catch {
        set({ storageFailed: true, ready: true })
      }
    },

    async hydrate() {
      const before = get().session
      const records = await loadAll()
      const progress: Progress = {}
      for (const l of LESSONS) {
        const steps = records.get(`progress:${l.id}`)
        if (Array.isArray(steps)) progress[l.id] = steps
      }
      set({ progress })
      // Okuma sürerken hamle yapıldıysa ekrandaki daha yenidir.
      if (get().session !== before) return
      const session = restore(records.get('session:learn'))
      if (JSON.stringify(session) !== JSON.stringify(before)) {
        set({ session, selected: null, feedback: null, promoting: null, replying: false })
      }
    },

    tapSquare(square) {
      const { session, selected, promoting, replying } = get()
      const { step } = locate(session)
      if (step.kind === 'show' || step.kind === 'choice' || replying || isDone(session)) return
      if (promoting) return set({ promoting: null, selected: null })

      if (step.kind === 'tap') {
        if (session.found.includes(square)) return
        if (step.targets.includes(square)) update({ found: [...session.found, square] })
        else set({ feedback: say(step.wrong.replace('{kare}', square), square) })
        return
      }

      const own = replay(step, session.moves)!.position.get(square)?.color === 'w'
      if (own) set({ selected: selected === square ? null : square, feedback: null })
      else if (selected) get().tryMove({ from: selected, to: square })
      else set({ feedback: say('Önce kendi taşına dokun.') })
    },

    tryMove(move) {
      const { session } = get()
      const { step } = locate(session)
      if (isDone(session) || get().replying) return
      if (step.kind === 'play' || step.kind === 'finish') {
        const { chess } = playState(step, session.moves)!
        if (!move.promotion && isPromotion(chess, move)) {
          return set({ promoting: move, selected: move.from, feedback: null })
        }
        const verdict = judge(step, session.moves, move)
        if (verdict !== 'ok') {
          const text = {
            illegal: chess.isCheck() ? 'Şahın hâlâ saldırı altında kalır. Önce onu kurtar.' : `Bu taş ${move.to} karesine gidemez.`,
            wrong: step.kind === 'play'
              ? step.turns[session.moves.length].wrong ?? step.wrong
              : step.goal === 'mate'
                ? 'Siyah şah orada taşını alır.'
                : 'Bu hamleden sonra siyah berabere yapar. Başka bir yol ara.',
            stalemate: 'Bu hamle pat olurdu: siyahın hamlesi kalmaz, oyun berabere biter.',
          }[verdict]
          return set({ feedback: say(text, move.to), selected: null, promoting: null })
        }
        const moves = [...session.moves, move]
        update({ moves, hint: 0 })
        if (playState(step, moves)!.reply) {
          set({ replying: true })
          replyTimer = setTimeout(() => set({ replying: false }), REPLY_DELAY)
        }
        return
      }
      if (step.kind !== 'reach') return
      const state = replay(step, session.moves)!
      if (!destinations(state.position, move.from).includes(move.to)) {
        set({ feedback: say(`Bu taş ${move.to} karesine gidemez.`, move.to), selected: move.from })
        return
      }
      const moves = [...session.moves, move]
      const stuck = solve(replay(step, moves)!) === null
      update({ moves }, stuck ? say('Bu yoldan hedefe artık varılmıyor. Geri al ve başka bir yol dene.') : null)
      // Aynı taşla devam etmek için yeniden seçmek gerekmesin.
      if (!stuck && !isDone(get().session)) set({ selected: move.to })
    },

    promote(type) {
      const { promoting } = get()
      if (promoting) get().tryMove({ ...promoting, promotion: type })
    },

    choose(option) {
      const { session } = get()
      const { step } = locate(session)
      if (step.kind !== 'choice' || isDone(session)) return
      if (option === step.answer) update({ found: [option] })
      else set({ feedback: say(step.wrong) })
    },

    undo: () => update({ moves: get().session.moves.slice(0, -1) }),

    hintUp() {
      const { session } = get()
      if (session.hint < 2) update({ hint: session.hint === 0 ? 1 : 2 })
    },

    next() {
      const { session } = get()
      if (!isDone(session)) return
      complete(session)
      const { lesson, index } = locate(session)
      const step = lesson.steps[index + 1]
      if (step) return update(fresh(lesson, step))
      const nextLesson = LESSONS[LESSONS.indexOf(lesson) + 1]
      if (nextLesson) get().openLesson(nextLesson.id)
    },

    back() {
      const { lesson, index } = locate(get().session)
      if (index > 0) update(fresh(lesson, lesson.steps[index - 1]))
    },

    openLesson(lessonId) {
      if (lessonId === get().session.lessonId && !isLessonDone(locate(get().session).lesson, get().progress)) return
      const lesson = LESSONS.find((l) => l.id === lessonId)!
      const done = get().progress[lessonId] ?? []
      update(fresh(lesson, lesson.steps.find((s) => !done.includes(s.id))))
    },
  }
})
