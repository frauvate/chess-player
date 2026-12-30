// @vitest-environment node
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { IDBFactory } from 'fake-indexeddb'
import 'fake-indexeddb/auto'
import { beforeEach, expect, it, vi } from 'vitest'
import type { D1Database } from '@cloudflare/workers-types'
import worker from '../../worker/index.ts'
import { createKey, formatKey, normalizeKey } from '../core/sync.ts'

/* Gerçek Worker kodu gerçek SQLite üzerinde; D1'in yalnızca kullanılan yüzü taklit edilir. */
let sql: DatabaseSync
let online = true
let allow = 'true'

function d1(db: DatabaseSync) {
  const prepare = (query: string) => {
    let args: (string | number)[] = []
    const stmt = {
      bind: (...a: (string | number)[]) => ((args = a), stmt),
      first: async () => db.prepare(query).get(...args) ?? null,
      run: async () => stmt.exec(),
      exec: () => ({ results: db.prepare(query).all(...args) }),
    }
    return stmt
  }
  const batch = async (stmts: ReturnType<typeof prepare>[]) => {
    db.exec('BEGIN')
    const out = stmts.map((s) => s.exec())
    db.exec('COMMIT')
    return out
  }
  return { prepare, batch } as unknown as D1Database
}

const call = (path: string, init: RequestInit) =>
  worker.fetch(new Request('http://x' + path, init), { DB: d1(sql), ALLOW_NEW_KEYS: allow })

async function device() {
  vi.resetModules()
  globalThis.indexedDB = new IDBFactory()
  const db = await import('./db.ts')
  await db.loadAll() // bağlantıyı bu cihazın deposuna sabitler
  const sync = await import('./sync.ts')
  const session = async () => (await db.loadAll()).get('session:learn')
  const progress = async () => ((await db.loadAll()).get('progress:kale') as string[] | undefined)?.toSorted()
  return { ...db, ...sync, session, progress }
}

beforeEach(() => {
  online = true
  allow = 'true'
  sql = new DatabaseSync(':memory:')
  sql.exec(readFileSync('migrations/0001_init.sql', 'utf8'))
  vi.stubGlobal('fetch', async (path: string, init: RequestInit) => {
    if (!online) throw new TypeError('offline')
    return call(path, { ...init, signal: undefined })
  })
})

async function pair() {
  const pc = await device()
  await pc.save('session:learn', { at: 'pc-1' })
  expect(await pc.connect()).toBe('ok')
  const phone = await device()
  expect(await phone.connect(pc.useSync.getState().key!)).toBe('ok')
  return { pc, phone }
}

it('yeni cihaz diğerinin oturumunu alır, ilerleme iki yöne akar', async () => {
  const { pc, phone } = await pair()
  expect(await phone.session()).toEqual({ at: 'pc-1' })
  await phone.save('session:learn', { at: 'phone-2' })
  await phone.syncNow()
  await pc.syncNow()
  expect(await pc.session()).toEqual({ at: 'phone-2' })
  expect(pc.useSync.getState().conflicts).toEqual([])
})

it('çevrimdışı ilerlemeler birleşir, adım kaybolmaz', async () => {
  const { pc, phone } = await pair()
  online = false
  await pc.save('progress:kale', ['a', 'b'])
  await phone.save('progress:kale', ['b', 'c'])
  await phone.syncNow()
  expect(phone.useSync.getState().status).toBe('offline')
  online = true
  await pc.syncNow()
  await phone.syncNow()
  await pc.syncNow()
  expect(await pc.progress()).toEqual(['a', 'b', 'c'])
  expect(await phone.progress()).toEqual(['a', 'b', 'c'])
  expect(await pc.pending('x')).toEqual([])
  expect(await phone.pending('x')).toEqual([])
})

it.each(['mine', 'theirs'] as const)('iki cihazda da ilerlenince sorar: %s', async (keep) => {
  const { pc, phone } = await pair()
  await pc.save('session:learn', { at: 'pc-2' })
  await phone.save('session:learn', { at: 'phone-2' })
  await pc.syncNow()
  await phone.syncNow()
  expect(phone.useSync.getState().conflicts[0]?.data).toEqual({ at: 'pc-2' })
  // Cevap gelene kadar iki taraf da ezilmez.
  expect(await phone.session()).toEqual({ at: 'phone-2' })
  await pc.syncNow()
  expect(await pc.session()).toEqual({ at: 'pc-2' })

  await phone.settleConflict(keep)
  await pc.syncNow()
  const want = { at: keep === 'mine' ? 'phone-2' : 'pc-2' }
  expect(await phone.session()).toEqual(want)
  expect(await pc.session()).toEqual(want)
})

