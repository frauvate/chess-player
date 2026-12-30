type Props = { on: boolean; note: string; locked?: boolean; onChange: (on: boolean) => void }

/** Yardım işaretleri ayarı. `locked` iken kapalı görünür ve değiştirilemez. */
export function AidSwitch({ on, note, locked = false, onChange }: Props) {
  const active = on && !locked
  return (
    <button
      type="button" role="switch" aria-checked={active} aria-label="Yardım işaretleri"
      className="switch" disabled={locked} onClick={() => onChange(!on)}
    >
      <span className="name">Yardım işaretleri<small>{note}</small></span>
      <span className="state">{active ? 'Açık' : 'Kapalı'}</span>
    </button>
  )
}
