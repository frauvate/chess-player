import { useEffect, useState } from 'react'
import { formatKey, normalizeKey } from '../../core/sync.ts'
import { canCreateKey, connect, disconnect, syncNow, useSync } from '../../storage/sync.ts'
import type { SyncStatus } from '../../storage/sync.ts'

const PROBLEM: Partial<Record<SyncStatus, string>> = {
  offline: 'Bağlantı yok. İnternet gelince eşitlenecek.',
  error: 'Sunucu yanıt vermedi. Birazdan yeniden denenecek.',
  'unknown-key': 'Bu anahtar bulunamadı. Harfleri diğer cihazdakiyle karşılaştır.',
  full: 'Sunucu yeni anahtar kabul etmiyor.',
}

export function SyncPanel() {
  const { status, key, lastAt } = useSync()
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [leaving, setLeaving] = useState(false)

  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!key) void canCreateKey().then(setOpen)
  }, [key])

  const join = async (existing?: string) => {
    setBusy(true)
    setProblem(null)
    const result = await connect(existing)
    if (result !== 'ok') setProblem(PROBLEM[result] ?? PROBLEM.error!)
    else setInput('')
    setBusy(false)
  }

  if (key) {
    return (
      <section className="sync">
        <h2>Eşitleme</h2>
        <p role="status">
          {PROBLEM[status] ??
            (status === 'syncing' || !lastAt
              ? 'Eşitleniyor.'
              : `Eşitlendi, ${new Date(lastAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}.`)}
        </p>
        <p>Diğer cihazda uygulamayı aç, bu anahtarı gir:</p>
        <output className="key">{formatKey(key)}</output>
        <p className="note">Anahtarı bir yere not al. Bütün cihazlar giderse ilerlemeni yalnızca o geri getirir.</p>
        <div className="row">
          <button type="button" className="btn" onClick={() => void syncNow()}>Şimdi eşitle</button>
          <button
            type="button" className="btn" onBlur={() => setLeaving(false)}
            onClick={() => (leaving ? (setLeaving(false), void disconnect()) : setLeaving(true))}
          >
            {leaving ? 'Emin misin?' : 'Ayır'}
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="sync">
      <h2>Eşitleme</h2>
      <p>
        {open
          ? 'İlerlemen şu an yalnızca bu cihazda. İlk cihazda anahtar oluştur, diğerinde o anahtarı gir.'
          : 'İlerlemen bu cihazda kayıtlı. Eşitleme anahtarın varsa gir. Burada yeni anahtar verilmiyor.'}
      </p>
      {problem && <p className="wrong" role="alert">{problem}</p>}
      {open && (
        <button type="button" className="btn primary" disabled={busy} onClick={() => void join()}>Anahtar oluştur</button>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const parsed = normalizeKey(input)
          if (parsed) void join(parsed)
          else setProblem('Anahtar 16 harf ve rakamdan oluşur.')
        }}
      >
        <label htmlFor="sync-key">Anahtarım var</label>
        <div className="row">
          <input
            id="sync-key" value={input} onChange={(e) => setInput(e.target.value)} placeholder="XXXX-XXXX-XXXX-XXXX"
            autoCapitalize="characters" autoComplete="off" autoCorrect="off" spellCheck={false}
          />
          <button type="submit" className="btn" disabled={busy}>Bağlan</button>
        </div>
      </form>
    </section>
  )
}
