import { create } from 'zustand'
import { createKey } from '../core/sync.ts'
import type { SyncRecord, SyncResponse } from '../core/sync.ts'
import { applyResponse, pending, readMeta, resetMeta, resolveConflict, setOnSaved } from './db.ts'

export type SyncStatus = 'off' | 'syncing' | 'ok' | 'offline' | 'error' | 'unknown-key' | 'full'

type SyncState = {
  status: SyncStatus
  key: string | null
  lastAt: number | null
  /** Cevap bekleyen çakışmalar, oturum başına en çok bir tane */
  conflicts: SyncRecord[]
}

export const useSync = create<SyncState>()(() => ({ status: 'off', key: null, lastAt: null, conflicts: [] }))

class ApiError extends Error {
  status: SyncStatus
  constructor(status: SyncStatus) {
    super(status)
    this.status = status
  }
}

async function post<T>(path: string, key: string, body: unknown): Promise<T> {
  let res: Response
  try {
    res = await fetch(path, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      // Uygulama arka plana geçerken başlayan istek yarıda kesilmesin.
      keepalive: true,
      signal: AbortSignal.timeout(10_000),
    })
  } catch {
    throw new ApiError('offline')
  }
  if (res.ok) return res.json()
  throw new ApiError(res.status === 401 || res.status === 404 ? 'unknown-key' : res.status === 403 ? 'full' : 'error')
}

let onRemote: () => Promise<void> = async () => {}
let running: Promise<void> | null = null
let again = false
let timer: ReturnType<typeof setTimeout> | undefined

function schedule(ms: number) {
  clearTimeout(timer)
  timer = setTimeout(() => void syncNow(), ms)
}

/** Önce çeker, sonra gönderir: başka cihazdaki oturumun üstüne habersiz yazmamak için. */
async function round(): Promise<void> {
  const push = async (sent: SyncRecord[]) => {
    const meta = await readMeta()
    if (!meta) return
    const res = await post<SyncResponse>('/api/sync', meta.key, { since: meta.since, changes: sent })
    // İstek sürerken bağlantı kesilmiş ya da anahtar değişmiş olabilir.
    if ((await readMeta())?.key !== meta.key) return
    const { changed, conflicts } = await applyResponse(meta, res.seq, sent, res.records)
    if (conflicts.length) {
      const ids = new Set(conflicts.map((c) => c.id))
      useSync.setState((s) => ({ conflicts: [...s.conflicts.filter((c) => !ids.has(c.id)), ...conflicts] }))
    }
    if (changed) await onRemote()
  }
  const meta = await readMeta()
  if (!meta) return
  useSync.setState({ status: 'syncing', key: meta.key })
  await push([])
  const held = new Set(useSync.getState().conflicts.map((c) => c.id))
  const changes = (await pending(meta.device)).filter((c) => !held.has(c.id))
  // Sunucu istek başına 100 kayıt kabul eder.
  for (let i = 0; i < changes.length; i += 50) await push(changes.slice(i, i + 50))
  if (await readMeta()) useSync.setState({ status: 'ok', lastAt: Date.now() })
}

export function syncNow(): Promise<void> {
  if (running) {
    again = true
    return running
  }
  clearTimeout(timer)
  running = round()
    .catch((e) => {
      if (useSync.getState().key) useSync.setState({ status: e instanceof ApiError ? e.status : 'error' })
      const { status } = useSync.getState()
      if (status === 'offline' || status === 'error') schedule(60_000)
    })
    .finally(() => {
      running = null
      if (again) {
        again = false
        schedule(0)
      }
    })
  return running
}

/** Sunucu yeni anahtar veriyor mu? Ulaşılamazsa hayır sayılır. */
export async function canCreateKey(): Promise<boolean> {
  try {
    const res = await fetch('/api/vault', { signal: AbortSignal.timeout(10_000) })
    return res.ok && (await res.json()).open === true
  } catch {
    return false
  }
}

/** Anahtarsız çağrı yeni anahtar üretir; anahtarla çağrı var olana bağlanır. */
export async function connect(existing?: string): Promise<SyncStatus> {
  const key = existing ?? createKey()
  try {
    if (existing) await post('/api/sync', key, { since: Number.MAX_SAFE_INTEGER, changes: [] })
    else await post('/api/vault', key, {})
  } catch (e) {
    return e instanceof ApiError ? e.status : 'error'
  }
  const device = [...crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, '0')).join('')
  await resetMeta({ key, device, since: 0 })
  useSync.setState({ key, conflicts: [] })
  await syncNow()
  return useSync.getState().status
}

export async function disconnect(): Promise<void> {
  clearTimeout(timer)
  await resetMeta(null)
  useSync.setState({ status: 'off', key: null, lastAt: null, conflicts: [] })
}

export async function settleConflict(keep: 'mine' | 'theirs'): Promise<void> {
  const [conflict, ...rest] = useSync.getState().conflicts
  if (!conflict) return
  await resolveConflict(conflict, keep)
  useSync.setState({ conflicts: rest })
  if (keep === 'theirs') await onRemote()
  await syncNow()
}

export async function startSync(hydrate: () => Promise<void>): Promise<void> {
  onRemote = hydrate
  const meta = await readMeta().catch(() => undefined)
  if (meta) useSync.setState({ key: meta.key, status: 'syncing' })
  setOnSaved(() => useSync.getState().key && schedule(1_500))
  // Öne gelince yenileri çek, arkaya geçerken bekleyeni hemen gönder.
  document.addEventListener('visibilitychange', () => void syncNow())
  window.addEventListener('online', () => void syncNow())
  await syncNow()
}
