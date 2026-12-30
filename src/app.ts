import { create } from 'zustand'
import { isKind } from './core/analysis.ts'
import type { MistakeKind } from './core/analysis.ts'
import { loadAll, save } from './storage/db.ts'

export type Mode = 'learn' | 'solve' | 'play'
/** Seçilen taşın gidebileceği kareler ve bulmaca yardımcıları, mod başına */
export type Aids = { solve: boolean; play: boolean }

type AppState = {
  mode: Mode
  aids: Aids
  /** Öğren modunda açık olan tekrar dersi; yoksa normal ders */
  review: MistakeKind | null
  hydrate: () => Promise<void>
  setMode: (mode: Mode) => void
  setAids: (aids: Partial<Aids>) => void
  setReview: (review: MistakeKind | null) => void
}

export const useApp = create<AppState>()((set, get) => {
  const persist = () => {
    const { mode, aids, review } = get()
    save('session:app', { mode, aids, review }).catch(() => {})
  }
  return {
    mode: 'learn',
    aids: { solve: true, play: true },
    review: null,
    async hydrate() {
      const raw = (await loadAll()).get('session:app') as { mode?: unknown; aids?: Partial<Aids>; review?: unknown } | undefined
      set({
        mode: raw?.mode === 'play' || raw?.mode === 'solve' ? raw.mode : 'learn',
        aids: { solve: raw?.aids?.solve !== false, play: raw?.aids?.play !== false },
        review: isKind(raw?.review) ? raw.review : null,
      })
    },
    setMode(mode) {
      set({ mode })
      persist()
    },
    setReview(review) {
      if (review === get().review) return
      set({ review })
      persist()
    },
    setAids(aids) {
      set({ aids: { ...get().aids, ...aids } })
      persist()
    },
  }
})
