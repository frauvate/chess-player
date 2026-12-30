import { useApp } from '../app.ts'
import type { Mode } from '../app.ts'

const TABS: [Mode, string][] = [['learn', 'Öğren'], ['solve', 'Çöz'], ['play', 'Oyna']]

export function Tabs() {
  const { mode, setMode } = useApp()
  return (
    <nav className="tabs" aria-label="Modlar">
      {TABS.map(([id, label]) => (
        <button key={id} type="button" aria-current={id === mode ? 'page' : undefined} onClick={() => setMode(id)}>
          {label}
        </button>
      ))}
    </nav>
  )
}
