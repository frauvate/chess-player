import { openDB } from 'idb'
import type { IDBPDatabase } from 'idb'
import { isUnion } from '../core/sync.ts'
import type { SyncRecord } from '../core/sync.ts'

type Envelope = {
  id: string
  schemaVersion: 1
  updatedAt: number
  /** Sunucunun bildiği son sürüm. updatedAt'ten farklıysa kayıt gönderilmeyi bekliyor. */
  syncedAt?: number
  data: unknown
}

export type SyncMeta = { key: string; device: string; since: number }

/** `local:` ile başlayan kayıtlar cihazdan çıkmaz. */
const META = 'local:sync'
const isLocal = (id: string) => id.startsWith('local:')

let db: Promise<IDBPDatabase> | undefined
const open = () =>
  (db ??= openDB('chess-player', 1, {
    upgrade(d) {
      d.createObjectStore('records', { keyPath: 'id' })
    },
  }))

let onSaved = () => {}
export const setOnSaved = (fn: () => void) => void (onSaved = fn)

export async function loadAll(): Promise<Map<string, unknown>> {
  const rows: Envelope[] = await (await open()).getAll('records')
  return new Map(rows.map((r) => [r.id, r.data]))
}

/** Saat geri alınsa bile zaman damgası hep ilerler; yoksa yeni hamle eskiye yenilebilir. */
const tick = (prev?: Envelope) => Math.max(Date.now(), (prev?.updatedAt ?? 0) + 1)

export async function save(id: string, data: unknown): Promise<void> {
  const tx = (await open()).transaction('records', 'readwrite')
  const prev: Envelope | undefined = await tx.store.get(id)
  await tx.store.put({ id, schemaVersion: 1, updatedAt: tick(prev), syncedAt: prev?.syncedAt, data })
  await tx.done
  onSaved()
}

/** Yalnızca büyüyen kayda ekler. */
export async function append(id: string, items: string[]): Promise<void> {
  const tx = (await open()).transaction('records', 'readwrite')
  const prev: Envelope | undefined = await tx.store.get(id)
  const data = [...new Set([...((prev?.data as string[] | undefined) ?? []), ...items])]
  await tx.store.put({ id, schemaVersion: 1, updatedAt: tick(prev), syncedAt: prev?.syncedAt, data })
  await tx.done
  onSaved()
}

export async function readMeta(): Promise<SyncMeta | undefined> {
  return ((await (await open()).get('records', META)) as Envelope | undefined)?.data as SyncMeta | undefined
}

/** Yeni anahtara bağlanınca her kayıt yeniden gönderilecek sayılır. null bağlantıyı keser. */
export async function resetMeta(meta: SyncMeta | null): Promise<void> {
  const tx = (await open()).transaction('records', 'readwrite')
  for (const row of (await tx.store.getAll()) as Envelope[]) {
    if (!isLocal(row.id)) await tx.store.put({ ...row, syncedAt: undefined })
  }
  if (meta) await tx.store.put({ id: META, schemaVersion: 1, updatedAt: Date.now(), data: meta })
  else await tx.store.delete(META)
  await tx.done
}

export async function pending(device: string): Promise<SyncRecord[]> {
  const rows: Envelope[] = await (await open()).getAll('records')
  return rows
    .filter((r) => !isLocal(r.id) && r.syncedAt !== r.updatedAt)
    .map(({ id, updatedAt, data }) => ({ id, updatedAt, device, data }))
}

export type Applied = { changed: boolean; conflicts: SyncRecord[] }

/**
 * Sunucu yanıtını tek işlemde yerele işler.
 * Çakışma: burada gönderilmemiş bir oturum varken başka cihazdan farklı bir oturum gelmesi.
 */
export async function applyResponse(
  meta: SyncMeta, seq: number, sent: SyncRecord[], records: SyncRecord[],
): Promise<Applied> {
  const tx = (await open()).transaction('records', 'readwrite')
  const out: Applied = { changed: false, conflicts: [] }

  for (const s of sent) {
    const row: Envelope | undefined = await tx.store.get(s.id)
    if (row) await tx.store.put({ ...row, syncedAt: s.updatedAt })
  }

  for (const r of records) {
    const row: Envelope | undefined = await tx.store.get(r.id)
    const remote: Envelope = { id: r.id, schemaVersion: 1, updatedAt: r.updatedAt, syncedAt: r.updatedAt, data: r.data }
    if (!row) {
      await tx.store.put(remote)
      out.changed = true
      continue
    }
    if (isUnion(r.id)) {
      const mine = row.data as string[]
      const theirs = r.data as string[]
      const all = [...new Set([...theirs, ...mine])]
      if (all.length > mine.length) out.changed = true
      await tx.store.put(
        all.length === theirs.length ? remote : { ...remote, updatedAt: tick(remote), data: all },
      )
      continue
    }
    const same = JSON.stringify(row.data) === JSON.stringify(r.data)
    if (same) {
      if (r.updatedAt >= row.updatedAt) await tx.store.put(remote)
    } else if (row.syncedAt === row.updatedAt) {
      if (r.updatedAt > row.updatedAt) {
        await tx.store.put(remote)
        out.changed = true
      }
    } else if (r.device !== meta.device) {
      // Açık mod ya da bulmaca sormaya değmez: yeni olan kazanır.
      if (r.id === 'session:learn' || r.id === 'session:play') out.conflicts.push(r)
      else if (r.updatedAt >= row.updatedAt) {
        await tx.store.put(remote)
        out.changed = true
      }
    }
  }

  await tx.store.put({ id: META, schemaVersion: 1, updatedAt: Date.now(), data: { ...meta, since: seq } })
  await tx.done
  return out
}

export async function resolveConflict(remote: SyncRecord, keep: 'mine' | 'theirs'): Promise<void> {
  const tx = (await open()).transaction('records', 'readwrite')
  const row: Envelope = await tx.store.get(remote.id)
  await tx.store.put(
    keep === 'theirs'
      ? { ...row, updatedAt: remote.updatedAt, syncedAt: remote.updatedAt, data: remote.data }
      : { ...row, updatedAt: Math.max(Date.now(), row.updatedAt + 1, remote.updatedAt + 1) },
  )
  await tx.done
}
