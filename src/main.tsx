import '@fontsource/pixelify-sans/latin-500.css'
import '@fontsource/pixelify-sans/latin-ext-500.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-ext-400.css'
import './styles.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { useApp } from './app.ts'
import { Conflict } from './modes/Conflict.tsx'
import { Learn } from './modes/learn/Learn.tsx'
import { useLearn } from './modes/learn/store.ts'
import { Play } from './modes/play/Play.tsx'
import { usePlay } from './modes/play/store.ts'
import { Solve } from './modes/solve/Solve.tsx'
import { useSolve } from './modes/solve/store.ts'
import { startSync } from './storage/sync.ts'
import { keepUpdated } from './update.ts'

// Kayıt okunmadan çizme: ilk adım bir an görünüp kaybolmasın.
await useLearn.getState().boot()
/** Mod önce gelir: maç, rakibin düşünüp düşünmeyeceğine ona bakarak karar verir. */
const hydrateRest = async () => {
  await useApp.getState().hydrate()
  await usePlay.getState().hydrate()
  await useSolve.getState().hydrate()
}
await hydrateRest().catch(() => {})
void navigator.storage?.persist?.()
keepUpdated()
void startSync(async () => {
  await useLearn.getState().hydrate()
  await hydrateRest()
})

function App() {
  const mode = useApp((s) => s.mode)
  return (
    <>
      {mode === 'play' ? <Play /> : mode === 'solve' ? <Solve /> : <Learn />}
      <Conflict />
    </>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