it('yanıtı kaybolan gönderim kendi kendisiyle çakışmaz', async () => {
  const { pc } = await pair()
  await pc.save('session:learn', { at: 'pc-2' })
  const real = globalThis.fetch
  let calls = 0
  vi.stubGlobal('fetch', async (p: string, i: RequestInit) => {
    const res = await real(p, i)
    if (++calls === 2) throw new TypeError('yanıt kayboldu')
    return res
  })
  await pc.syncNow()
  await pc.save('session:learn', { at: 'pc-3' })
  await pc.syncNow()
  expect(pc.useSync.getState()).toMatchObject({ conflicts: [], status: 'ok' })
  expect(await pc.pending('x')).toEqual([])
})

it('ayrılan cihazın ilerlemesi durur, sonraki kayıtları gitmez', async () => {
  const { pc, phone } = await pair()
  await phone.disconnect()
  await phone.save('session:learn', { at: 'phone-2' })
  await phone.syncNow()
  await pc.syncNow()
  expect(await phone.session()).toEqual({ at: 'phone-2' })
  expect(await pc.session()).toEqual({ at: 'pc-1' })
})

it('sunucu bilinmeyen anahtarı, bozuk veriyi ve fazla kasayı reddeder', async () => {
  const pc = await device()
  expect(await pc.connect(createKey())).toBe('unknown-key')
  const post = (path: string, key: string, body: unknown) =>
    call(path, { method: 'POST', headers: { Authorization: `Bearer ${key}` }, body: JSON.stringify(body) })
  const key = createKey()
  expect((await post('/api/vault', key, {})).status).toBe(200)
  const change = { id: 'progress:kale', updatedAt: 1, device: 'd', data: ['a'] }
  expect((await post('/api/sync', key, { since: 0, changes: [change] })).status).toBe(200)
  for (const bad of [{ id: 'local:sync' }, { data: 'a' }, { updatedAt: 'x' }]) {
    expect((await post('/api/sync', key, { since: 0, changes: [{ ...change, ...bad }] })).status).toBe(400)
  }
  expect((await post('/api/sync', key, null)).status).toBe(400)
  for (let i = 0; i < 9; i++) await post('/api/vault', createKey(), {})
  expect((await post('/api/vault', createKey(), {})).status).toBe(403)
  expect(JSON.stringify(sql.prepare('SELECT * FROM vaults').all())).not.toContain(key)
})

it('elle yazılan anahtar düzeltilir', () => {
  const key = createKey()
  expect(normalizeKey(formatKey(key).toLowerCase())).toBe(key)
  expect(normalizeKey('oooo-iiii-llll-0000')).toBe('0000111111110000')
  expect(normalizeKey('kısa')).toBeNull()
})

it('ders ve maç aynı anda çakışırsa ikisi de sorulur, son mod sorulmadan alınır', async () => {
  const { pc, phone } = await pair()
  for (const [d, at] of [[pc, 'pc'], [phone, 'phone']] as const) {
    await d.save('session:learn', { at })
    await d.save('session:play', { at })
    await d.save('session:app', { mode: at })
  }
  await pc.syncNow()
  await phone.syncNow()
  expect(phone.useSync.getState().conflicts.map((c) => c.id).sort()).toEqual(['session:learn', 'session:play'])
  await phone.settleConflict('mine')
  await phone.settleConflict('mine')
  await pc.syncNow()
  const all = await pc.loadAll()
  expect(all.get('session:learn')).toEqual({ at: 'phone' })
  expect(all.get('session:play')).toEqual({ at: 'phone' })
  expect(all.get('session:app')).toEqual((await phone.loadAll()).get('session:app'))
})

it('yeni anahtar kapalıyken var olan anahtar her cihazda çalışır', async () => {
  const { pc, phone } = await pair()
  expect(await pc.canCreateKey()).toBe(true)
  for (const value of ['false', '', undefined as unknown as string]) {
    allow = value
    expect(await pc.canCreateKey()).toBe(false)
    expect(await (await device()).connect()).toBe('full')
  }
  await phone.save('session:learn', { at: 'phone-9' })
  await phone.syncNow()
  const tablet = await device()
  expect(await tablet.connect(pc.useSync.getState().key!)).toBe('ok')
  expect(await tablet.session()).toEqual({ at: 'phone-9' })
  expect(sql.prepare('SELECT * FROM vaults').all()).toHaveLength(1)
})
